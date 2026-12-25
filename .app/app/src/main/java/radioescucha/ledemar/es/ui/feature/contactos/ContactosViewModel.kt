package radioescucha.ledemar.es.ui.feature.contactos

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import kotlinx.serialization.json.Json
import radioescucha.ledemar.es.core.datastore.Sesion
import radioescucha.ledemar.es.core.network.Contacto
import radioescucha.ledemar.es.core.network.Resultado
import radioescucha.ledemar.es.core.network.TipoContacto
import radioescucha.ledemar.es.core.util.EstadoContacto
import radioescucha.ledemar.es.core.util.Filtros
import radioescucha.ledemar.es.core.util.Orden
import radioescucha.ledemar.es.core.util.Rango
import radioescucha.ledemar.es.core.util.tiposPresentes
import radioescucha.ledemar.es.data.ContactosRepositorio

data class ListaContactosEstado(
    /** Contactos propios o, si hay búsqueda avanzada, su resultado. */
    val todos: List<Contacto> = emptyList(),
    val visibles: List<Contacto> = emptyList(),
    val tipos: List<TipoContacto> = emptyList(),
    val enBusqueda: Boolean = false,
    val filtros: Filtros = Filtros(),
    val orden: Orden = Orden(),
    /** Hay texto en el buscador o algún filtro marcado. */
    val hayFiltro: Boolean = false,
    val cargando: Boolean = true,
    val error: String? = null,
)

/**
 * Contactos con búsqueda instantánea, filtros y orden. La lista, el mapa y el
 * espectro parten del mismo resultado, como useListaContactos.js en la web.
 */
class ContactosViewModel(
    private val repo: ContactosRepositorio,
    private val sesion: Sesion,
    private val json: Json,
) : ViewModel() {

    private val cargando = MutableStateFlow(true)
    private val error = MutableStateFlow<String?>(null)

    var texto by mutableStateOf("")

    /** Tramo elegido en el espectro; null = todos los contactos. */
    var rango by mutableStateOf<Rango?>(null)

    private inline fun <reified T> preferencia(origen: Flow<String?>, porDefecto: T): StateFlow<T> = origen
        .map { guardado -> guardado?.let { runCatching { json.decodeFromString<T>(it) }.getOrNull() } ?: porDefecto }
        .stateIn(viewModelScope, SharingStarted.Eagerly, porDefecto)

    private val filtros = preferencia(sesion.filtros, Filtros())
    private val orden = preferencia(sesion.orden, Orden())

    private val lista = combine(repo.contactos, repo.busqueda, filtros, orden, snapshotFlow { texto }) { propios, busqueda, f, o, t ->
        val todos = busqueda ?: propios
        ListaContactosEstado(
            todos = todos,
            visibles = o.aplicar(f.aplicar(todos, t)),
            tipos = tiposPresentes(todos),
            enBusqueda = busqueda != null,
            filtros = f,
            orden = o,
            hayFiltro = f.numero > 0 || t.isNotBlank(),
        )
    }.flowOn(Dispatchers.Default)

    val estado: StateFlow<ListaContactosEstado> = combine(lista, cargando, error) { l, carga, err ->
        l.copy(cargando = carga, error = err)
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), ListaContactosEstado())

    init {
        refrescar()
    }

    fun refrescar() {
        viewModelScope.launch {
            cargando.value = true
            launch { repo.cargarSelects() }
            val r = repo.cargar()
            // Con la copia a la vista ya lo dice el aviso de la pantalla.
            error.value = (r as? Resultado.Error)?.takeUnless { repo.copiaDe.value != null }?.mensaje
            cargando.value = false
        }
    }

    fun alternarEstado(estado: EstadoContacto) = guardar(filtros.value.alternar(estado))

    fun alternarTipo(id: Int) = guardar(filtros.value.alternarTipo(id))

    fun verTodos() {
        texto = ""
        guardar(Filtros())
    }

    private fun guardar(nuevos: Filtros) {
        viewModelScope.launch { sesion.guardarFiltros(json.encodeToString(Filtros.serializer(), nuevos)) }
    }

    fun ordenar(nuevo: Orden) {
        viewModelScope.launch { sesion.guardarOrden(json.encodeToString(Orden.serializer(), nuevo)) }
    }

    fun limpiarBusqueda() = repo.limpiarBusqueda()

    fun descartarError() {
        error.value = null
    }
}
