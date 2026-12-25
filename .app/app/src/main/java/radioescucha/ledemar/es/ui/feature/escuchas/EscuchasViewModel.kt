package radioescucha.ledemar.es.ui.feature.escuchas

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import radioescucha.ledemar.es.core.datastore.Sesion
import radioescucha.ledemar.es.core.network.Actividad
import radioescucha.ledemar.es.core.network.Escucha
import radioescucha.ledemar.es.core.network.EscuchaPeticion
import radioescucha.ledemar.es.core.network.Resultado
import radioescucha.ledemar.es.data.ContactosRepositorio
import radioescucha.ledemar.es.data.Envio
import radioescucha.ledemar.es.data.PendientesRepositorio
import java.time.Instant

data class EscuchasEstado(
    val cargando: Boolean = true,
    val escuchas: List<Escucha> = emptyList(),
    val total: Int = 0,
    val pagina: Int = 1,
    val hayMas: Boolean = false,
    /** Hay una operación en marcha: evita registrar dos veces. */
    val ocupado: Boolean = false,
    val error: String? = null,
    val actividad: Actividad? = null,
)

/** Mensaje para el usuario; con `deshacer`, el id de la escucha recién creada. */
data class AvisoEscucha(val texto: String, val deshacer: Int? = null)

/** Historial de escuchas de un contacto y registro con «Lo acabo de oír». */
class EscuchasViewModel(
    private val repo: ContactosRepositorio,
    private val cola: PendientesRepositorio,
    private val sesion: Sesion,
    private val contactoId: Int,
) : ViewModel() {

    private val _estado = MutableStateFlow(EscuchasEstado())
    val estado = _estado.asStateFlow()

    private val _avisos = Channel<AvisoEscucha>(Channel.BUFFERED)
    val avisos = _avisos.receiveAsFlow()

    /** Guardar también dónde se ha oído. Desactivado de inicio. */
    val conUbicacion = sesion.escuchaConUbicacion.stateIn(viewModelScope, SharingStarted.Eagerly, false)

    /** Apuntadas sin conexión, todavía sin enviar. */
    val pendientes = cola.pendientes
        .map { lista -> lista.filter { it.contactoId == contactoId } }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    init {
        cargar()
        viewModelScope.launch {
            // Al enviarse alguna, aparece en el historial.
            var anteriores = 0
            pendientes.collect {
                if (it.size < anteriores) refrescar()
                anteriores = it.size
            }
        }
    }

    fun cargar() {
        viewModelScope.launch { refrescar() }
    }

    private suspend fun refrescar() {
        when (val r = repo.escuchas(contactoId)) {
            is Resultado.Ok -> _estado.update {
                it.copy(cargando = false, escuchas = r.datos.data, total = r.datos.meta.total, pagina = 1, hayMas = r.datos.meta.hayMas, error = null)
            }
            is Resultado.Error -> _estado.update { it.copy(cargando = false, error = r.mensaje) }
        }
        (repo.actividad(contactoId) as? Resultado.Ok)?.let { r -> _estado.update { it.copy(actividad = r.datos) } }
    }

    fun cargarMas() = ejecutar {
        val siguiente = _estado.value.pagina + 1
        when (val r = repo.escuchas(contactoId, siguiente)) {
            is Resultado.Ok -> _estado.update {
                it.copy(escuchas = (it.escuchas + r.datos.data).distinctBy { e -> e.id }, pagina = siguiente, hayMas = r.datos.meta.hayMas)
            }
            is Resultado.Error -> _avisos.send(AvisoEscucha(r.mensaje))
        }
    }

    /** `ubicar` obtiene la posición; null si el usuario no quiere guardarla. */
    fun oir(ubicar: (suspend () -> String?)?) = ejecutar {
        val momento = Instant.now()
        val gps = ubicar?.invoke()
        when (val r = registrar(EscuchaPeticion(gps = gps), momento)) {
            is Resultado.Ok -> {
                val escucha = r.datos.datos
                val sinUbicacion = if (ubicar != null && gps == null) ", sin ubicación" else ""
                if (escucha == null) {
                    _avisos.send(AvisoEscucha("Sin conexión: guardada en el móvil$sinUbicacion"))
                    return@ejecutar
                }
                // El servidor devuelve la anterior si es un toque repetido. Sin
                // el historial cargado no se sabe, y no se ofrece deshacer.
                val antes = _estado.value
                val conocido = !antes.cargando && antes.error == null
                val repetida = antes.escuchas.any { it.id == escucha.id }
                _avisos.send(
                    if (repetida) AvisoEscucha("Esa escucha ya estaba registrada") else AvisoEscucha("Escucha registrada$sinUbicacion", escucha.id.takeIf { conocido }),
                )
                refrescar()
            }
            is Resultado.Error -> _avisos.send(AvisoEscucha(r.mensaje))
        }
    }

    /** `alTerminar` recibe el error para mostrarlo en el diálogo, o null si se guardó. */
    fun guardar(id: Int?, peticion: EscuchaPeticion, alTerminar: (String?) -> Unit) = ejecutar {
        val r = if (id == null) registrar(peticion, Instant.now()) else repo.actualizarEscucha(id, peticion)
        alTerminar((r as? Resultado.Error)?.mensaje)
        when {
            r is Resultado.Ok && (r.datos as? Envio<*>)?.pendiente == true -> _avisos.send(AvisoEscucha("Sin conexión: guardada en el móvil"))
            r is Resultado.Ok -> refrescar()
        }
    }

    private suspend fun registrar(peticion: EscuchaPeticion, momento: Instant): Resultado<Envio<Escucha>> {
        val nombre = (repo.contactos.value + repo.busqueda.value.orEmpty()).firstOrNull { it.id == contactoId }?.nombre ?: "Contacto"
        return cola.registrarEscucha(contactoId, nombre, peticion, momento)
    }

    fun descartar(uuid: String) {
        viewModelScope.launch { cola.descartar(uuid) }
    }

    fun borrar(id: Int) = ejecutar {
        when (val r = repo.eliminarEscucha(id)) {
            is Resultado.Ok -> {
                refrescar()
                _avisos.send(AvisoEscucha("Escucha eliminada"))
            }
            is Resultado.Error -> _avisos.send(AvisoEscucha(r.mensaje))
        }
    }

    fun guardarUbicacion(activa: Boolean) {
        viewModelScope.launch { sesion.guardarEscuchaConUbicacion(activa) }
    }

    private fun ejecutar(accion: suspend () -> Unit) {
        if (_estado.value.ocupado) return
        _estado.update { it.copy(ocupado = true) }
        viewModelScope.launch {
            try {
                accion()
            } finally {
                _estado.update { it.copy(ocupado = false) }
            }
        }
    }
}
