using System.Net;
using System.Net.Http.Headers;
using System.Net.Sockets;
using System.Text;
using Radioescucha;
using Xunit;

public sealed class ServidorLocalTest : IDisposable
{
    private readonly ServidorLocal _servidor;
    private readonly HttpClient _cliente = new();
    private readonly int _puerto;

    public ServidorLocalTest()
    {
        using var libre = new TcpListener(IPAddress.Loopback, 0);
        libre.Start();
        _puerto = ((IPEndPoint)libre.LocalEndpoint).Port;
        libre.Stop();
        _servidor = new ServidorLocal(_puerto, "clave", (metodo, ruta, cuerpo) => ruta switch
        {
            "/fallo" => throw new ErrorPeticion(422, "No llega"),
            "/lento" => throw new TimeoutException(),
            _ => Task.FromResult(new Respuesta(200, new { metodo, ruta, cuerpo })),
        });
        _servidor.Iniciar();
        _cliente.BaseAddress = new Uri($"http://localhost:{_puerto}");
        _cliente.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", "clave");
    }

    public void Dispose()
    {
        _cliente.Dispose();
        _servidor.Dispose();
    }

    [Fact]
    public async Task Atiende_con_la_clave_correcta()
    {
        var respuesta = await _cliente.PostAsync("/x", new StringContent("ñ"));
        Assert.Equal(HttpStatusCode.OK, respuesta.StatusCode);
        Assert.Equal("ñ", System.Text.Json.JsonDocument.Parse(await respuesta.Content.ReadAsStringAsync()).RootElement.GetProperty("cuerpo").GetString());
    }

    [Theory]
    [InlineData(null)]
    [InlineData("Bearer otra")]
    [InlineData("Bearer ")]
    [InlineData("clave")]
    public async Task Rechaza_sin_la_clave(string? cabecera)
    {
        using var peticion = new HttpRequestMessage(HttpMethod.Get, "/estado");
        _cliente.DefaultRequestHeaders.Authorization = null;
        if (cabecera is not null)
        {
            peticion.Headers.TryAddWithoutValidation("Authorization", cabecera);
        }

        Assert.Equal(HttpStatusCode.Unauthorized, (await _cliente.SendAsync(peticion)).StatusCode);
    }

    [Fact]
    public async Task Rechaza_otro_nombre_de_host()
    {
        using var peticion = new HttpRequestMessage(HttpMethod.Get, "/estado");
        peticion.Headers.Host = "malo.example";
        Assert.False((await _cliente.SendAsync(peticion)).IsSuccessStatusCode);
    }

    [Fact]
    public async Task Responde_a_la_consulta_previa_del_navegador()
    {
        _cliente.DefaultRequestHeaders.Authorization = null;
        using var peticion = new HttpRequestMessage(HttpMethod.Options, "/estado");
        peticion.Headers.Add("Origin", "https://radioescucha.es");
        var respuesta = await _cliente.SendAsync(peticion);
        Assert.Equal(HttpStatusCode.NoContent, respuesta.StatusCode);
        Assert.Equal("https://radioescucha.es", respuesta.Headers.GetValues("Access-Control-Allow-Origin").Single());
        Assert.Equal("true", respuesta.Headers.GetValues("Access-Control-Allow-Private-Network").Single());
    }

    [Theory]
    [InlineData("/fallo", 422)]
    [InlineData("/lento", 503)]
    public async Task Explica_los_errores(string ruta, int codigo)
    {
        var respuesta = await _cliente.GetAsync(ruta);
        Assert.Equal(codigo, (int)respuesta.StatusCode);
        Assert.Contains("error", await respuesta.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task Limita_el_tamano()
    {
        var respuesta = await _cliente.PostAsync("/x", new ByteArrayContent(Encoding.ASCII.GetBytes(new string('a', 1_100_000))));
        Assert.Equal(413, (int)respuesta.StatusCode);
    }
}
