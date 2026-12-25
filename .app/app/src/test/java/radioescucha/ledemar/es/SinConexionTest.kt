package radioescucha.ledemar.es

import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import radioescucha.ledemar.es.core.network.ApiService
import radioescucha.ledemar.es.core.network.Contacto
import radioescucha.ledemar.es.core.network.ContactoPeticion
import radioescucha.ledemar.es.core.network.Escucha
import radioescucha.ledemar.es.core.network.EscuchaPeticion
import radioescucha.ledemar.es.core.network.Resultado
import radioescucha.ledemar.es.core.network.Selects
import radioescucha.ledemar.es.data.AlmacenLocal
import radioescucha.ledemar.es.data.ContactosRepositorio
import radioescucha.ledemar.es.data.PendientesRepositorio
import retrofit2.HttpException
import retrofit2.Response
import java.io.File
import java.io.IOException
import java.lang.reflect.Proxy
import java.time.Instant

private val sinImplementar = Proxy.newProxyInstance(ApiService::class.java.classLoader, arrayOf(ApiService::class.java)) { _, m, _ -> error("No previsto: ${m.name}") } as ApiService

private fun http(codigo: Int, mensaje: String = "x") =
    HttpException(Response.error<Any>(codigo, """{"message":"$mensaje"}""".toResponseBody("application/json".toMediaType())))

/** Servidor de mentira con interruptor de red. */
private class ServidorFalso : ApiService by sinImplementar {
    var conRed = true
    var fallo: Exception? = null
    /** Guarda lo que recibe, pero la respuesta no llega. */
    var pierdeRespuestas = false
    val propios = mutableListOf(Contacto(1, 1, "Aznaitin", frecuencia = "145.500"))
    val escuchas = mutableListOf<EscuchaPeticion>()

    private fun <T> responder(guardar: () -> T): T {
        if (!conRed) throw IOException("sin red")
        fallo?.let { throw it }
        val r = guardar()
        if (pierdeRespuestas) throw IOException("cortado")
        return r
    }

    override suspend fun contactos() = responder { propios.toList() }
    override suspend fun selects() = responder { Selects(direcciones = listOf("+")) }
    override suspend fun crearEscucha(contactoId: Int, peticion: EscuchaPeticion) = responder {
        if (escuchas.none { it.uuid == peticion.uuid }) escuchas += peticion
        Escucha(escuchas.size, peticion.oidaEn ?: "ahora")
    }
    override suspend fun crearContacto(peticion: ContactoPeticion) = responder {
        if (propios.any { it.frecuencia == peticion.frecuencia }) throw http(409, "Ya existe ese contacto")
        Contacto(propios.size + 1, 1, peticion.nombre, frecuencia = peticion.frecuencia).also { propios += it }
    }
}

class SinConexionTest {

    @get:Rule
    val carpeta = TemporaryFolder()

    private val json = Json { ignoreUnknownKeys = true; explicitNulls = false; encodeDefaults = true }
    private val api = ServidorFalso()
    private var usuario: Int? = 1
    private val momento = Instant.parse("2026-12-25T10:00:00Z")

    private lateinit var contactos: ContactosRepositorio
    private lateinit var cola: PendientesRepositorio

    /** Como volver a abrir la app: la memoria se pierde y el disco no. */
    private fun arrancar() {
        val almacen = AlmacenLocal(carpeta.root, json)
        contactos = ContactosRepositorio(api, json, almacen) { usuario }
        cola = PendientesRepositorio(contactos, almacen) { usuario }
    }

    @Before
    fun preparar() = arrancar()

    private suspend fun oir() = cola.registrarEscucha(1, "Aznaitin", EscuchaPeticion(), momento)

    @Test
    fun sin_red_se_ven_los_contactos_guardados() = runTest {
        contactos.cargar()
        contactos.cargarSelects()
        assertNull(contactos.copiaDe.value)

        arrancar()
        api.conRed = false
        assertTrue(contactos.cargar() is Resultado.Error)
        assertEquals("Aznaitin", contactos.contactos.value.single().nombre)
        assertEquals(listOf("+"), (contactos.cargarSelects() as Resultado.Ok).datos.direcciones)
        assertTrue(contactos.copiaDe.value != null)

        api.conRed = true
        contactos.cargar()
        assertNull(contactos.copiaDe.value)
    }

    @Test
    fun al_cerrar_sesion_se_borra_la_copia_pero_no_lo_pendiente() = runTest {
        contactos.cargar()
        api.conRed = false
        oir()
        usuario = null
        contactos.limpiar()

        assertEquals(listOf("pendientes-1.json"), carpeta.root.list()!!.toList())
        // Otro usuario en el mismo móvil no ve ni envía nada del anterior.
        usuario = 2
        api.conRed = true
        arrancar()
        cola.cargar()
        cola.sincronizar()
        assertTrue(cola.pendientes.value.isEmpty())
        assertTrue(api.escuchas.isEmpty())

        usuario = 1
        cola.cargar()
        assertEquals(1, cola.pendientes.value.size)
        cola.sincronizar()
        assertEquals(1, api.escuchas.size)
    }

    @Test
    fun la_escucha_sin_red_se_envia_despues_con_la_hora_del_toque() = runTest {
        api.conRed = false
        assertTrue((oir() as Resultado.Ok).datos.pendiente)

        arrancar()
        cola.cargar()
        cola.sincronizar()
        assertEquals(1, cola.pendientes.value.size)

        api.conRed = true
        cola.sincronizar()
        cola.sincronizar()
        assertEquals("2026-12-25T10:00:00Z", api.escuchas.single().oidaEn)
        assertTrue(cola.pendientes.value.isEmpty())
    }

    @Test
    fun con_red_la_hora_la_pone_el_servidor() = runTest {
        assertEquals(false, (oir() as Resultado.Ok).datos.pendiente)
        assertNull(api.escuchas.single().oidaEn)
        assertTrue(cola.pendientes.value.isEmpty())
    }

    @Test
    fun si_se_pierde_la_respuesta_no_se_duplica() = runTest {
        api.pierdeRespuestas = true
        oir()
        cola.crearContacto(ContactoPeticion("Nuevo", "146.000", "2026-12-25", tipoId = 1))
        assertEquals(2, cola.pendientes.value.size)

        api.pierdeRespuestas = false
        cola.sincronizar()
        assertTrue(cola.pendientes.value.isEmpty())
        assertEquals(1, api.escuchas.size)
        assertEquals(listOf("Aznaitin", "Nuevo"), api.propios.map { it.nombre })
        assertEquals(2, contactos.contactos.value.size)
    }

    @Test
    fun lo_rechazado_se_conserva_con_su_motivo_y_no_frena_al_resto() = runTest {
        api.conRed = false
        cola.crearContacto(ContactoPeticion("Otro nombre", "145.500", "2026-12-25", tipoId = 1))
        oir()

        api.conRed = true
        cola.sincronizar()
        assertEquals("Ya existe ese contacto", cola.pendientes.value.single().error)
        assertEquals(1, api.escuchas.size)

        api.propios.clear()
        cola.reintentar()
        assertTrue(cola.pendientes.value.isEmpty())
        assertEquals("Otro nombre", api.propios.single().nombre)
    }

    @Test
    fun un_fallo_del_servidor_no_marca_error_y_un_rechazo_directo_no_se_encola() = runTest {
        api.conRed = false
        oir()
        api.conRed = true
        api.fallo = http(500)
        cola.sincronizar()
        assertNull(cola.pendientes.value.single().error)

        api.fallo = http(422)
        assertTrue(oir() is Resultado.Error)
        assertEquals(1, cola.pendientes.value.size)

        cola.descartar(cola.pendientes.value.single().uuid)
        assertTrue(cola.pendientes.value.isEmpty())
    }

    @Test
    fun un_fichero_danado_se_aparta() = runTest {
        File(carpeta.root, "pendientes-1.json").writeText("[{")
        cola.cargar()
        assertTrue(cola.pendientes.value.isEmpty())
        assertTrue(File(carpeta.root, "pendientes-1.json.danado").exists())
    }
}
