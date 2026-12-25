package radioescucha.ledemar.es.core.util

import radioescucha.ledemar.es.core.network.Contacto
import java.util.Locale
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.log10
import kotlin.math.max
import kotlin.math.pow

// Cálculos del espectro. Mismas reglas que resources/js/Helpers/espectro.js.

/** Tramo del espectro, en MHz. */
data class Rango(val desde: Double, val hasta: Double) {
    val ancho: Double get() = hasta - desde

    /** Posición de una frecuencia dentro del tramo, de 0 a 1. */
    fun posicion(mhz: Double): Double = (mhz - desde) / ancho
}

/** Tramos que se rotulan (asignaciones en España). */
enum class BandaEspectro(val nombre: String, val desde: Double, val hasta: Double) {
    HF("HF", 3.0, 30.0),
    SEIS_METROS("6 m", 50.0, 52.0),
    FM("FM", 87.5, 108.0),
    AEREA("Aérea", 108.0, 137.0),
    DOS_METROS("2 m", 144.0, 146.0),
    VHF("VHF", 146.0, 174.0),
    SETENTA_CENTIMETROS("70 cm", 430.0, 440.0),
    UHF("UHF", 440.0, 470.0);

    val rango: Rango get() = conMargen(desde, hasta)
}

data class Senal(val desde: Double, val hasta: Double, val contactos: List<Contacto>, val posicion: Double)

data class MarcaEje(val etiqueta: String, val posicion: Double)

private const val ANCHO_MINIMO = 0.1

val Contacto.mhz: Double? get() = frecuencia?.toDoubleOrNull()?.takeIf { it > 0 }

private fun conMargen(desde: Double, hasta: Double): Rango {
    val margen = max((hasta - desde) * 0.04, ANCHO_MINIMO / 2)
    return Rango(max(0.0, desde - margen), hasta + margen)
}

object Espectro {

    /** Tramo que abarca todos los contactos, o null si no hay ninguno. */
    fun rangoDe(contactos: List<Contacto>): Rango? {
        val mhz = contactos.mapNotNull { it.mhz }
        return if (mhz.isEmpty()) null else conMargen(mhz.min(), mhz.max())
    }

    /** El límite superior es abierto: cada frecuencia cae en una sola banda. */
    fun bandasConContactos(contactos: List<Contacto>): List<BandaEspectro> {
        val mhz = contactos.mapNotNull { it.mhz }
        return BandaEspectro.entries.filter { b -> mhz.any { it >= b.desde && it < b.hasta } }
    }

    /** Desplaza o recorta un tramo para que no se salga de los límites. */
    fun encajar(rango: Rango, limites: Rango): Rango {
        val ancho = max(rango.ancho, ANCHO_MINIMO)
        if (ancho >= limites.ancho) return limites
        val inicio = rango.desde.coerceIn(limites.desde, limites.hasta - ancho)
        return Rango(inicio, inicio + ancho)
    }

    /** Amplía (factor < 1) o aleja dejando fijo el punto `ancla`, de 0 a 1. */
    fun zoom(rango: Rango, factor: Double, ancla: Double, limites: Rango): Rango {
        val ancho = max(rango.ancho * factor, ANCHO_MINIMO)
        val fijo = rango.desde + rango.ancho * ancla
        return encajar(Rango(fijo - ancho * ancla, fijo + ancho * (1 - ancla)), limites)
    }

    /**
     * Junta en una sola señal los contactos que, al ancho actual, quedarían
     * pegados. `separacion` va en las mismas unidades que `ancho`.
     */
    fun agrupar(contactos: List<Contacto>, rango: Rango, ancho: Float, separacion: Float): List<Senal> {
        val minimo = rango.ancho / ancho * separacion
        val grupos = mutableListOf<MutableList<Pair<Double, Contacto>>>()

        contactos.mapNotNull { c -> c.mhz?.let { it to c } }
            .filter { it.first >= rango.desde && it.first <= rango.hasta }
            .sortedBy { it.first }
            .forEach { punto ->
                val ultimo = grupos.lastOrNull()
                if (ultimo != null && punto.first - ultimo.first().first < minimo) ultimo += punto else grupos += mutableListOf(punto)
            }

        return grupos.map { g ->
            val desde = g.first().first
            val hasta = g.last().first
            Senal(desde, hasta, g.map { it.second }, rango.posicion((desde + hasta) / 2))
        }
    }

    /** Marcas del eje en pasos de 1, 2 o 5, separadas al menos `separacion`. */
    fun marcas(rango: Rango, ancho: Float, separacion: Float): List<MarcaEje> {
        val minimo = rango.ancho / ancho * separacion
        val potencia = 10.0.pow(floor(log10(minimo)))
        val paso = listOf(1, 2, 5, 10).first { it * potencia >= minimo } * potencia
        val decimales = max(0, -floor(log10(paso) + 1e-9).toInt())
        val primera = ceil(rango.desde / paso).toLong()
        val ultima = floor(rango.hasta / paso).toLong()

        return (primera..ultima).map { n ->
            val mhz = n * paso
            MarcaEje(String.format(Locale.US, "%.${decimales}f", mhz), rango.posicion(mhz))
        }
    }
}

/** Contactos que comparten coordenadas (ver resources/js/Helpers/puntosMapa.js). */
data class PuntoMapa(val lat: Double, val lng: Double, val contactos: List<Contacto>)

fun puntosMapa(contactos: List<Contacto>): List<PuntoMapa> =
    contactos.mapNotNull { c -> Formatos.parsearGps(c.localizacion?.gps)?.let { it to c } }
        .groupBy({ it.first }, { it.second })
        .map { (gps, suyos) -> PuntoMapa(gps.first, gps.second, suyos) }
