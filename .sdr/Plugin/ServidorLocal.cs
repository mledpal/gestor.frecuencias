using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace Radioescucha;

/// <summary>Respuesta de una petición: código y cuerpo que se pasa a JSON.</summary>
public sealed record Respuesta(int Codigo, object? Cuerpo = null);

/// <summary>Error que se devuelve tal cual a la web.</summary>
public sealed class ErrorPeticion(int codigo, string mensaje) : Exception(mensaje)
{
    public int Codigo { get; } = codigo;
}

/// <summary>
/// Servidor HTTP que solo atiende a este ordenador. Cualquier web abierta en
/// el navegador puede llamar a localhost, así que toda petición debe llevar la
/// clave que el usuario copia del panel del plugin.
/// </summary>
public sealed class ServidorLocal : IDisposable
{
    private const int MaximoCuerpo = 1024 * 1024;

    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private readonly Func<string, string, string, Task<Respuesta>> _atender;
    private readonly byte[] _clave;
    private readonly HttpListener _oyente = new();

    /// <param name="atender">Recibe método, ruta y cuerpo.</param>
    public ServidorLocal(int puerto, string clave, Func<string, string, string, Task<Respuesta>> atender)
    {
        _atender = atender;
        _clave = Encoding.UTF8.GetBytes(clave);
        // Con «localhost» Windows no pide permisos de administrador y rechaza
        // cualquier otro nombre de host (DNS rebinding).
        _oyente.Prefixes.Add($"http://localhost:{puerto}/");
    }

    public void Iniciar()
    {
        _oyente.Start();
        _ = Task.Run(Escuchar);
    }

    public void Dispose() => _oyente.Close();

    private async Task Escuchar()
    {
        while (_oyente.IsListening)
        {
            HttpListenerContext contexto;
            try
            {
                contexto = await _oyente.GetContextAsync();
            }
            catch (Exception e) when (e is HttpListenerException or ObjectDisposedException or InvalidOperationException)
            {
                return; // Se ha cerrado el servidor.
            }

            _ = Task.Run(() => Responder(contexto));
        }
    }

    private async Task Responder(HttpListenerContext contexto)
    {
        var peticion = contexto.Request;
        var salida = contexto.Response;
        try
        {
            if (!peticion.IsLocal)
            {
                salida.StatusCode = 403;
                return;
            }

            if (peticion.Headers["Origin"] is { } origen)
            {
                salida.Headers["Access-Control-Allow-Origin"] = origen;
                salida.Headers["Vary"] = "Origin";
            }

            if (peticion.HttpMethod == "OPTIONS")
            {
                salida.Headers["Access-Control-Allow-Methods"] = "GET, POST";
                salida.Headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type";
                salida.Headers["Access-Control-Allow-Private-Network"] = "true";
                salida.Headers["Access-Control-Max-Age"] = "600";
                salida.StatusCode = 204;
                return;
            }

            var respuesta = Autorizada(peticion)
                ? await Procesar(peticion)
                : new Respuesta(401, new { error = "La clave no es correcta" });

            salida.StatusCode = respuesta.Codigo;
            salida.Headers["Cache-Control"] = "no-store";
            if (respuesta.Cuerpo is not null)
            {
                salida.ContentType = "application/json; charset=utf-8";
                await salida.OutputStream.WriteAsync(JsonSerializer.SerializeToUtf8Bytes(respuesta.Cuerpo, Json));
            }
        }
        catch (Exception e) when (e is HttpListenerException or ObjectDisposedException or IOException or InvalidOperationException)
        {
            // El navegador ha cortado o SDR# se está cerrando.
        }
        finally
        {
            try
            {
                salida.Close();
            }
            catch (Exception e) when (e is HttpListenerException or ObjectDisposedException or InvalidOperationException)
            {
            }
        }
    }

    private bool Autorizada(HttpListenerRequest peticion)
    {
        const string Prefijo = "Bearer ";
        var cabecera = peticion.Headers["Authorization"] ?? "";

        return cabecera.StartsWith(Prefijo, StringComparison.Ordinal)
            && CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(cabecera[Prefijo.Length..]), _clave);
    }

    private async Task<Respuesta> Procesar(HttpListenerRequest peticion)
    {
        try
        {
            return await _atender(peticion.HttpMethod, peticion.Url!.AbsolutePath, await LeerCuerpo(peticion));
        }
        catch (ErrorPeticion e)
        {
            return new Respuesta(e.Codigo, new { error = e.Message });
        }
        catch (JsonException)
        {
            return new Respuesta(400, new { error = "Los datos no son válidos" });
        }
        catch (TimeoutException)
        {
            return new Respuesta(503, new { error = "SDR# no responde" });
        }
        catch (Exception e)
        {
            // Aquí llegan los fallos de SDR#, como no poder abrir el receptor.
            return new Respuesta(500, new { error = e.Message });
        }
    }

    private static async Task<string> LeerCuerpo(HttpListenerRequest peticion)
    {
        if (!peticion.HasEntityBody)
        {
            return "";
        }

        using var memoria = new MemoryStream();
        var tramo = new byte[16 * 1024];
        int leidos;
        while ((leidos = await peticion.InputStream.ReadAsync(tramo)) > 0)
        {
            if (memoria.Length + leidos > MaximoCuerpo)
            {
                throw new ErrorPeticion(413, "Demasiados datos");
            }

            memoria.Write(tramo, 0, leidos);
        }

        return Encoding.UTF8.GetString(memoria.ToArray());
    }
}
