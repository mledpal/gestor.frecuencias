package radioescucha.ledemar.es

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import radioescucha.ledemar.es.core.util.Formatos
import radioescucha.ledemar.es.core.util.Locator
import radioescucha.ledemar.es.core.util.MapaCalor
import radioescucha.ledemar.es.core.util.Posicion

/** Los mismos casos que LocatorTest.php, locator.test.js y actividad.test.js. */
class LocatorTest {

    private val madrid = 40.4168 to -3.7038
    private val barcelona = 41.3874 to 2.1686

    @Test
    fun calcula_el_locator() {
        mapOf(
            "38.0902883, -3.6244309" to "IM88ec",
            "48.14666,11.60833" to "JN58td",
            "-34.91,-56.21166" to "GF15vc",
            "90,180" to "RR99xx",
            "-90,-180" to "AA00aa",
        ).forEach { (gps, esperado) -> assertEquals(gps, esperado, Locator.de(Formatos.parsearGps(gps)!!)) }
    }

    @Test
    fun mide_distancia_y_rumbo() {
        assertEquals(505.0, Locator.distanciaKm(madrid, barcelona), 5.0)
        assertEquals(76, Locator.rumbo(madrid, barcelona))
        assertEquals(260, Locator.rumbo(barcelona, madrid))
        assertEquals(90, Locator.rumbo(0.0 to 179.5, 0.0 to -179.5))
        assertEquals(listOf("N", "N", "NE", "E", "SO", "NO", "N", "N"), listOf(0, 22, 23, 90, 225, 337, 338, 359).map(Locator::cardinal))
        assertEquals(listOf("850 m", "4,2 km", "42 km", "12.345 km"), listOf(0.85, 4.23, 42.4, 12345.0).map(Locator::formatearDistancia))
    }

    @Test
    fun posicion_segun_lo_que_se_sepa() {
        assertNull(Locator.posicion("", "38.09,-3.62"))
        assertEquals(Posicion("IM88ec"), Locator.posicion("38.0902883, -3.6244309", null))
        assertEquals(Posicion("IM88ec", "0 m"), Locator.posicion("38.0902883, -3.6244309", "38.0902883, -3.6244309"))
        assertEquals(Posicion("IM87gt", "33 km", "152° SE"), Locator.posicion("37.8286, -3.4517", "38.0902883, -3.6244309"))
    }

    @Test
    fun mapa_de_calor() {
        assertEquals(listOf(0, 1, 1, 2, 5), listOf(0, 1, 20, 21, 100).map { MapaCalor.nivel(it, 100) })
        assertEquals("Miércoles, 09:00–09:59 · 1 escucha", MapaCalor.describir(2, 9, 1))
        fun celdas(vararg c: Triple<Int, Int, Int>) = List(7) { d -> List(24) { h -> c.firstOrNull { it.first == d && it.second == h }?.third ?: 0 } }
        assertEquals(1 to 5, MapaCalor.horaPunta(celdas(Triple(1, 5, 3), Triple(2, 6, 1))))
        assertNull(MapaCalor.horaPunta(celdas(Triple(1, 5, 3), Triple(2, 6, 3))))
        assertNull(MapaCalor.horaPunta(celdas()))
    }
}
