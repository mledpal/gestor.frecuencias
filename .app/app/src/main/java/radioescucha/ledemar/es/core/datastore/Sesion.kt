package radioescucha.ledemar.es.core.datastore

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch
import kotlinx.serialization.json.Json
import radioescucha.ledemar.es.core.network.Usuario

private val Context.dataStore by preferencesDataStore(name = "radioescucha")

/**
 * Estado de la sesión y preferencias persistidas en DataStore. El token se
 * mantiene también en memoria para que el interceptor HTTP lo lea sin bloquear.
 */
class Sesion(
    private val context: Context,
    private val json: Json,
    private val scope: CoroutineScope,
) {
    private val claveToken = stringPreferencesKey("token")
    private val claveUsuario = stringPreferencesKey("usuario")
    private val claveTema = stringPreferencesKey("tema")
    private val claveFiltros = stringPreferencesKey("filtros")
    private val claveOrden = stringPreferencesKey("orden")
    private val claveEscuchaUbicacion = booleanPreferencesKey("escucha_con_ubicacion")
    private val claveNovedades = stringPreferencesKey("novedades_vistas")

    @Volatile
    var token: String? = null
        private set

    private val _usuario = MutableStateFlow<Usuario?>(null)
    val usuario: StateFlow<Usuario?> = _usuario.asStateFlow()

    /** null mientras se lee DataStore al arrancar. */
    private val _autenticado = MutableStateFlow<Boolean?>(null)
    val autenticado: StateFlow<Boolean?> = _autenticado.asStateFlow()

    /** Tema de la cuenta. Se conserva al salir, para la pantalla de acceso. */
    private val _tema = MutableStateFlow(Tema.POR_DEFECTO)
    val tema: StateFlow<Tema> = _tema.asStateFlow()

    val filtros = context.dataStore.data.map { prefs -> prefs[claveFiltros] }
    val orden = context.dataStore.data.map { prefs -> prefs[claveOrden] }
    val escuchaConUbicacion = context.dataStore.data.map { prefs -> prefs[claveEscuchaUbicacion] ?: false }
    val novedadesVistas = context.dataStore.data.map { prefs -> prefs[claveNovedades] }

    init {
        scope.launch {
            val prefs = context.dataStore.data.first()
            Tema.deId(prefs[claveTema])?.let { _tema.value = it }
            token = prefs[claveToken]
            _usuario.value = prefs[claveUsuario]?.let { runCatching { json.decodeFromString<Usuario>(it) }.getOrNull() }
            _autenticado.value = token != null
        }
    }

    suspend fun iniciar(token: String, usuario: Usuario) {
        this.token = token
        context.dataStore.edit {
            it[claveToken] = token
            it[claveUsuario] = json.encodeToString(Usuario.serializer(), usuario)
        }
        _usuario.value = usuario
        sincronizarTema(usuario)
        _autenticado.value = true
    }

    suspend fun actualizarUsuario(usuario: Usuario) {
        context.dataStore.edit { it[claveUsuario] = json.encodeToString(Usuario.serializer(), usuario) }
        _usuario.value = usuario
        sincronizarTema(usuario)
    }

    /** Cierra la sesión local (también se llama al recibir un 401). */
    fun cerrar() {
        token = null
        _usuario.value = null
        _autenticado.value = false
        scope.launch {
            context.dataStore.edit {
                it.remove(claveToken)
                it.remove(claveUsuario)
            }
        }
    }

    suspend fun aplicarTema(tema: Tema) {
        _tema.value = tema
        context.dataStore.edit { it[claveTema] = tema.id }
    }

    private suspend fun sincronizarTema(usuario: Usuario) {
        Tema.deId(usuario.tema)?.takeIf { it != _tema.value }?.let { aplicarTema(it) }
    }

    suspend fun guardarOrden(valor: String) {
        context.dataStore.edit { it[claveOrden] = valor }
    }

    suspend fun guardarEscuchaConUbicacion(activa: Boolean) {
        context.dataStore.edit { it[claveEscuchaUbicacion] = activa }
    }

    suspend fun guardarNovedadesVistas(version: String) {
        context.dataStore.edit { it[claveNovedades] = version }
    }

    suspend fun guardarFiltros(valor: String) {
        context.dataStore.edit { it[claveFiltros] = valor }
    }
}
