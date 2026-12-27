package radioescucha.ledemar.es

import org.junit.Assert.assertEquals
import org.junit.Test
import radioescucha.ledemar.es.core.network.Localizacion
import radioescucha.ledemar.es.core.network.Usuario
import radioescucha.ledemar.es.core.util.CampoOrdenUsuario
import radioescucha.ledemar.es.core.util.FiltroUsuario
import radioescucha.ledemar.es.core.util.OrdenUsuarios
import radioescucha.ledemar.es.core.util.filtrarUsuarios
import java.time.ZoneId
import java.time.ZonedDateTime

/** Mismos casos que resources/js/tests/Helpers/filtrosUsuarios.test.js. */
class FiltrosUsuariosTest {

    private val ahora = ZonedDateTime.of(2026, 12, 27, 12, 0, 0, 0, ZoneId.of("Europe/Madrid"))

    private fun hace(dias: Long, horas: Long = 0) = ahora.toInstant().minusSeconds((dias * 24 + horas) * 3600).toString()

    private val usuarios = listOf(
        Usuario(
            1, "Zoilo", indicativo = "EA7ABC", ip = "10.0.0.7", conectadoEn = hace(0, 1), registradoEn = hace(500),
            totalContactos = 2, dosPasos = true, localizacion = Localizacion(1, "Linares", "Jaén"),
        ),
        Usuario(2, "ana", conectadoEn = hace(0, 13), registradoEn = hace(10), totalContactos = 10, denunciasPendientes = 3),
        Usuario(3, "Bea", conectadoEn = hace(400), avisadoEn = hace(30)),
    )

    private fun filtrar(vararg filtros: FiltroUsuario, texto: String = "") =
        filtrarUsuarios(usuarios, filtros.toSet(), texto, ahora).map { it.id }

    private fun ordenar(campo: CampoOrdenUsuario, descendente: Boolean) =
        OrdenUsuarios(campo, descendente).aplicar(usuarios).map { it.id }

    @Test
    fun filtra_por_actividad() {
        assertEquals(listOf(1), filtrar(FiltroUsuario.HOY))
        assertEquals(listOf(1, 2), filtrar(FiltroUsuario.SEMANA))
        assertEquals(listOf(3), filtrar(FiltroUsuario.INACTIVO_3M))
        assertEquals(listOf(3), filtrar(FiltroUsuario.INACTIVO_1A))
    }

    @Test
    fun los_grupos_se_combinan_y_dentro_se_suman() {
        assertEquals(listOf(2), filtrar(FiltroUsuario.MES, FiltroUsuario.SIN_DOS_PASOS))
        assertEquals(listOf(1, 2, 3), filtrar(FiltroUsuario.CON_CONTACTOS, FiltroUsuario.SIN_CONTACTOS))
        assertEquals(listOf(2), filtrar(FiltroUsuario.DENUNCIAS))
    }

    @Test
    fun filtra_altas_del_mes_y_avisados() {
        assertEquals(listOf(2), filtrar(FiltroUsuario.ALTAS_MES))
        assertEquals(listOf(3), filtrar(FiltroUsuario.AVISADOS))
        assertEquals(listOf(3), filtrar(FiltroUsuario.PLAZO_VENCIDO))
        val reciente = listOf(usuarios[2].copy(avisadoEn = hace(29)))
        assertEquals(emptyList<Usuario>(), filtrarUsuarios(reciente, setOf(FiltroUsuario.PLAZO_VENCIDO), "", ahora))
    }

    @Test
    fun busca_en_todos_los_datos() {
        assertEquals(listOf(1), filtrar(texto = "ea7abc jaen"))
        assertEquals(listOf(1), filtrar(texto = "10.0.0.7"))
        assertEquals(listOf(2), filtrar(texto = "ANA"))
    }

    @Test
    fun ordena_y_deja_al_final_lo_que_no_tiene_el_dato() {
        assertEquals(listOf(1, 2, 3), ordenar(CampoOrdenUsuario.CONEXION, true))
        assertEquals(listOf(2, 3, 1), ordenar(CampoOrdenUsuario.NOMBRE, false))
        assertEquals(listOf(2, 1, 3), ordenar(CampoOrdenUsuario.REGISTRO, true))
        assertEquals(listOf(1, 2, 3), ordenar(CampoOrdenUsuario.REGISTRO, false))
        assertEquals(listOf(2, 1, 3), ordenar(CampoOrdenUsuario.CONTACTOS, true))
    }
}
