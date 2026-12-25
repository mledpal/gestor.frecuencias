package radioescucha.ledemar.es.core.util

import kotlin.math.ceil

/**
 * Escuchas por día y hora: celdas[lunes..domingo][0..23]. Mismas reglas que
 * resources/js/Helpers/actividad.js.
 */
object MapaCalor {
    const val NIVELES = 5
    val dias = listOf("Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo")

    fun maximo(celdas: List<List<Int>>): Int = celdas.maxOfOrNull { it.maxOrNull() ?: 0 } ?: 0

    /** De 0 (ninguna escucha) a [NIVELES] (la casilla que más). */
    fun nivel(n: Int, max: Int): Int = if (n == 0) 0 else ceil(n.toDouble() / max * NIVELES).toInt()

    fun describir(dia: Int, hora: Int, n: Int): String {
        val h = hora.toString().padStart(2, '0')
        return "${dias[dia]}, $h:00–$h:59 · $n ${if (n == 1) "escucha" else "escuchas"}"
    }

    /** (día, hora) con más escuchas, o null si hay empate. */
    fun horaPunta(celdas: List<List<Int>>): Pair<Int, Int>? {
        val max = maximo(celdas)
        if (max == 0) return null
        return celdas.flatMapIndexed { dia, horas -> horas.mapIndexedNotNull { hora, n -> if (n == max) dia to hora else null } }.singleOrNull()
    }
}
