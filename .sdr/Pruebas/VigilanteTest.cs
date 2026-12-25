using Radioescucha;
using Xunit;

public class VigilanteTest
{
    private readonly Vigilante _vigilante = new();
    private DateTimeOffset _ahora = new(2026, 7, 1, 12, 0, 0, TimeSpan.Zero);
    private long _frecuencia = 145_500_000;
    private readonly List<long> _visitadas = new();

    private static Ajustes Con(params Canal[] canales) => new() { Cuenta = "a", Registrar = true, Canales = canales };

    /// <summary>Deja pasar el tiempo; <paramref name="snr"/> depende de la frecuencia sintonizada.</summary>
    private void Pasar(double segundos, Func<long, double> snr, long maximo = 2_000_000_000)
    {
        for (var fin = _ahora.AddSeconds(segundos); _ahora < fin; _ahora = _ahora.AddMilliseconds(100))
        {
            if (_vigilante.Paso(_ahora, _frecuencia, "NFM", snr(_frecuencia), true) is { } pedida)
            {
                _visitadas.Add(pedida.Frecuencia);
                _frecuencia = Math.Min(pedida.Frecuencia, maximo);
                _vigilante.Sintonizado(_ahora, pedida, _frecuencia);
            }
        }
    }

    private void Pasar(double segundos, double snr) => Pasar(segundos, _ => snr);

    [Fact]
    public void Registra_una_escucha_con_la_hora_en_que_empezo()
    {
        _vigilante.Configurar(Con(new Canal(7, 145_500_000, "NFM", false)));
        Pasar(2, 5);
        var inicio = _ahora;
        Pasar(2.5, 30);
        Assert.Empty(_vigilante.Detecciones);
        Pasar(2, 30);

        var deteccion = Assert.Single(_vigilante.Detecciones);
        Assert.Equal(new[] { 7 }, deteccion.Contactos);
        Assert.Equal(inicio, deteccion.Inicio);
        Assert.Equal(30, deteccion.Snr);
        Assert.Equal("a", deteccion.Cuenta);
    }

    [Fact]
    public void No_registra_ruidos_breves_ni_senal_debil()
    {
        _vigilante.Configurar(Con(new Canal(7, 145_500_000, "NFM", false)));
        for (var i = 0; i < 5; i++)
        {
            Pasar(1.5, 30);
            Pasar(2, 5);
        }

        Pasar(20, 14.9);
        Pasar(20, double.NaN);
        Assert.Empty(_vigilante.Detecciones);
    }

    [Fact]
    public void Una_charla_cuenta_como_una_escucha_y_tras_el_silencio_es_otra()
    {
        _vigilante.Configurar(Con(new Canal(7, 145_500_000, "NFM", false)));
        for (var i = 0; i < 6; i++)
        {
            Pasar(30, 30);
            Pasar(300, 5);
        }

        Assert.Single(_vigilante.Detecciones);
        Pasar(601, 5);
        Pasar(5, 30);
        Assert.Equal(2, _vigilante.Detecciones.Count);
    }

    [Fact]
    public void Un_microcorte_no_parte_la_transmision()
    {
        _vigilante.Configurar(Con(new Canal(7, 145_500_000, "NFM", false)));
        Pasar(1, 5);
        Pasar(2, 30);
        Pasar(0.5, 5);
        Pasar(1.5, 30);
        Assert.Single(_vigilante.Detecciones);
    }

    [Fact]
    public void Con_varios_contactos_en_la_frecuencia_los_devuelve_todos()
    {
        _vigilante.Configurar(Con(
            new Canal(1, 145_500_000, "NFM", false),
            new Canal(2, 145_500_000, null, false),
            new Canal(3, 145_501_500, "NFM", false)));
        Pasar(6, 30);
        Assert.Equal(new[] { 1, 2 }, Assert.Single(_vigilante.Detecciones).Contactos);
    }

    [Fact]
    public void Sin_contacto_o_con_el_registro_apagado_no_apunta_nada()
    {
        _vigilante.Configurar(Con(new Canal(1, 145_600_000, "NFM", false)));
        Pasar(10, 30);
        _vigilante.Configurar(Con(new Canal(1, 145_500_000, "NFM", false)) with { Registrar = false });
        Pasar(10, 30);
        Assert.Empty(_vigilante.Detecciones);
        Assert.True(_vigilante.Senal);
    }

    [Fact]
    public void Con_la_radio_parada_no_hay_senal()
    {
        _vigilante.Configurar(Con(new Canal(1, 145_500_000, "NFM", false)));
        for (var i = 0; i < 100; i++)
        {
            Assert.Null(_vigilante.Paso(_ahora = _ahora.AddMilliseconds(100), _frecuencia, "NFM", 40, false));
        }

        Assert.Empty(_vigilante.Detecciones);
    }

    private static Canal[] Tres() => new[]
    {
        new Canal(1, 145_500_000, "NFM", true),
        new Canal(2, 145_600_000, "NFM", true),
        new Canal(3, 145_700_000, "NFM", true),
        new Canal(4, 145_800_000, "NFM", false),
    };

    [Fact]
    public void El_escaner_da_vueltas_solo_por_los_elegidos()
    {
        Pasar(1, 5);
        _vigilante.Configurar(Con(Tres()));
        _vigilante.Escanear(true);
        Pasar(8, 5);
        Assert.Equal(new long[] { 145_600_000, 145_700_000, 145_500_000, 145_600_000 }, _visitadas.Take(4));
        Assert.DoesNotContain(145_800_000, _visitadas);
    }

    [Fact]
    public void El_escaner_se_para_donde_hay_senal_la_apunta_y_sigue()
    {
        _vigilante.Configurar(Con(Tres()));
        _vigilante.Escanear(true);
        Pasar(20, f => f == 145_700_000 ? 30 : 5);
        Assert.Equal(145_700_000, _frecuencia);
        Assert.Equal(new[] { 3 }, Assert.Single(_vigilante.Detecciones).Contactos);

        // Espera por si contestan y después sigue.
        Pasar(3.5, 5);
        Assert.Equal(145_700_000, _frecuencia);
        Pasar(1.5, 5);
        Assert.NotEqual(145_700_000, _frecuencia);
        Assert.True(_vigilante.Escaneando);
    }

    [Fact]
    public void Saltar_deja_fuera_un_canal_ocupado()
    {
        _vigilante.Configurar(Con(Tres()));
        _vigilante.Escanear(true);
        Pasar(20, f => f == 145_600_000 ? 30 : 5);
        _vigilante.Saltar();
        _visitadas.Clear();
        Pasar(20, f => f == 145_600_000 ? 30 : 5);
        Assert.NotEmpty(_visitadas);
        Assert.DoesNotContain(145_600_000, _visitadas);
    }

    [Fact]
    public void Si_el_usuario_cambia_la_frecuencia_el_escaner_se_para()
    {
        _vigilante.Configurar(Con(Tres()));
        _vigilante.Escanear(true);
        Pasar(3, 5);
        _frecuencia = 100_000_000;
        Pasar(3, 5);
        Assert.False(_vigilante.Escaneando);
        Assert.Equal(100_000_000, _frecuencia);
    }

    [Fact]
    public void Descarta_lo_que_el_receptor_no_alcanza()
    {
        _vigilante.Configurar(Con(Tres()));
        _vigilante.Escanear(true);
        Pasar(20, _ => 5, maximo: 145_650_000);
        Assert.Equal(1, _visitadas.Count(f => f == 145_700_000));
        Assert.True(_vigilante.Escaneando);

        _frecuencia = 1;
        _vigilante.Configurar(Con(new Canal(1, 145_500_000, "NFM", true)));
        Pasar(1, 5);
        _vigilante.Escanear(true);
        Pasar(20, _ => 5, maximo: 1000);
        Assert.False(_vigilante.Escaneando);
    }

    [Fact]
    public void Guardar_ajustes_no_reinicia_la_vuelta_y_sin_canales_no_escanea()
    {
        _vigilante.Configurar(Con(Tres()));
        _vigilante.Escanear(true);
        Pasar(2, 5);
        Assert.Equal(145_600_000, _frecuencia);
        _vigilante.Configurar(Con(Tres()) with { Umbral = 20 });
        Assert.True(_vigilante.Escaneando);
        Pasar(1.1, 5);
        Assert.Equal(145_700_000, _frecuencia);

        _vigilante.Configurar(Con());
        Assert.False(_vigilante.Escaneando);
        _vigilante.Escanear(true);
        Assert.False(_vigilante.Escaneando);
    }

    [Fact]
    public void Retira_solo_las_indicadas_y_no_vuelve_a_apuntarlas()
    {
        _vigilante.Configurar(Con(new Canal(7, 145_500_000, "NFM", false)));
        Pasar(6, 30);
        _vigilante.Retirar(new[] { Guid.NewGuid() });
        _vigilante.Retirar(new[] { Assert.Single(_vigilante.Detecciones).Uuid });
        Pasar(30, 30);
        Assert.Empty(_vigilante.Detecciones);
    }
}
