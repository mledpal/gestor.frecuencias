package radioescucha.ledemar.es.ui.feature.pendientes

import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CloudOff
import androidx.compose.material.icons.filled.CloudUpload
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Error
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlinx.coroutines.launch
import radioescucha.ledemar.es.core.util.Formatos
import radioescucha.ledemar.es.data.Pendiente
import radioescucha.ledemar.es.ui.components.BotonPrincipal
import radioescucha.ledemar.es.ui.components.DialogoConfirmar
import radioescucha.ledemar.es.ui.contenedor
import radioescucha.ledemar.es.ui.theme.escaner

/** Avisa de que se ve la copia guardada o de que hay datos por enviar. */
@Composable
fun AvisoConexion(modifier: Modifier = Modifier) {
    val container = contenedor()
    val datosDe by container.contactosRepositorio.copiaDe.collectAsStateWithLifecycle()
    val pendientes by container.pendientesRepositorio.pendientes.collectAsStateWithLifecycle()
    var verPendientes by rememberSaveable { mutableStateOf(false) }
    val rechazados = pendientes.count { it.error != null }

    val textos = listOfNotNull(
        datosDe?.let { "Sin conexión. Contactos del ${Formatos.fechaHoraLocal(it)}" },
        pendientes.size.takeIf { it > 0 }?.let { "$it por enviar" },
        rechazados.takeIf { it > 0 }?.let { if (it == 1) "1 con error" else "$it con errores" },
    )
    if (textos.isNotEmpty()) {
        val e = MaterialTheme.escaner
        Row(
            modifier
                .fillMaxWidth()
                .border(1.dp, if (rechazados > 0) e.error else e.borde, MaterialTheme.shapes.small)
                .then(if (pendientes.isEmpty()) Modifier else Modifier.clickable(role = Role.Button) { verPendientes = true })
                .heightIn(min = 48.dp)
                .padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Icon(
                when {
                    rechazados > 0 -> Icons.Filled.Error
                    datosDe != null -> Icons.Filled.CloudOff
                    else -> Icons.Filled.CloudUpload
                },
                contentDescription = null,
                tint = if (rechazados > 0) e.error else e.rotulo,
                modifier = Modifier.size(20.dp),
            )
            Text(textos.joinToString(" · "), style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f))
            if (pendientes.isNotEmpty()) Text("Ver", style = MaterialTheme.typography.labelLarge, color = e.enlace)
        }
    }

    if (verPendientes) HojaPendientes(pendientes, alCerrar = { verPendientes = false })
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun HojaPendientes(pendientes: List<Pendiente>, alCerrar: () -> Unit) {
    val repo = contenedor().pendientesRepositorio
    val scope = rememberCoroutineScope()
    var enviando by remember { mutableStateOf(false) }
    var descartando by remember { mutableStateOf<Pendiente?>(null) }

    LaunchedEffect(pendientes.isEmpty()) { if (pendientes.isEmpty()) alCerrar() }

    ModalBottomSheet(onDismissRequest = alCerrar, containerColor = MaterialTheme.escaner.panel) {
        Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("Por enviar", style = MaterialTheme.typography.titleLarge)
            Text(
                "Guardado en este móvil. Se envía solo al recuperar la conexión con la app abierta, o al volver a abrirla.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.escaner.rotulo,
            )
            LazyColumn(Modifier.weight(1f, fill = false)) {
                items(pendientes, key = { it.uuid }) { p ->
                    FilaPendiente(p, alDescartar = { descartando = p })
                    HorizontalDivider(color = MaterialTheme.escaner.borde)
                }
            }
            BotonPrincipal("Enviar ahora", enviando, {
                enviando = true
                scope.launch {
                    repo.reintentar()
                    enviando = false
                }
            }, icono = Icons.Filled.CloudUpload)
        }
    }

    descartando?.let { p ->
        DialogoConfirmar(
            titulo = "Descartar",
            texto = "«${p.nombre}» no se enviará y se perderá lo que apuntaste.",
            confirmar = "Descartar",
            alConfirmar = {
                descartando = null
                scope.launch { repo.descartar(p.uuid) }
            },
            alCancelar = { descartando = null },
        )
    }
}

@Composable
fun FilaPendiente(p: Pendiente, alDescartar: () -> Unit, modifier: Modifier = Modifier) {
    Row(modifier.padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(p.nombre, style = MaterialTheme.typography.titleSmall)
            Text(
                if (p.contacto != null) "Contacto nuevo · ${p.contacto.frecuencia} MHz" else "Escucha del ${Formatos.fechaHoraLocal(p.escucha?.oidaEn)}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.escaner.rotulo,
            )
            p.error?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.escaner.error) }
        }
        IconButton(onClick = alDescartar) { Icon(Icons.Filled.Delete, "Descartar") }
    }
}
