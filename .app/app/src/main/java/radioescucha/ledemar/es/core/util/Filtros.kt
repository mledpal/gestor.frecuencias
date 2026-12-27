package radioescucha.ledemar.es.core.util

import kotlinx.serialization.Serializable
import radioescucha.ledemar.es.core.network.Contacto
import radioescucha.ledemar.es.core.network.TipoContacto
import java.text.Collator
import java.text.Normalizer
import java.util.Locale

// Búsqueda, filtros y orden de los contactos. Mismas reglas que
// resources/js/Helpers/filtrosContactos.js.

/**
 * Los estados van en grupos: dentro de un grupo se suman (públicos o
 * privados) y entre grupos se combinan (favoritos y además privados).
 */
enum class EstadoContacto(val grupo: Int, val etiqueta: String, val cumple: (Contacto) -> Boolean) {
    FAVORITO(0, "Favoritos", { it.favorito }),
    COMPROBADO(1, "Comprobados", { it.comprobado }),
    SIN_COMPROBAR(1, "Sin comprobar", { !it.comprobado }),
    PUBLICO(2, "Públicos", { !it.privado }),
    PRIVADO(2, "Privados", { it.privado }),
}

/** Sin nada marcado se ven todos los contactos. */
@Serializable
data class Filtros(
    val estados: Set<EstadoContacto> = emptySet(),
    val tipos: Set<Int> = emptySet(),
) {
    val numero: Int get() = estados.size + tipos.size

    fun alternar(estado: EstadoContacto) = copy(estados = estados.alternar(estado))

    fun alternarTipo(id: Int) = copy(tipos = tipos.alternar(id))

    /** El texto se busca por palabras: todas deben aparecer en algún dato. */
    fun aplicar(contactos: List<Contacto>, texto: String = ""): List<Contacto> {
        val palabras = normalizarTexto(texto).split(Regex("\\s+")).filter { it.isNotEmpty() }
        val grupos = estados.groupBy { it.grupo }.values

        return contactos.filter { c ->
            grupos.all { grupo -> grupo.any { it.cumple(c) } } &&
                (tipos.isEmpty() || c.tipo?.id in tipos) &&
                coincide(c, palabras)
        }
    }

    private fun coincide(c: Contacto, palabras: List<String>): Boolean {
        if (palabras.isEmpty()) return true
        val datos = normalizarTexto(
            listOfNotNull(c.frecuencia, c.nombre, c.localizacion?.localidad, c.localizacion?.provincia).joinToString(" "),
        )
        return palabras.all { it in datos }
    }
}

private fun <T> Set<T>.alternar(valor: T): Set<T> = if (valor in this) this - valor else this + valor

private val diacriticos = Regex("\\p{Mn}+")
private val comaDecimal = Regex("(\\d),(?=\\d)")

/** Minúsculas, sin acentos y con punto decimal, para comparar textos. */
fun normalizarTexto(texto: String): String =
    Normalizer.normalize(texto, Normalizer.Form.NFD)
        .replace(diacriticos, "")
        .lowercase()
        .replace(comaDecimal, "$1.")

enum class CampoOrden(val etiqueta: String) {
    NOMBRE("Nombre"),
    FRECUENCIA("Frecuencia"),
    FECHA("Fecha"),
    ESCUCHA("Última escucha"),
    LOCALIDAD("Localidad"),
    TIPO("Tipo"),
    MODO("Modo"),
}

@Serializable
data class Orden(val campo: CampoOrden = CampoOrden.NOMBRE, val descendente: Boolean = false) {

    /** Copia ordenada; los contactos sin el dato van siempre al final. */
    fun aplicar(contactos: List<Contacto>): List<Contacto> =
        if (campo == CampoOrden.FRECUENCIA) {
            ordenarLista(contactos, naturalOrder(), descendente) { it.frecuencia?.toDoubleOrNull() }
        } else {
            ordenarLista(contactos, alfabetico(), descendente) { c ->
                val texto = when (campo) {
                    CampoOrden.FECHA -> c.fecha?.let { "$it ${c.hora.orEmpty()}" }
                    CampoOrden.ESCUCHA -> c.ultimaEscucha
                    CampoOrden.LOCALIDAD -> c.localizacion?.localidad
                    CampoOrden.TIPO -> c.tipo?.nombre
                    CampoOrden.MODO -> c.modo?.nombre
                    else -> c.nombre
                }
                textoOrdenable(texto)
            }
        }
}

/** Copia ordenada por lo que dé [valor]; lo que no tenga el dato va al final. */
internal fun <T, V : Any> ordenarLista(lista: List<T>, comparador: Comparator<V>, descendente: Boolean, valor: (T) -> V?): List<T> {
    val sentido = if (descendente) comparador.reversed() else comparador
    val (con, sin) = lista.map { it to valor(it) }.partition { it.second != null }
    return con.sortedWith { a, b -> sentido.compare(a.second!!, b.second!!) }.map { it.first } + sin.map { it.first }
}

internal fun alfabetico(): Comparator<String> {
    val reglas = Collator.getInstance(Locale.forLanguageTag("es")).apply { strength = Collator.SECONDARY }
    return Comparator { a, b -> reglas.compare(a, b) }
}

internal fun textoOrdenable(texto: String?): String? = texto?.ifBlank { null }?.let(::cifrasAlineadas)

/** Rellena los números con ceros para que "Canal 2" vaya antes que "Canal 10". */
private fun cifrasAlineadas(texto: String) = Regex("\\d+").replace(texto) { it.value.padStart(8, '0') }

/** Tipos que aparecen en los contactos, sin repetir y por nombre. */
fun tiposPresentes(contactos: List<Contacto>): List<TipoContacto> =
    contactos.mapNotNull { it.tipo }.distinctBy { it.id }.sortedBy { normalizarTexto(it.nombre) }
