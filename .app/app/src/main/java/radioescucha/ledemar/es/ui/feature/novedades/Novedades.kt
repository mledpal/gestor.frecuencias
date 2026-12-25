package radioescucha.ledemar.es.ui.feature.novedades

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.FileUpload
import androidx.compose.material.icons.filled.Hearing
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.SignalCellularAlt
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import radioescucha.ledemar.es.core.network.Novedades
import radioescucha.ledemar.es.core.network.Resultado
import radioescucha.ledemar.es.ui.contenedor
import radioescucha.ledemar.es.ui.theme.escaner

/** Los nombres son de Font Awesome (config/novedades.php en el servidor). */
private fun icono(nombre: String?) = when (nombre) {
    "fa-ear-listen" -> Icons.Filled.Hearing
    "fa-fire" -> Icons.Filled.LocalFireDepartment
    "fa-compass" -> Icons.Filled.Explore
    "fa-signal" -> Icons.Filled.SignalCellularAlt
    "fa-file-export" -> Icons.Filled.FileUpload
    else -> Icons.Filled.Campaign
}

/** Muestra el cartel al entrar si hay novedades que no se han visto en este móvil. */
@Composable
fun NovedadesAlEntrar() {
    val container = contenedor()
    val scope = rememberCoroutineScope()
    var novedades by remember { mutableStateOf<Novedades?>(null) }

    LaunchedEffect(Unit) {
        // Sin conexión, o con un servidor anterior, simplemente no sale.
        val recibidas = (container.perfilRepositorio.novedades() as? Resultado.Ok)?.datos ?: return@LaunchedEffect
        if (recibidas.puntos.isNotEmpty() && recibidas.version != container.sesion.novedadesVistas.first()) novedades = recibidas
    }

    novedades?.let {
        DialogoNovedades(it, alCerrar = {
            novedades = null
            scope.launch { container.sesion.guardarNovedadesVistas(it.version) }
        })
    }
}

@Composable
fun DialogoNovedades(novedades: Novedades, alCerrar: () -> Unit) {
    AlertDialog(
        onDismissRequest = alCerrar,
        title = { Text("Novedades") },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                novedades.puntos.forEach { punto ->
                    Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                        Icon(icono(punto.icono), contentDescription = null, tint = MaterialTheme.escaner.enlace)
                        Column {
                            Text(punto.titulo, style = MaterialTheme.typography.titleSmall)
                            Text(punto.texto, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.escaner.rotulo)
                        }
                    }
                }
            }
        },
        confirmButton = { TextButton(onClick = alCerrar) { Text("Entendido") } },
    )
}
