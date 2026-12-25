package radioescucha.ledemar.es.data

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import radioescucha.ledemar.es.core.network.Contacto
import radioescucha.ledemar.es.core.network.ContactoPeticion
import radioescucha.ledemar.es.core.network.Escucha
import radioescucha.ledemar.es.core.network.EscuchaPeticion
import radioescucha.ledemar.es.core.network.Resultado
import java.io.IOException
import java.time.Instant
import java.util.UUID

/** Lo enviado, o `null` si se ha quedado en la cola por falta de conexión. */
data class Envio<T>(val datos: T?) {
    val pendiente get() = datos == null
}

/**
 * Cola de escuchas y contactos creados sin conexión. Se guarda en disco por
 * usuario y sobrevive a cerrar la sesión: solo se envía con la cuenta que la creó.
 */
class PendientesRepositorio(
    private val contactos: ContactosRepositorio,
    private val almacen: AlmacenLocal,
    private val usuarioId: () -> Int?,
) {
    private val _pendientes = MutableStateFlow<List<Pendiente>>(emptyList())
    val pendientes: StateFlow<List<Pendiente>> = _pendientes.asStateFlow()

    private val fichero = Mutex()
    private val sincronizacion = Mutex()

    /** Al cambiar de usuario se muestra su cola. */
    suspend fun cargar() = fichero.withLock {
        _pendientes.value = usuarioId()?.let { almacen.leerPendientes(it) }.orEmpty()
    }

    /**
     * Registra la escucha o la deja en la cola. El uuid evita duplicarla si el
     * servidor la guardó pero la respuesta se perdió. `momento` es el del
     * toque; con conexión pone la hora el servidor.
     */
    suspend fun registrarEscucha(contactoId: Int, nombre: String, peticion: EscuchaPeticion, momento: Instant): Resultado<Envio<Escucha>> {
        val conUuid = peticion.copy(uuid = UUID.randomUUID().toString())
        return enviarOEncolar(contactos.registrarEscucha(contactoId, conUuid)) {
            Pendiente(
                uuid = conUuid.uuid!!,
                creadoEn = momento.toString(),
                nombre = nombre,
                contactoId = contactoId,
                escucha = conUuid.copy(oidaEn = conUuid.oidaEn ?: momento.toString()),
            )
        }
    }

    suspend fun crearContacto(peticion: ContactoPeticion): Resultado<Envio<Contacto>> =
        enviarOEncolar(contactos.crear(peticion)) {
            Pendiente(UUID.randomUUID().toString(), Instant.now().toString(), peticion.nombre, contacto = peticion)
        }

    private suspend fun <T> enviarOEncolar(resultado: Resultado<T>, pendiente: () -> Pendiente): Resultado<Envio<T>> = when (resultado) {
        is Resultado.Ok -> Resultado.Ok(Envio(resultado.datos))
        is Resultado.Error -> {
            val usuario = usuarioId()
            if (!resultado.reintentable || usuario == null) {
                resultado
            } else {
                try {
                    cambiar(usuario) { it + pendiente() }
                    Resultado.Ok(Envio(null))
                } catch (_: IOException) {
                    Resultado.Error("Sin conexión, y no se ha podido guardar en el móvil")
                }
            }
        }
    }

    /**
     * Envía la cola en orden. Se detiene si no hay conexión o cambia el
     * usuario; lo que el servidor rechaza queda marcado con su motivo.
     */
    suspend fun sincronizar() {
        val usuario = usuarioId() ?: return
        if (!sincronizacion.tryLock()) return
        try {
            var enviados = 0
            for (p in almacen.leerPendientes(usuario).filter { it.error == null }) {
                if (usuarioId() != usuario) return
                val error = enviar(p)
                when {
                    error == null -> {
                        enviados++
                        cambiar(usuario) { lista -> lista.filterNot { it.uuid == p.uuid } }
                    }
                    error.codigo == 401 || error.codigo == 429 || error.codigo == null -> break
                    // Fallo del servidor: se probará en la próxima ocasión.
                    error.codigo >= 500 || error.reintentable -> Unit
                    else -> cambiar(usuario) { lista -> lista.map { if (it.uuid == p.uuid) it.copy(error = error.mensaje) else it } }
                }
            }
            if (enviados > 0 && usuarioId() == usuario) contactos.cargar()
        } catch (_: IOException) {
            // Sin espacio para actualizar la cola: se conserva la anterior.
        } finally {
            sincronizacion.unlock()
        }
    }

    /** null si se ha enviado. */
    private suspend fun enviar(p: Pendiente): Resultado.Error? {
        if (p.escucha != null && p.contactoId != null) return contactos.registrarEscucha(p.contactoId, p.escucha) as? Resultado.Error

        val nuevo = p.contacto ?: return null
        val error = contactos.crear(nuevo) as? Resultado.Error ?: return null
        // «Ya existe»: puede ser este mismo, si se perdió la respuesta anterior.
        if (error.codigo == 409) {
            val propios = contactos.cargar() as? Resultado.Ok ?: return Resultado.Error(error.mensaje)
            if (propios.datos.any { it.nombre == nuevo.nombre && it.frecuencia == nuevo.frecuencia }) return null
        }
        return error
    }

    suspend fun descartar(uuid: String) {
        val usuario = usuarioId() ?: return
        cambiar(usuario) { lista -> lista.filterNot { it.uuid == uuid } }
    }

    /** Vuelve a intentar también los rechazados. */
    suspend fun reintentar() {
        val usuario = usuarioId() ?: return
        cambiar(usuario) { lista -> lista.map { it.copy(error = null) } }
        sincronizar()
    }

    /** Al eliminar la cuenta. */
    suspend fun borrarTodo(usuario: Int) = cambiar(usuario) { emptyList() }

    private suspend fun cambiar(usuario: Int, cambio: (List<Pendiente>) -> List<Pendiente>) = fichero.withLock {
        val nuevos = cambio(almacen.leerPendientes(usuario))
        almacen.guardarPendientes(usuario, nuevos)
        if (usuarioId() == usuario) _pendientes.value = nuevos
    }
}
