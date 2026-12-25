package radioescucha.ledemar.es.core.datastore

/**
 * Temas visuales, los mismos que en la web. Los ids coinciden con
 * App\Enums\Tema; los colores están en ui/theme/Tema.kt.
 */
enum class Tema(val id: String, val nombre: String, val descripcion: String) {
    GRAFITO("grafito", "Grafito", "Oscuro, con pantalla gris hielo y detalles champán"),
    ALUMINIO("aluminio", "Aluminio", "Claro, como el frontal de un receptor clásico"),
    ACERO("acero", "Acero", "Claro y sobrio, azul acero y cobre");

    companion object {
        val POR_DEFECTO = GRAFITO

        /** null si el id no existe (p. ej. los antiguos SISTEMA, CLARO y OSCURO). */
        fun deId(id: String?): Tema? = entries.firstOrNull { it.id == id }
    }
}
