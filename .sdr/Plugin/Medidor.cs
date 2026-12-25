namespace Radioescucha;

/// <summary>
/// Relación señal/ruido del canal, medida sobre la señal IQ. No se usa
/// VisualSNR porque es la del dibujo del espectro: tarda segundos en bajar
/// cuando la señal desaparece y se congela con la ventana minimizada.
/// </summary>
public sealed class Medidor
{
    /// <summary>Espectros que se promedian en cada medida.</summary>
    private const int Tramos = 8;

    private readonly object _cerrojo = new();
    private float[] _re = Array.Empty<float>();
    private float[] _im = Array.Empty<float>();
    private int _tramo;
    private int _llenos;
    private DateTimeOffset _desde;
    private DateTimeOffset _medidoEn;
    private double _snr = double.NaN;

    /// <summary>Descarta lo capturado hasta <paramref name="desde"/>, tras un cambio de sintonía.</summary>
    public void Reiniciar(DateTimeOffset desde)
    {
        lock (_cerrojo)
        {
            _desde = desde;
            _llenos = 0;
            _snr = double.NaN;
        }
    }

    /// <summary>
    /// Muestras intercaladas (I, Q) desde el hilo de la radio: solo las copia,
    /// y ninguna si ya hay bastantes para la próxima medida.
    /// </summary>
    public void Capturar(ReadOnlySpan<float> iq, double frecuenciaMuestreo, DateTimeOffset ahora)
    {
        lock (_cerrojo)
        {
            if (ahora < _desde)
            {
                return;
            }

            var tramo = TamanoTramo(frecuenciaMuestreo);
            if (tramo != _tramo)
            {
                _tramo = tramo;
                _re = new float[tramo * Tramos];
                _im = new float[tramo * Tramos];
                _llenos = 0;
            }

            for (var i = 0; i + 1 < iq.Length && _llenos < _re.Length; i += 2, _llenos++)
            {
                _re[_llenos] = iq[i];
                _im[_llenos] = iq[i + 1];
            }
        }
    }

    /// <summary>
    /// Última medida en dB, o NaN si no llegan muestras.
    /// <paramref name="inferior"/> y <paramref name="superior"/> son los
    /// límites del canal en hercios respecto al centro.
    /// </summary>
    public double Medir(DateTimeOffset ahora, double frecuenciaMuestreo, double inferior, double superior)
    {
        lock (_cerrojo)
        {
            if (_tramo > 0 && _llenos == _re.Length)
            {
                _snr = Snr(_re, _im, _tramo, frecuenciaMuestreo, inferior, superior);
                _medidoEn = ahora;
                _llenos = 0;
            }
            else if (ahora - _medidoEn > TimeSpan.FromSeconds(1))
            {
                _snr = double.NaN;
            }

            return _snr;
        }
    }

    /// <summary>Potencia de dos que deja unos 500 Hz por punto del espectro.</summary>
    public static int TamanoTramo(double frecuenciaMuestreo)
    {
        var tamano = 256;
        while (tamano < 16384 && frecuenciaMuestreo / tamano > 700)
        {
            tamano *= 2;
        }

        return tamano;
    }

    /// <summary>Punto más fuerte del canal frente a la mediana de lo que lo rodea. Destruye los datos.</summary>
    public static double Snr(float[] re, float[] im, int tramo, double frecuenciaMuestreo, double inferior, double superior)
    {
        var potencia = new double[tramo];
        for (var inicio = 0; inicio + tramo <= re.Length; inicio += tramo)
        {
            var r = re.AsSpan(inicio, tramo);
            var i = im.AsSpan(inicio, tramo);
            for (var k = 0; k < tramo; k++)
            {
                var hann = 0.5f - (0.5f * MathF.Cos(2 * MathF.PI * k / tramo));
                r[k] *= hann;
                i[k] *= hann;
            }

            Fft(r, i);
            for (var k = 0; k < tramo; k++)
            {
                potencia[k] += ((double)r[k] * r[k]) + ((double)i[k] * i[k]);
            }
        }

        var paso = frecuenciaMuestreo / tramo;
        var alcance = Math.Max(20_000, (superior - inferior) * 5);
        var maximo = 0.0;
        var ruido = new List<double>();
        for (var k = 0; k < tramo; k++)
        {
            var hz = (k < tramo / 2 ? k : k - tramo) * paso;
            // Los receptores baratos tienen un pico falso en el centro, y los
            // extremos de la banda están atenuados por sus filtros.
            if (Math.Abs(hz) <= paso * 2 || Math.Abs(hz) > frecuenciaMuestreo * 0.45)
            {
                continue;
            }

            if (hz >= inferior && hz <= superior)
            {
                maximo = Math.Max(maximo, potencia[k]);
            }
            else if (hz >= inferior - alcance && hz <= superior + alcance)
            {
                ruido.Add(potencia[k]);
            }
        }

        if (ruido.Count < 8 || maximo <= 0)
        {
            return double.NaN;
        }

        ruido.Sort();
        var suelo = Math.Max(ruido[ruido.Count / 2], 1e-30);

        return Math.Max(0, 10 * Math.Log10(maximo / suelo));
    }

    private static void Fft(Span<float> re, Span<float> im)
    {
        var n = re.Length;
        for (int i = 1, j = 0; i < n; i++)
        {
            var bit = n >> 1;
            for (; (j & bit) != 0; bit >>= 1)
            {
                j ^= bit;
            }

            j ^= bit;
            if (i < j)
            {
                (re[i], re[j]) = (re[j], re[i]);
                (im[i], im[j]) = (im[j], im[i]);
            }
        }

        for (var largo = 2; largo <= n; largo <<= 1)
        {
            var mitad = largo / 2;
            for (var k = 0; k < mitad; k++)
            {
                var (seno, coseno) = MathF.SinCos(-2 * MathF.PI * k / largo);
                for (var a = k; a < n; a += largo)
                {
                    var b = a + mitad;
                    var tr = (re[b] * coseno) - (im[b] * seno);
                    var ti = (re[b] * seno) + (im[b] * coseno);
                    re[b] = re[a] - tr;
                    im[b] = im[a] - ti;
                    re[a] += tr;
                    im[a] += ti;
                }
            }
        }
    }
}
