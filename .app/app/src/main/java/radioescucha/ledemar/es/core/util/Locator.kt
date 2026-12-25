package radioescucha.ledemar.es.core.util

import java.util.Locale
import kotlin.math.asin
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

/** Sin ubicación propia no hay distancia; en el mismo sitio no hay rumbo. */
data class Posicion(val locator: String, val distancia: String? = null, val rumbo: String? = null)

/**
 * Locator Maidenhead, distancia y rumbo. Mismas reglas que
 * resources/js/Helpers/locator.js y App\Support\Locator.
 */
object Locator {

    private const val RADIO_TIERRA_KM = 6371.0
    private val rumbos = listOf("N", "NE", "E", "SE", "S", "SO", "O", "NO")

    /** Locator de 6 caracteres, como "IM88ec". */
    fun de(punto: Pair<Double, Double>): String {
        // El polo norte y el antimeridiano caen en la última cuadrícula.
        val lon = min(punto.second + 180, 359.999999)
        val lat = min(punto.first + 90, 179.999999)
        return buildString {
            append('A' + (lon / 20).toInt())
            append('A' + (lat / 10).toInt())
            append((lon % 20 / 2).toInt())
            append((lat % 10).toInt())
            append('a' + (lon % 2 * 12).toInt())
            append('a' + (lat % 1 * 24).toInt())
        }
    }

    fun distanciaKm(a: Pair<Double, Double>, b: Pair<Double, Double>): Double {
        val dLat = Math.toRadians(b.first - a.first)
        val dLng = Math.toRadians(b.second - a.second)
        val h = sin(dLat / 2).pow(2) + cos(Math.toRadians(a.first)) * cos(Math.toRadians(b.first)) * sin(dLng / 2).pow(2)
        return 2 * RADIO_TIERRA_KM * asin(min(1.0, sqrt(h)))
    }

    /** Rumbo inicial de `a` hacia `b`, en grados enteros (0 = norte). */
    fun rumbo(a: Pair<Double, Double>, b: Pair<Double, Double>): Int {
        val dLng = Math.toRadians(b.second - a.second)
        val latA = Math.toRadians(a.first)
        val latB = Math.toRadians(b.first)
        val y = sin(dLng) * cos(latB)
        val x = cos(latA) * sin(latB) - sin(latA) * cos(latB) * cos(dLng)
        return (Math.toDegrees(atan2(y, x)) + 360).roundToInt() % 360
    }

    fun cardinal(grados: Int): String = rumbos[(grados / 45.0).roundToInt() % 8]

    /** "850 m", "4,2 km" o "1.234 km". */
    fun formatearDistancia(km: Double): String = when {
        km < 1 -> "${(km * 1000).roundToInt()} m"
        km < 10 -> String.format(Locale.US, "%.1f km", km).replace('.', ',')
        else -> String.format(Locale.US, "%,d km", km.roundToInt()).replace(',', '.')
    }

    fun posicion(gpsContacto: String?, gpsPropio: String?): Posicion? {
        val destino = Formatos.parsearGps(gpsContacto) ?: return null
        val origen = Formatos.parsearGps(gpsPropio) ?: return Posicion(de(destino))
        val km = distanciaKm(origen, destino)
        val rumbo = if (km >= 0.01) rumbo(origen, destino).let { "$it° ${cardinal(it)}" } else null
        return Posicion(de(destino), formatearDistancia(km), rumbo)
    }
}
