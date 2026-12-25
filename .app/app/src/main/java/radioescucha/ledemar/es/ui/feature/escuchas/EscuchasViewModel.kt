package radioescucha.ledemar.es.ui.feature.escuchas

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import radioescucha.ledemar.es.core.datastore.Sesion
import radioescucha.ledemar.es.core.network.Escucha
import radioescucha.ledemar.es.core.network.EscuchaPeticion
import radioescucha.ledemar.es.core.network.Resultado
import radioescucha.ledemar.es.data.ContactosRepositorio

data class EscuchasEstado(
    val cargando: Boolean = true,
    val escuchas: List<Escucha> = emptyList(),
    val total: Int = 0,
    val pagina: Int = 1,
    val hayMas: Boolean = false,
    /** Hay una operación en marcha: evita registrar dos veces. */
    val ocupado: Boolean = false,
    val error: String? = null,
)

/** Mensaje para el usuario; con `deshacer`, el id de la escucha recién creada. */
data class AvisoEscucha(val texto: String, val deshacer: Int? = null)

/** Historial de escuchas de un contacto y registro con «Lo acabo de oír». */
class EscuchasViewModel(
    private val repo: ContactosRepositorio,
    private val sesion: Sesion,
    private val contactoId: Int,
) : ViewModel() {

    private val _estado = MutableStateFlow(EscuchasEstado())
    val estado = _estado.asStateFlow()

    private val _avisos = Channel<AvisoEscucha>(Channel.BUFFERED)
    val avisos = _avisos.receiveAsFlow()

    /** Guardar también dónde se ha oído. Desactivado de inicio. */
    val conUbicacion = sesion.escuchaConUbicacion.stateIn(viewModelScope, SharingStarted.Eagerly, false)

    init {
        cargar()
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
        val gps = ubicar?.invoke()
        when (val r = repo.registrarEscucha(contactoId, EscuchaPeticion(gps = gps))) {
            is Resultado.Ok -> {
                // El servidor devuelve la anterior si es un toque repetido.
                val repetida = _estado.value.escuchas.any { it.id == r.datos.id }
                refrescar()
                _avisos.send(
                    when {
                        repetida -> AvisoEscucha("Esa escucha ya estaba registrada")
                        ubicar != null && gps == null -> AvisoEscucha("Escucha registrada, sin ubicación", r.datos.id)
                        else -> AvisoEscucha("Escucha registrada", r.datos.id)
                    },
                )
            }
            is Resultado.Error -> _avisos.send(AvisoEscucha(r.mensaje))
        }
    }

    /** `alTerminar` recibe el error para mostrarlo en el diálogo, o null si se guardó. */
    fun guardar(id: Int?, peticion: EscuchaPeticion, alTerminar: (String?) -> Unit) = ejecutar {
        val r = if (id == null) repo.registrarEscucha(contactoId, peticion) else repo.actualizarEscucha(id, peticion)
        if (r is Resultado.Ok) refrescar()
        alTerminar((r as? Resultado.Error)?.mensaje)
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
