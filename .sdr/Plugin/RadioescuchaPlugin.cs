using System.Net;
using System.Security.Cryptography;
using System.Text.Json;
using SDRSharp.Common;
using SDRSharp.Radio;
using Temporizador = System.Windows.Forms.Timer;

namespace Radioescucha;

/// <summary>
/// Une SDR# con la web de Radioescucha: sintoniza sus contactos, cuenta qué se
/// está oyendo y vigila las frecuencias aunque la pestaña esté en segundo plano.
/// </summary>
public sealed class RadioescuchaPlugin : ISharpPlugin, ICanLazyLoadGui, ISupportStatus, IExtendedNameProvider
{
    public const int PuertoHabitual = 8173;

    private const string AjusteActivo = "plugin.radioescucha.activo";
    private const string AjustePuerto = "plugin.radioescucha.puerto";
    private const string AjusteClave = "plugin.radioescucha.clave";

    private static readonly TimeSpan EsperaSdr = TimeSpan.FromSeconds(8);

    private readonly string _sesion = Guid.NewGuid().ToString("N");
    /// <summary>Lo que tarda en llegar la señal de una frecuencia nueva.</summary>
    private static readonly TimeSpan Retardo = TimeSpan.FromMilliseconds(400);

    private readonly Vigilante _vigilante = new();
    private readonly Medidor _medidor = new();
    private double _snr;
    private readonly Temporizador _temporizador = new() { Interval = 100 };
    private ISharpControl _control = null!;
    private SynchronizationContext _hiloSdr = null!;
    private ServidorLocal? _servidor;
    private PanelConexion? _panel;

    public string DisplayName => "Radioescucha";

    public string Category => "Radioescucha";

    public string MenuItemName => "Conexión con la web";

    public bool IsActive => _servidor is not null;

    public int Puerto { get; private set; } = PuertoHabitual;

    public string Clave { get; private set; } = "";

    /// <summary>Por qué no está atendiendo a la web, o null.</summary>
    public string? Error { get; private set; }

    public UserControl Gui
    {
        get
        {
            LoadGui();
            return _panel!;
        }
    }

    public void LoadGui() => _panel ??= new PanelConexion(this);

    public void Initialize(ISharpControl control)
    {
        _control = control;
        _hiloSdr = SynchronizationContext.Current ?? new WindowsFormsSynchronizationContext();

        Puerto = Utils.GetIntSetting(AjustePuerto, PuertoHabitual);
        Clave = Utils.GetStringSetting(AjusteClave, "");
        if (Clave.Length < 32)
        {
            NuevaClave();
        }

        _control.RegisterStreamHook(new CapturaIq(_medidor), ProcessorType.RawIQ);
        _control.PropertyChanged += (_, e) =>
        {
            if (e.PropertyName is "Frequency" or "CenterFrequency" or "DetectorType" or "StartRadio")
            {
                _medidor.Reiniciar(DateTimeOffset.UtcNow + Retardo);
            }
        };

        _temporizador.Tick += (_, _) => Vigilar();
        _temporizador.Start();

        if (Utils.GetBooleanSetting(AjusteActivo, true))
        {
            Activar();
        }
    }

    public void Close()
    {
        Utils.SaveSetting(AjusteActivo, IsActive || Error is not null);
        Utils.SaveSetting(AjustePuerto, Puerto);
        Utils.SaveSetting(AjusteClave, Clave);
        _temporizador.Dispose();
        Desactivar();
    }

    public void Activar()
    {
        Desactivar();
        var servidor = new ServidorLocal(Puerto, Clave, Atender);
        try
        {
            servidor.Iniciar();
            _servidor = servidor;
        }
        catch (HttpListenerException e)
        {
            servidor.Dispose();
            Error = $"No se pudo abrir el puerto {Puerto}: {e.Message}";
        }
    }

    public void Desactivar()
    {
        _servidor?.Dispose();
        _servidor = null;
        Error = null;
    }

    public void CambiarPuerto(int puerto)
    {
        Puerto = puerto;
        if (IsActive || Error is not null)
        {
            Activar();
        }
    }

    /// <summary>La web dejará de conectar hasta que se pegue la nueva.</summary>
    public void NuevaClave()
    {
        Clave = Convert.ToHexString(RandomNumberGenerator.GetBytes(16)).ToLowerInvariant();
        Utils.SaveSetting(AjusteClave, Clave);
        if (IsActive)
        {
            Activar();
        }
    }

    private void Vigilar()
    {
        var ahora = DateTimeOffset.UtcNow;
        _snr = _control.IsPlaying ? Medir(ahora) : 0;
        var pedida = _vigilante.Paso(ahora, _control.Frequency, _control.DetectorType.ToString(), _snr, _control.IsPlaying);
        if (pedida is not null)
        {
            Sintonizar(pedida);
        }
    }

    private double Medir(DateTimeOffset ahora)
    {
        double centro = _control.Frequency - _control.CenterFrequency;
        double ancho = _control.FilterBandwidth;
        var (inferior, superior) = _control.DetectorType switch
        {
            DetectorType.LSB => (centro - ancho, centro),
            DetectorType.USB => (centro, centro + ancho),
            _ => (centro - (ancho / 2), centro + (ancho / 2)),
        };
        var snr = _medidor.Medir(ahora, _control.InputSampleRate, inferior, superior);

        return double.IsFinite(snr) ? snr : 0;
    }

    private void Sintonizar(Sintonia pedida)
    {
        if (pedida.Modo is not null && Enum.TryParse<DetectorType>(pedida.Modo, out var modo) && _control.DetectorType != modo)
        {
            _control.DetectorType = modo;
        }

        // Si ya se ve en el espectro basta con mover el VFO; si no, se centra,
        // algo desplazado para no caer en el pico central del RTL-SDR.
        var visible = _control.IsPlaying && Math.Abs(pedida.Frecuencia - _control.CenterFrequency) < _control.RFDisplayBandwidth * 0.45;
        if (visible || !_control.SourceIsTunable)
        {
            _control.SetFrequency(pedida.Frecuencia, false);
        }
        else
        {
            _control.ResetFrequency(pedida.Frecuencia, pedida.Frecuencia - (_control.RFDisplayBandwidth / 8));
        }

        _vigilante.Sintonizado(DateTimeOffset.UtcNow, pedida, _control.Frequency);
    }

    private Task<Respuesta> Atender(string metodo, string ruta, string cuerpo) => (metodo, ruta) switch
    {
        ("GET", "/estado") => EnSdr(() => Estado()),
        ("POST", "/sintonizar") => EnSdr(() => PedirSintonia(Leer<Sintonia>(cuerpo))),
        ("POST", "/vigilar") => EnSdr(() => Configurar(Leer<Ajustes>(cuerpo))),
        ("POST", "/escaner") => EnSdr(() => Escanear(Leer<PeticionEscaner>(cuerpo))),
        ("POST", "/detecciones/retirar") => EnSdr(() => Retirar(Leer<PeticionRetirar>(cuerpo))),
        _ => Task.FromResult(new Respuesta(404, new { error = "No existe" })),
    };

    private sealed record PeticionEscaner(bool Activo, bool Saltar = false);

    private sealed record PeticionRetirar(Guid[] Uuids);

    private Respuesta Estado() => new(200, new
    {
        programa = "SDR#",
        version = typeof(RadioescuchaPlugin).Assembly.GetName().Version?.ToString(3),
        sesion = _sesion,
        funcionando = _control.IsPlaying,
        frecuencia = _control.Frequency,
        modo = _control.DetectorType.ToString(),
        snr = Math.Round(_snr, 1),
        senal = _vigilante.Senal,
        escaneando = _vigilante.Escaneando,
        cuenta = _vigilante.Ajustes.Cuenta,
        revision = _vigilante.Ajustes.Revision,
        detecciones = _vigilante.Detecciones.ToArray(),
    });

    private Respuesta PedirSintonia(Sintonia pedida)
    {
        if (pedida.Frecuencia <= 0)
        {
            throw new ErrorPeticion(422, "La frecuencia no es válida");
        }

        _vigilante.Escanear(false);
        Encender();
        Sintonizar(pedida);
        if (Math.Abs(_control.Frequency - pedida.Frecuencia) > Vigilante.Tolerancia(pedida.Modo))
        {
            throw new ErrorPeticion(422, "El receptor no llega a esa frecuencia");
        }

        return Estado();
    }

    private Respuesta Configurar(Ajustes ajustes)
    {
        if (ajustes.Canales is null || ajustes.Umbral is < 1 or > 100 || ajustes.Segundos is < 0.5 or > 600
            || ajustes.Agrupar is < 0 or > 1440 || ajustes.Espera is < 0 or > 600)
        {
            throw new ErrorPeticion(422, "Los ajustes no son válidos");
        }

        _vigilante.Configurar(ajustes);

        return Estado();
    }

    private Respuesta Escanear(PeticionEscaner peticion)
    {
        if (peticion.Saltar)
        {
            _vigilante.Saltar();
        }
        else
        {
            if (peticion.Activo)
            {
                Encender();
            }

            _vigilante.Escanear(peticion.Activo);
        }

        return Estado();
    }

    private Respuesta Retirar(PeticionRetirar peticion)
    {
        _vigilante.Retirar(peticion.Uuids ?? Array.Empty<Guid>());

        return Estado();
    }

    private void Encender()
    {
        if (_control.IsPlaying)
        {
            return;
        }

        try
        {
            _control.StartRadio();
        }
        catch (Exception e)
        {
            _control.StopRadio(); // Si no, el botón se queda como en marcha.
            throw new ErrorPeticion(409, $"SDR# no ha podido arrancar el receptor. ¿Está conectado? ({e.Message})");
        }

        if (!_control.IsPlaying)
        {
            throw new ErrorPeticion(409, "SDR# no ha podido arrancar el receptor. ¿Está conectado?");
        }
    }

    private static T Leer<T>(string cuerpo) where T : class =>
        JsonSerializer.Deserialize<T>(cuerpo, ServidorLocal.Json) ?? throw new JsonException();

    /// <summary>Los controles de SDR# solo se pueden usar desde su hilo.</summary>
    private Task<Respuesta> EnSdr(Func<Respuesta> accion)
    {
        var resultado = new TaskCompletionSource<Respuesta>(TaskCreationOptions.RunContinuationsAsynchronously);
        _hiloSdr.Post(_ =>
        {
            try
            {
                resultado.SetResult(accion());
            }
            catch (Exception e)
            {
                resultado.SetException(e);
            }
        }, null);

        return resultado.Task.WaitAsync(EsperaSdr);
    }
}
