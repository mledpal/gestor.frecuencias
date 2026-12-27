package radioescucha.ledemar.es.ui.feature.admin

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Flag
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import radioescucha.ledemar.es.core.network.Denuncia
import radioescucha.ledemar.es.core.network.Resultado
import radioescucha.ledemar.es.core.util.Formatos
import radioescucha.ledemar.es.core.util.Moderacion
import radioescucha.ledemar.es.data.AdminRepositorio
import radioescucha.ledemar.es.ui.appViewModel
import radioescucha.ledemar.es.ui.components.BarraSuperior
import radioescucha.ledemar.es.ui.components.Cargando
import radioescucha.ledemar.es.ui.components.DialogoConfirmar
import radioescucha.ledemar.es.ui.components.EstadoVacio
import radioescucha.ledemar.es.ui.components.Panel

data class DenunciasEstado(val cargando: Boolean = true, val denuncias: List<Denuncia> = emptyList(), val mensaje: String? = null)

class DenunciasViewModel(private val repo: AdminRepositorio) : ViewModel() {
    private val _estado = MutableStateFlow(DenunciasEstado())
    val estado = _estado.asStateFlow()

    init {
        viewModelScope.launch {
            when (val r = repo.denuncias()) {
                is Resultado.Ok -> _estado.update { it.copy(cargando = false, denuncias = r.datos) }
                is Resultado.Error -> _estado.update { it.copy(cargando = false, mensaje = r.mensaje) }
            }
        }
    }

    /** El servidor cierra a la vez todas las denuncias sobre lo mismo. */
    fun resolver(d: Denuncia, eliminar: Boolean) {
        viewModelScope.launch {
            when (val r = repo.resolverDenuncia(d.id, eliminar)) {
                is Resultado.Ok -> _estado.update { e ->
                    e.copy(
                        denuncias = e.denuncias.filterNot { it.tipo == d.tipo && it.elementoId == d.elementoId },
                        mensaje = if (eliminar) "Contenido eliminado" else "Denuncia cerrada",
                    )
                }
                is Resultado.Error -> _estado.update { it.copy(mensaje = r.mensaje) }
            }
        }
    }

    fun descartarMensaje() = _estado.update { it.copy(mensaje = null) }
}

@Composable
fun DenunciasPantalla(alUsuarios: () -> Unit, alVolver: () -> Unit) {
    val vm = appViewModel { DenunciasViewModel(it.adminRepositorio) }
    val estado by vm.estado.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    var eliminando by remember { mutableStateOf<Denuncia?>(null) }

    LaunchedEffect(estado.mensaje) { estado.mensaje?.let { snackbar.showSnackbar(it); vm.descartarMensaje() } }

    Scaffold(
        topBar = { BarraSuperior("Denuncias", alVolver) },
        snackbarHost = { SnackbarHost(snackbar) },
    ) { padding ->
        when {
            estado.cargando -> Cargando(Modifier.padding(padding))
            estado.denuncias.isEmpty() -> EstadoVacio(Icons.Outlined.Flag, "Nada por revisar", "Aquí aparecerán las denuncias de los usuarios.", Modifier.padding(padding))
            else -> LazyColumn(
                Modifier
                    .padding(padding)
                    .fillMaxSize(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                items(estado.denuncias, key = { it.id }) { d ->
                    Panel {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(Moderacion.nombreMotivo(d.motivo), style = MaterialTheme.typography.titleMedium)
                            Text(
                                "Un ${d.tipo} de ${d.denunciado.username}, denunciado por ${d.denunciante?.username ?: "una cuenta borrada"} el ${Formatos.fechaHoraLarga(d.creadaEn)}",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            Text(d.extracto.orEmpty())
                            d.detalle?.let { Text("Detalles: $it", style = MaterialTheme.typography.bodyMedium) }
                            FlowRow {
                                if (d.tipo == "usuario") {
                                    TextButton(onClick = alUsuarios) { Text("Ir a usuarios") }
                                } else {
                                    TextButton(
                                        onClick = { eliminando = d },
                                        colors = ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error),
                                    ) { Text("Eliminar el ${d.tipo}") }
                                }
                                TextButton(onClick = { vm.resolver(d, eliminar = false) }) { Text("Cerrar sin eliminar") }
                            }
                        }
                    }
                }
            }
        }
    }

    eliminando?.let { d ->
        DialogoConfirmar(
            titulo = "Eliminar el ${d.tipo}",
            texto = "Se borrará para todos. No se puede deshacer.",
            alConfirmar = { vm.resolver(d, eliminar = true); eliminando = null },
            alCancelar = { eliminando = null },
        )
    }
}
