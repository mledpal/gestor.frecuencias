package radioescucha.ledemar.es

import androidx.compose.ui.graphics.Color
import kotlinx.serialization.json.Json
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import radioescucha.ledemar.es.core.datastore.Tema
import radioescucha.ledemar.es.core.network.CABECERA_METODO
import radioescucha.ledemar.es.core.network.Contacto
import radioescucha.ledemar.es.core.network.Localizacion
import radioescucha.ledemar.es.core.network.OpcionCatalogo
import radioescucha.ledemar.es.core.network.Repetidor
import radioescucha.ledemar.es.core.network.TipoContacto
import radioescucha.ledemar.es.core.network.comoPost
import radioescucha.ledemar.es.core.util.BandaEspectro
import radioescucha.ledemar.es.core.util.CampoOrden
import radioescucha.ledemar.es.core.util.ColoresTailwind
import radioescucha.ledemar.es.core.util.Espectro
import radioescucha.ledemar.es.core.util.EstadoContacto
import radioescucha.ledemar.es.core.util.Filtros
import radioescucha.ledemar.es.core.util.Formatos
import radioescucha.ledemar.es.core.util.Orden
import radioescucha.ledemar.es.core.util.Rango
import radioescucha.ledemar.es.core.util.puntosMapa
import radioescucha.ledemar.es.ui.feature.contactos.FormularioContacto

class FormatosTest {

    @Test
    fun normaliza_la_frecuencia_como_el_accessor_del_backend() {
        assertEquals("145.500", Formatos.normalizarFrecuencia("145.5"))
        assertEquals("145.500", Formatos.normalizarFrecuencia(" 145,5 "))
        assertEquals("12.5125", Formatos.normalizarFrecuencia("12.5125"))
        assertEquals("118.100", Formatos.normalizarFrecuencia("118.1"))
        assertNull(Formatos.normalizarFrecuencia("abc"))
        assertNull(Formatos.normalizarFrecuencia("0"))
    }

    @Test
    fun parsea_gps_con_y_sin_espacio() {
        assertEquals(38.0902883 to -3.6244309, Formatos.parsearGps("38.0902883, -3.6244309"))
        assertEquals(38.0 to -3.0, Formatos.parsearGps("38,-3"))
        assertNull(Formatos.parsearGps("100,0"))
        assertNull(Formatos.parsearGps("hola"))
        assertNull(Formatos.parsearGps(null))
    }

    @Test
    fun formatea_gps_con_seis_decimales() {
        assertEquals("38.095929,-3.634245", Formatos.formatearGps(38.0959291, -3.6342449))
    }

    @Test
    fun la_hora_de_una_escucha_va_y_vuelve_de_utc() {
        val madrid = java.time.ZoneId.of("Europe/Madrid")
        assertEquals("01/01/2027 00:30", Formatos.fechaHoraLocal("2026-12-31T23:30:00.000000Z", madrid))
        assertEquals("2026-12-31T23:30:00Z", Formatos.aUtc("2027-01-01", "00:30", madrid))
        assertEquals("2026-07-01T08:00:00Z", Formatos.aUtc("2026-07-01", "10:00", madrid))
        assertEquals("", Formatos.fechaHoraLocal(null, madrid))
    }

    @Test
    fun ordena_por_ultima_escucha_con_los_no_oidos_al_final() {
        fun contacto(id: Int, ultima: String?) = Contacto(id = id, userId = 1, nombre = "c$id", ultimaEscucha = ultima)
        val lista = listOf(contacto(1, null), contacto(2, "2026-12-05T08:00:00.000000Z"), contacto(3, "2026-11-30T23:00:00.000000Z"))
        assertEquals(listOf(2, 3, 1), Orden(CampoOrden.ESCUCHA, descendente = true).aplicar(lista).map { it.id })
        assertEquals(listOf(3, 2, 1), Orden(CampoOrden.ESCUCHA).aplicar(lista).map { it.id })
    }

    @Test
    fun la_escucha_de_otro_usuario_llega_sin_notas_ni_gps() {
        val json = Json { ignoreUnknownKeys = true }
        val pagina = json.decodeFromString<radioescucha.ledemar.es.core.network.PaginaEscuchas>(
            """{"data":[{"id":4,"contacto_id":3,"oida_en":"2026-12-05T08:00:00.000000Z","calidad":null}],"links":{},"meta":{"current_page":1,"last_page":2,"total":21}}""",
        )
        assertNull(pagina.data.single().notas)
        assertTrue(pagina.meta.hayMas)
    }

    @Test
    fun formatea_fecha_iso_de_laravel() {
        assertEquals("1 oct 2026", Formatos.fechaDia("2026-10-01"))
        assertTrue(Formatos.fechaHoraLarga("2026-10-18T13:20:00.000000Z").contains("2026"))
    }
}

class ColoresTailwindTest {

    @Test
    fun convierte_colores_tailwind() {
        assertEquals(Color(0xFFEF4444), ColoresTailwind.aColor("red-500"))
        assertEquals(Color(0xFF0EA5E9), ColoresTailwind.aColor("bg-sky-500"))
    }

    @Test
    fun valores_invalidos_devuelven_el_color_por_defecto() {
        assertEquals(ColoresTailwind.porDefecto, ColoresTailwind.aColor("Test"))
        assertEquals(ColoresTailwind.porDefecto, ColoresTailwind.aColor("red-550"))
        assertEquals(ColoresTailwind.porDefecto, ColoresTailwind.aColor(null))
        assertFalse(ColoresTailwind.esValido("marron-500"))
    }
}

class FiltrosTest {

    private fun contacto(
        id: Int, nombre: String = "C$id", frecuencia: String? = null, localidad: String? = null,
        favorito: Boolean = false, comprobado: Boolean = false, privado: Boolean = false, tipo: Int = 1,
    ) = Contacto(
        id = id, userId = 1, nombre = nombre, frecuencia = frecuencia, favorito = favorito, comprobado = comprobado,
        privado = privado, tipo = TipoContacto(tipo, "T$tipo"), localizacion = Localizacion(localidad = localidad),
    )

    private val contactos = listOf(
        contacto(1, "Repetidor Jaén", "145.600", "Jaén", favorito = true, comprobado = true),
        contacto(2, "Canal 10", "446.006", "Linares", privado = true, comprobado = true, tipo = 2),
        contacto(3, "Canal 2", "27.185", favorito = true, privado = true, tipo = 3),
    )

    private fun ids(f: Filtros, texto: String = "") = f.aplicar(contactos, texto).map { it.id }

    @Test
    fun sin_filtros_se_ven_todos() = assertEquals(listOf(1, 2, 3), ids(Filtros()))

    @Test
    fun los_grupos_se_combinan_y_dentro_de_un_grupo_se_suman() {
        assertEquals(listOf(1, 3), ids(Filtros(setOf(EstadoContacto.FAVORITO))))
        assertEquals(listOf(3), ids(Filtros(setOf(EstadoContacto.FAVORITO, EstadoContacto.PRIVADO))))
        assertEquals(listOf(1, 2, 3), ids(Filtros(setOf(EstadoContacto.PUBLICO, EstadoContacto.PRIVADO))))
        assertEquals(listOf(2), ids(Filtros(setOf(EstadoContacto.PRIVADO), setOf(1, 2))))
    }

    @Test
    fun busca_sin_acentos_con_coma_decimal_y_por_palabras() {
        assertEquals(listOf(1), ids(Filtros(), "jaen"))
        assertEquals(listOf(1), ids(Filtros(), "145,6"))
        assertEquals(listOf(2), ids(Filtros(), "linares canal"))
        assertTrue(ids(Filtros(), "linares 145").isEmpty())
    }

    @Test
    fun ordena_y_deja_al_final_los_que_no_tienen_el_dato() {
        fun orden(campo: CampoOrden, desc: Boolean = false) = Orden(campo, desc).aplicar(contactos).map { it.id }
        assertEquals(listOf(3, 2, 1), orden(CampoOrden.NOMBRE))
        assertEquals(listOf(3, 1, 2), orden(CampoOrden.FRECUENCIA))
        assertEquals(listOf(1, 2, 3), orden(CampoOrden.LOCALIDAD))
        assertEquals(listOf(2, 1, 3), orden(CampoOrden.LOCALIDAD, desc = true))
    }

    @Test
    fun los_filtros_guardados_por_la_version_anterior_no_rompen() {
        val json = Json { ignoreUnknownKeys = true }
        assertEquals(Filtros(), json.decodeFromString<Filtros>("""{"favorito":false,"tiposOcultos":[1,2]}"""))
    }
}

class EspectroTest {

    private fun c(id: Int, mhz: String?) = Contacto(id = id, userId = 1, nombre = "C$id", frecuencia = mhz)

    @Test
    fun rango_y_bandas_salen_de_los_contactos() {
        assertNull(Espectro.rangoDe(listOf(c(1, null))))
        val r = Espectro.rangoDe(listOf(c(1, "100.000"), c(2, "200.000")))!!
        assertEquals(96.0, r.desde, 1e-9)
        assertEquals(204.0, r.hasta, 1e-9)
        // 146 es el límite abierto de 2 m: cae en VHF.
        assertEquals(listOf(BandaEspectro.VHF), Espectro.bandasConContactos(listOf(c(1, "146.000"))))
    }

    @Test
    fun zoom_y_desplazamiento_no_se_salen_de_los_limites() {
        val limites = Rango(100.0, 200.0)
        assertEquals(Rango(125.0, 175.0), Espectro.zoom(limites, 0.5, 0.5, limites))
        assertEquals(limites, Espectro.zoom(Rango(125.0, 175.0), 10.0, 0.5, limites))
        assertEquals(Rango(150.0, 200.0), Espectro.encajar(Rango(180.0, 230.0), limites))
    }

    @Test
    fun agrupa_las_senales_pegadas() {
        val senales = Espectro.agrupar(listOf(c(1, "145.500"), c(2, "145.600"), c(3, "160.000"), c(4, "300.000")), Rango(100.0, 200.0), 1000f, 9f)
        assertEquals(listOf(listOf(1, 2), listOf(3)), senales.map { s -> s.contactos.map { it.id } })
        assertEquals(0.6, senales.last().posicion, 1e-9)
    }

    @Test
    fun marcas_en_pasos_redondos() {
        assertEquals(listOf("100", "120", "140", "160", "180", "200"), Espectro.marcas(Rango(100.0, 200.0), 500f, 90f).map { it.etiqueta })
    }

    @Test
    fun junta_los_contactos_con_las_mismas_coordenadas() {
        fun en(id: Int, gps: String?) = c(id, "145.500").copy(localizacion = Localizacion(gps = gps))
        val puntos = puntosMapa(listOf(en(1, "38.0, -3.0"), en(2, "38.0,-3.0"), en(3, "40,-3"), en(4, null)))
        assertEquals(listOf(2, 1), puntos.map { it.contactos.size })
    }
}

class MetodoHttpTest {

    private fun peticion(metodo: String) =
        Request.Builder().url("https://ejemplo.test/").method(metodo, if (metodo == "GET") null else "{}".toRequestBody()).build().comoPost()

    @Test
    fun put_patch_y_delete_van_como_post_con_cabecera() {
        listOf("PUT", "PATCH", "DELETE").forEach {
            assertEquals("POST", peticion(it).method)
            assertEquals(it, peticion(it).header(CABECERA_METODO))
        }
        assertNull(peticion("POST").header(CABECERA_METODO))
        assertEquals("GET", peticion("GET").method)
    }
}

class TemaTest {

    @Test
    fun reconoce_los_ids_de_la_web_y_descarta_los_antiguos() {
        assertEquals(Tema.ACERO, Tema.deId("acero"))
        assertNull(Tema.deId("OSCURO"))
        assertNull(Tema.deId(null))
    }
}

class FormularioContactoTest {

    private val valido = FormularioContacto(nombre = "Torre", frecuencia = "118,1", tipoId = 2, fecha = "2026-10-01", hora = "10:30")

    @Test
    fun formulario_valido_sin_errores() {
        assertTrue(valido.validar().isEmpty())
    }

    @Test
    fun detecta_campos_obligatorios_y_formatos() {
        val errores = FormularioContacto(nombre = "", frecuencia = "x", tipoId = null, gps = "abc", offset = "0.6").validar()
        assertEquals(setOf("nombre", "frecuencia", "tipo_id", "gps", "direccion"), errores.keys)
    }

    @Test
    fun la_peticion_normaliza_valores_y_usa_el_sentinel_menos_uno() {
        val p = valido.copy(gps = "38.1, -3.6", favorito = true).aPeticion()
        assertEquals("118.100", p.frecuencia)
        assertEquals("38.1,-3.6", p.gps)
        assertEquals(1, p.favorito)
        assertEquals(-1, p.modoId)
        assertNull(p.offset)
        assertNull(p.direccion)
    }

    @Test
    fun ida_y_vuelta_desde_un_contacto() {
        val c = Contacto(
            id = 9, userId = 1, nombre = "Rep", frecuencia = "145.600", fecha = "2026-10-01", hora = "09:00",
            favorito = true, privado = true, comprobado = true,
            localizacion = Localizacion(5, "Linares", "Jaén", "España", "38,-3"),
            tipo = TipoContacto(3, "Emisora", "red-500"),
            modo = OpcionCatalogo(2, "FM"),
            repetidor = Repetidor(1, "0.600", "-"),
        )
        val f = FormularioContacto.desde(c)
        assertEquals(5, f.localizacionId)
        assertEquals(2, f.modoId)
        assertEquals("-", f.aPeticion().direccion)
        assertTrue(f.tieneRepetidor)

        val copia = FormularioContacto.copiaDe(c)
        assertFalse(copia.favorito || copia.privado || copia.comprobado)
    }
}
