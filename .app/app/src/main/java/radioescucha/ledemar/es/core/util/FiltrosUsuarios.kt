package radioescucha.ledemar.es.core.util

import radioescucha.ledemar.es.core.network.Usuario
import java.time.Duration
import java.time.OffsetDateTime
import java.time.ZonedDateTime
import java.time.temporal.ChronoUnit

// Búsqueda, filtros y orden de la administración de usuarios. Mismas reglas
// que resources/js/Helpers/filtrosUsuarios.js.

/** Conectado en los últimos [dias]; con 0, desde las doce de esta noche. */
private fun Usuario.activo(dias: Long, ahora: ZonedDateTime): Boolean {
    val conexion = instante(conectadoEn) ?: return false
    val limite = if (dias == 0L) ahora.truncatedTo(ChronoUnit.DAYS).toInstant() else ahora.toInstant() - Duration.ofDays(dias)
    return conexion >= limite
}

private fun Usuario.registradoEsteMes(ahora: ZonedDateTime): Boolean {
    val alta = instante(registradoEn) ?: return false
    return alta >= ahora.truncatedTo(ChronoUnit.DAYS).withDayOfMonth(1).toInstant()
}

/** Avisado y sin volver en plazo: al volver, el servidor borra el aviso. */
private fun Usuario.plazoVencido(ahora: ZonedDateTime): Boolean {
    val aviso = instante(avisadoEn) ?: return false
    return aviso <= ahora.toInstant() - Duration.ofDays(DIAS_PLAZO)
}

/** Días que tiene un usuario avisado para volver (InactividadService). */
private const val DIAS_PLAZO = 30L

private fun instante(iso: String?) = iso?.let { runCatching { OffsetDateTime.parse(it).toInstant() }.getOrNull() }

/** Dentro de un grupo se suman y entre grupos se combinan. */
enum class FiltroUsuario(val grupo: Int, val etiqueta: String, val cumple: (Usuario, ZonedDateTime) -> Boolean) {
    HOY(0, "Activos hoy", { u, ahora -> u.activo(0, ahora) }),
    SEMANA(0, "Últimos 7 días", { u, ahora -> u.activo(7, ahora) }),
    MES(0, "Últimos 30 días", { u, ahora -> u.activo(30, ahora) }),
    INACTIVO_3M(0, "Inactivos más de 3 meses", { u, ahora -> !u.activo(90, ahora) }),
    INACTIVO_1A(0, "Inactivos más de 1 año", { u, ahora -> !u.activo(365, ahora) }),
    ALTAS_MES(5, "Altas de este mes", { u, ahora -> u.registradoEsteMes(ahora) }),
    CON_CONTACTOS(1, "Con contactos", { u, _ -> u.totalContactos > 0 }),
    SIN_CONTACTOS(1, "Sin contactos", { u, _ -> u.totalContactos == 0 }),
    CON_DOS_PASOS(2, "Con dos pasos", { u, _ -> u.dosPasos }),
    SIN_DOS_PASOS(2, "Sin dos pasos", { u, _ -> !u.dosPasos }),
    DENUNCIAS(3, "Con denuncias pendientes", { u, _ -> u.denunciasPendientes > 0 }),
    AVISADOS(4, "Avisados", { u, _ -> u.avisadoEn != null }),
    PLAZO_VENCIDO(4, "Plazo vencido", { u, ahora -> u.plazoVencido(ahora) }),
}

/** El texto se busca por palabras: todas deben aparecer en algún dato. */
fun filtrarUsuarios(
    usuarios: List<Usuario>,
    filtros: Set<FiltroUsuario>,
    texto: String = "",
    ahora: ZonedDateTime = ZonedDateTime.now(),
): List<Usuario> {
    val palabras = normalizarTexto(texto).split(Regex("\\s+")).filter { it.isNotEmpty() }
    val grupos = filtros.groupBy { it.grupo }.values

    return usuarios.filter { u ->
        val datos = normalizarTexto(
            listOfNotNull(
                u.username, u.nombre, u.apellidos, u.indicativo, u.email, u.ip,
                u.localizacion?.localidad, u.localizacion?.provincia,
            ).joinToString(" "),
        )
        grupos.all { grupo -> grupo.any { it.cumple(u, ahora) } } && palabras.all { it in datos }
    }
}

/** Las fechas y los totales interesan de mayor a menor. */
enum class CampoOrdenUsuario(val etiqueta: String, val empiezaDescendente: Boolean = false) {
    CONEXION("Última conexión", true),
    NOMBRE("Usuario"),
    REGISTRO("Registro", true),
    CONTACTOS("Contactos", true),
    LOCALIDAD("Localidad"),
}

data class OrdenUsuarios(val campo: CampoOrdenUsuario = CampoOrdenUsuario.CONEXION, val descendente: Boolean = true) {

    /** Copia ordenada; los usuarios sin el dato van siempre al final. */
    fun aplicar(usuarios: List<Usuario>): List<Usuario> = when (campo) {
        CampoOrdenUsuario.CONEXION -> ordenarLista(usuarios, naturalOrder(), descendente) { instante(it.conectadoEn) }
        CampoOrdenUsuario.REGISTRO -> ordenarLista(usuarios, naturalOrder(), descendente) { instante(it.registradoEn) }
        CampoOrdenUsuario.CONTACTOS -> ordenarLista(usuarios, naturalOrder(), descendente) { it.totalContactos }
        CampoOrdenUsuario.NOMBRE -> ordenarLista(usuarios, alfabetico(), descendente) { textoOrdenable(it.username) }
        CampoOrdenUsuario.LOCALIDAD -> ordenarLista(usuarios, alfabetico(), descendente) { textoOrdenable(it.localizacion?.localidad) }
    }
}
