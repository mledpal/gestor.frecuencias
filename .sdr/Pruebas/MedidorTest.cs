using Radioescucha;
using Xunit;

public class MedidorTest
{
    private const double Muestreo = 1_024_000;
    private static readonly DateTimeOffset Ahora = new(2026, 7, 1, 12, 0, 0, TimeSpan.Zero);

    /// <summary>Ruido y, si se pide, portadoras: (hercios, amplitud).</summary>
    private static float[] Senal(int semilla, params (double Hz, double Amplitud)[] portadoras)
    {
        var azar = new Random(semilla);
        var iq = new float[Medidor.TamanoTramo(Muestreo) * 8 * 2];
        for (var n = 0; n < iq.Length / 2; n++)
        {
            var modulo = 0.01 * Math.Sqrt(-2 * Math.Log(1 - azar.NextDouble()));
            var (s, c) = Math.SinCos(2 * Math.PI * azar.NextDouble());
            var (re, im) = (modulo * c, modulo * s);
            foreach (var (hz, amplitud) in portadoras)
            {
                var (ps, pc) = Math.SinCos(2 * Math.PI * hz * n / Muestreo);
                re += amplitud * pc;
                im += amplitud * ps;
            }

            iq[2 * n] = (float)re;
            iq[(2 * n) + 1] = (float)im;
        }

        return iq;
    }

    private static double Medir(float[] iq, double centro, double ancho = 12_500)
    {
        var medidor = new Medidor();
        medidor.Capturar(iq, Muestreo, Ahora);

        return medidor.Medir(Ahora, Muestreo, centro - (ancho / 2), centro + (ancho / 2));
    }

    [Fact]
    public void El_ruido_solo_queda_muy_por_debajo_del_umbral()
    {
        for (var semilla = 0; semilla < 200; semilla++)
        {
            Assert.InRange(Medir(Senal(semilla), 100_000), 0, 9);
        }
    }

    [Fact]
    public void Mide_la_senal_y_distingue_el_lado_del_centro()
    {
        var iq = Senal(1, (100_000, 0.01));
        Assert.InRange(Medir(iq, 100_000), 25, 40);
        Assert.InRange(Medir(iq, -100_000), 0, 9);
        Assert.InRange(Medir(iq, 130_000), 0, 9);
    }

    [Fact]
    public void Diez_veces_mas_amplitud_son_veinte_decibelios()
    {
        var diferencia = Medir(Senal(1, (100_000, 0.1)), 100_000) - Medir(Senal(1, (100_000, 0.01)), 100_000);
        Assert.InRange(diferencia, 19, 21);
    }

    [Fact]
    public void Una_senal_vecina_o_el_pico_central_no_cuentan()
    {
        Assert.InRange(Medir(Senal(1, (125_000, 0.1)), 100_000), 0, 9);
        Assert.InRange(Medir(Senal(1, (0, 0.5)), 0), 0, 12);
    }

    [Fact]
    public void Tras_cambiar_de_frecuencia_descarta_lo_anterior()
    {
        var medidor = new Medidor();
        double Leer(DateTimeOffset cuando) => medidor.Medir(cuando, Muestreo, 95_000, 105_000);

        medidor.Capturar(Senal(1, (100_000, 0.1)), Muestreo, Ahora);
        Assert.True(Leer(Ahora) > 30);
        medidor.Reiniciar(Ahora.AddMilliseconds(400));
        medidor.Capturar(Senal(1, (100_000, 0.1)), Muestreo, Ahora.AddMilliseconds(300));
        Assert.True(double.IsNaN(Leer(Ahora.AddMilliseconds(500))));
        medidor.Capturar(Senal(1), Muestreo, Ahora.AddMilliseconds(500));
        Assert.True(Leer(Ahora.AddMilliseconds(500)) < 9);
        Assert.True(double.IsNaN(Leer(Ahora.AddSeconds(5))));
    }
}
