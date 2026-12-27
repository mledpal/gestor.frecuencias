package radioescucha.ledemar.es.core.util

/** Motivos de denuncia: copia de App\Enums\MotivoDenuncia y Helpers/moderacion.js. */
object Moderacion {
    val motivos = linkedMapOf(
        "spam" to "Correo basura o engaño",
        "acoso" to "Acoso o amenazas",
        "odio" to "Odio o discriminación",
        "sexual" to "Contenido sexual o violento",
        "menores" to "Pone en peligro a menores",
        "privacidad" to "Publica datos privados",
        "ilegal" to "Otra actividad ilegal",
        "otro" to "Otro motivo",
    )

    fun nombreMotivo(motivo: String): String = motivos[motivo] ?: motivo
}
