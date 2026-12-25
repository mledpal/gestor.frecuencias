package radioescucha.ledemar.es.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.KSerializer
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.Json
import radioescucha.ledemar.es.core.network.Contacto
import radioescucha.ledemar.es.core.network.ContactoPeticion
import radioescucha.ledemar.es.core.network.EscuchaPeticion
import radioescucha.ledemar.es.core.network.Selects
import java.io.File
import java.io.IOException
import java.nio.file.Files
import java.nio.file.StandardCopyOption

/** Copia de los contactos para verlos sin conexión. */
@Serializable
data class CopiaContactos(val contactos: List<Contacto>, val selects: Selects? = null, val guardadaEn: String)

/** Escucha o contacto nuevo que aún no ha llegado al servidor. Lleva uno de los dos. */
@Serializable
data class Pendiente(
    val uuid: String,
    val creadoEn: String,
    val nombre: String,
    val contactoId: Int? = null,
    val escucha: EscuchaPeticion? = null,
    val contacto: ContactoPeticion? = null,
    /** El servidor lo rechazó: no se reintenta solo. */
    val error: String? = null,
)

/**
 * Ficheros JSON por usuario. `carpeta` queda fuera de las copias de seguridad
 * de Android porque incluye notas y ubicaciones privadas.
 */
class AlmacenLocal(private val carpeta: File, private val json: Json) {

    private fun copia(usuarioId: Int) = File(carpeta, "copia-$usuarioId.json")
    private fun cola(usuarioId: Int) = File(carpeta, "pendientes-$usuarioId.json")

    suspend fun leerCopia(usuarioId: Int): CopiaContactos? = leer(copia(usuarioId), CopiaContactos.serializer())

    /** Si no se puede guardar, solo se pierde la vista sin conexión. */
    suspend fun guardarCopia(usuarioId: Int, copia: CopiaContactos) {
        runCatching { escribir(copia(usuarioId), CopiaContactos.serializer(), copia) }
    }

    suspend fun borrarCopias() = withContext(Dispatchers.IO) {
        carpeta.listFiles { f -> f.name.startsWith("copia-") }?.forEach { it.delete() }
        Unit
    }

    suspend fun leerPendientes(usuarioId: Int): List<Pendiente> =
        leer(cola(usuarioId), ListSerializer(Pendiente.serializer())).orEmpty()

    @Throws(IOException::class)
    suspend fun guardarPendientes(usuarioId: Int, pendientes: List<Pendiente>) =
        escribir(cola(usuarioId), ListSerializer(Pendiente.serializer()), pendientes)

    private suspend fun <T> leer(fichero: File, serializador: KSerializer<T>): T? = withContext(Dispatchers.IO) {
        if (!fichero.exists()) return@withContext null
        val leido = runCatching { json.decodeFromString(serializador, fichero.readText()) }
        // Un fichero ilegible se aparta en vez de sobrescribirse.
        if (leido.isFailure) fichero.renameTo(File(carpeta, "${fichero.name}.danado"))
        leido.getOrNull()
    }

    /** Escribe aparte y sustituye, para no dejar el fichero a medias. */
    private suspend fun <T> escribir(fichero: File, serializador: KSerializer<T>, datos: T) = withContext(Dispatchers.IO) {
        carpeta.mkdirs()
        val temporal = File(carpeta, "${fichero.name}.tmp")
        temporal.outputStream().use {
            it.write(json.encodeToString(serializador, datos).toByteArray())
            it.fd.sync()
        }
        Files.move(temporal.toPath(), fichero.toPath(), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE)
        Unit
    }
}
