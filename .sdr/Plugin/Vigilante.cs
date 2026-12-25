namespace Radioescucha;

/// <summary>Contacto que se vigila. La frecuencia va en hercios.</summary>
/// <param name="Modo">Modo de SDR# (NFM, AM...) o null para no cambiarlo.</param>
public sealed record Canal(int Id, long Frecuencia, string? Modo, bool Escanear);

/// <summary>Lo que la web pide vigilar.</summary>
public sealed record Ajustes
{
    /// <summary>De quién son los contactos: cada cuenta solo recoge sus detecciones.</summary>
    public string Cuenta { get; init; } = "";

    /// <summary>La pone la web para saber si el plugin tiene los datos al día.</summary>
    public string Revision { get; init; } = "";

    public bool Registrar { get; init; }

    /// <summary>dB sobre el ruido a partir de los que se considera señal.</summary>
    public double Umbral { get; init; } = 15;

    /// <summary>Segundos de señal seguida para dar un contacto por oído.</summary>
    public double Segundos { get; init; } = 3;

    /// <summary>Minutos de silencio a partir de los que es otra escucha.</summary>
    public double Agrupar { get; init; } = 10;

    /// <summary>Segundos que espera el escáner tras perder la señal.</summary>
    public double Espera { get; init; } = 4;

    public IReadOnlyList<Canal> Canales { get; init; } = Array.Empty<Canal>();
}

/// <param name="Contactos">Más de uno si comparten la frecuencia: no se sabe cuál es.</param>
public sealed record Deteccion(Guid Uuid, string Cuenta, IReadOnlyList<int> Contactos, long Frecuencia, DateTimeOffset Inicio)
{
    public double Snr { get; set; }
}

/// <summary>Lo que hay que sintonizar.</summary>
public sealed record Sintonia(long Frecuencia, string? Modo);

/// <summary>
/// Decide cuándo se ha oído un contacto y qué canal toca escanear. No conoce
/// SDR# ni el reloj: recibe todo en <see cref="Paso"/>, siempre desde el mismo
/// hilo.
/// </summary>
public sealed class Vigilante
{
    /// <summary>Tras cambiar de frecuencia, el espectro tarda en asentarse.</summary>
    private static readonly TimeSpan Asentamiento = TimeSpan.FromMilliseconds(600);

    /// <summary>Sin señal en este tiempo una vez asentado, el escáner pasa al siguiente.</summary>
    private static readonly TimeSpan Escucha = TimeSpan.FromMilliseconds(400);

    /// <summary>Las pausas al hablar más breves que esta no interrumpen una transmisión.</summary>
    private static readonly TimeSpan Corte = TimeSpan.FromMilliseconds(1500);

    /// <summary>Detecciones que se guardan hasta que la web las recoge.</summary>
    public const int MaximoDetecciones = 500;

    private readonly List<Deteccion> _detecciones = new();
    private readonly Dictionary<long, DateTimeOffset> _ultimaActividad = new();
    private readonly HashSet<long> _saltados = new();
    private List<Sintonia> _ruta = new();
    private int _indice = -1;

    private long _frecuencia;

    /// <summary>El escáner parte de donde esté SDR#, aunque aún no se conozca.</summary>
    private bool _recienPuesto;
    private DateTimeOffset _asentadaEn;
    private DateTimeOffset? _inicioSenal;
    private DateTimeOffset _ultimaSenal;
    private double _maximo;
    private Deteccion? _enCurso;
    private bool _registrada;

    public Ajustes Ajustes { get; private set; } = new();

    public bool Escaneando { get; private set; }

    /// <summary>Hay una transmisión en la frecuencia actual.</summary>
    public bool Senal => _inicioSenal is not null;

    public IReadOnlyList<Deteccion> Detecciones => _detecciones;

    public void Configurar(Ajustes ajustes)
    {
        if (ajustes.Cuenta != Ajustes.Cuenta)
        {
            _ultimaActividad.Clear();
        }

        Ajustes = ajustes;
        var ruta = ajustes.Canales.Where(c => c.Escanear)
            .GroupBy(c => c.Frecuencia)
            .Select(g => new Sintonia(g.Key, g.Select(c => c.Modo).FirstOrDefault(m => m is not null)))
            .OrderBy(s => s.Frecuencia)
            .ToList();

        // Sigue por donde iba: guardar un ajuste no reinicia la vuelta.
        _indice = ruta.FindLastIndex(s => s.Frecuencia <= _frecuencia);
        _ruta = ruta;
        if (_ruta.Count == 0)
        {
            Escaneando = false;
        }
    }

    public void Escanear(bool activo)
    {
        Escaneando = activo && _ruta.Count > 0;
        _recienPuesto = Escaneando;
        _saltados.Clear();
    }

    /// <summary>Deja fuera el canal actual hasta que se reinicie el escáner.</summary>
    public void Saltar()
    {
        if (Escaneando && _indice >= 0)
        {
            _saltados.Add(_ruta[_indice].Frecuencia);
            Olvidar();
        }
    }

    /// <summary>Quita las detecciones que la web ya ha guardado o descartado.</summary>
    public void Retirar(IEnumerable<Guid> uuids)
    {
        var retiradas = uuids.ToHashSet();
        _detecciones.RemoveAll(d => retiradas.Contains(d.Uuid));
    }

    /// <summary>
    /// Se llama unas diez veces por segundo. Devuelve lo que hay que
    /// sintonizar o null; después debe llamarse a <see cref="Sintonizado"/>.
    /// </summary>
    public Sintonia? Paso(DateTimeOffset ahora, long frecuencia, string modo, double snr, bool funcionando)
    {
        if (!funcionando)
        {
            Olvidar();
            // Al volver a arrancar, el espectro también tarda en asentarse.
            _asentadaEn = ahora + Asentamiento;
            return null;
        }

        if (frecuencia != _frecuencia)
        {
            // La ha movido el usuario: el escáner no debe quitarle el mando.
            Escaneando &= _recienPuesto;
            Mover(ahora, frecuencia);
        }

        _recienPuesto = false;
        if (ahora < _asentadaEn)
        {
            return null;
        }

        Escuchar(ahora, modo, double.IsFinite(snr) ? snr : 0);

        return Escaneando ? Siguiente(ahora) : null;
    }

    /// <summary>
    /// Informa de la frecuencia que ha quedado tras pedir <paramref name="pedida"/>:
    /// si el receptor no llega a ella, el escáner la descarta.
    /// </summary>
    public void Sintonizado(DateTimeOffset ahora, Sintonia pedida, long real)
    {
        if (Math.Abs(real - pedida.Frecuencia) > Tolerancia(pedida.Modo))
        {
            _saltados.Add(pedida.Frecuencia);
        }

        Mover(ahora, real);
    }

    /// <summary>Contactos en la frecuencia: los más cercanos dentro de la tolerancia del modo.</summary>
    public static IReadOnlyList<Canal> EnFrecuencia(IEnumerable<Canal> canales, long frecuencia, string? modo)
    {
        var cerca = canales
            .Select(c => (Canal: c, Distancia: Math.Abs(c.Frecuencia - frecuencia)))
            .Where(c => c.Distancia <= Tolerancia(modo))
            .ToList();
        if (cerca.Count == 0)
        {
            return Array.Empty<Canal>();
        }

        var minima = cerca.Min(c => c.Distancia);

        return cerca.Where(c => c.Distancia == minima).Select(c => c.Canal).ToList();
    }

    /// <summary>Hercios de error admitidos. Mismo criterio que `toleranciaHz` en Helpers/sdr.js.</summary>
    public static long Tolerancia(string? modo) => modo switch
    {
        "WFM" => 50_000,
        "LSB" or "USB" or "CW" => 500,
        _ => 2_000,
    };

    private void Mover(DateTimeOffset ahora, long frecuencia)
    {
        _frecuencia = frecuencia;
        _asentadaEn = ahora + Asentamiento;
        Olvidar();
    }

    private void Olvidar()
    {
        _inicioSenal = null;
        _enCurso = null;
        _registrada = false;
        _maximo = 0;
    }

    private void Escuchar(DateTimeOffset ahora, string modo, double snr)
    {
        if (snr >= Ajustes.Umbral)
        {
            _inicioSenal ??= ahora;
            _ultimaSenal = ahora;
            _maximo = Math.Max(_maximo, snr);
        }
        else if (_inicioSenal is not null && ahora - _ultimaSenal > Corte)
        {
            Olvidar();
        }

        if (!Ajustes.Registrar || _inicioSenal is not { } inicio)
        {
            return;
        }

        if ((_ultimaSenal - inicio).TotalSeconds >= Ajustes.Segundos)
        {
            Registrar(ahora, inicio, modo);
        }
    }

    private void Registrar(DateTimeOffset ahora, DateTimeOffset inicio, string modo)
    {
        if (!_registrada)
        {
            _registrada = true;
            var canales = EnFrecuencia(Ajustes.Canales, _frecuencia, modo);
            if (canales.Count > 0 && !EsLaMisma(canales[0].Frecuencia, inicio))
            {
                _enCurso = new Deteccion(Guid.NewGuid(), Ajustes.Cuenta, canales.Select(c => c.Id).ToList(), canales[0].Frecuencia, inicio);
                _detecciones.Add(_enCurso);
                if (_detecciones.Count > MaximoDetecciones)
                {
                    _detecciones.RemoveAt(0);
                }
            }
        }

        if (EnFrecuencia(Ajustes.Canales, _frecuencia, modo).FirstOrDefault() is { } canal)
        {
            _ultimaActividad[canal.Frecuencia] = ahora;
        }

        if (_enCurso is not null)
        {
            _enCurso.Snr = Math.Round(_maximo, 1);
        }
    }

    /// <summary>Una charla son muchas transmisiones: cuentan como una escucha.</summary>
    private bool EsLaMisma(long canal, DateTimeOffset inicio) =>
        _ultimaActividad.TryGetValue(canal, out var ultima) && inicio - ultima < TimeSpan.FromMinutes(Ajustes.Agrupar);

    private Sintonia? Siguiente(DateTimeOffset ahora)
    {
        var enRuta = _indice >= 0 && _indice < _ruta.Count && Math.Abs(_ruta[_indice].Frecuencia - _frecuencia) <= Tolerancia(_ruta[_indice].Modo);
        var saltado = enRuta && _saltados.Contains(_ruta[_indice].Frecuencia);

        if (enRuta && !saltado)
        {
            if (Senal || ahora - _ultimaSenal < TimeSpan.FromSeconds(Ajustes.Espera) && _ultimaSenal >= _asentadaEn)
            {
                return null;
            }

            if (ahora < _asentadaEn + Escucha)
            {
                return null;
            }
        }

        for (var i = 1; i <= _ruta.Count; i++)
        {
            var candidato = (Math.Max(_indice, -1) + i) % _ruta.Count;
            if (_saltados.Contains(_ruta[candidato].Frecuencia))
            {
                continue;
            }

            if (candidato == _indice && enRuta)
            {
                return null; // Solo queda este canal.
            }

            _indice = candidato;

            return _ruta[candidato];
        }

        Escaneando = false; // Ninguno está a su alcance.

        return null;
    }
}
