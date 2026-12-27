package radioescucha.ledemar.es.ui.feature.moderacion

import android.content.Intent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Flag
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.core.net.toUri
import kotlinx.coroutines.launch
import radioescucha.ledemar.es.core.network.DenunciaPeticion
import radioescucha.ledemar.es.core.network.Resultado
import radioescucha.ledemar.es.core.network.Usuario
import radioescucha.ledemar.es.core.util.Moderacion
import radioescucha.ledemar.es.ui.components.Avatar
import radioescucha.ledemar.es.ui.components.DialogoConfirmar
import radioescucha.ledemar.es.ui.components.coloresCampo
import radioescucha.ledemar.es.ui.contenedor

/** Qué se denuncia: `comentario`, `mensaje`, `contacto` o `usuario`. */
data class Denunciable(val tipo: String, val id: Int, val autorId: Int, val autor: String)

@Composable
fun BotonModerar(alPulsar: () -> Unit) {
    IconButton(onClick = alPulsar) { Icon(Icons.Outlined.Flag, "Denunciar o bloquear") }
}

/** Denunciar un contenido y, si se quiere, bloquear a su autor. */
@Composable
fun DialogoModerar(contenido: Denunciable, alCerrar: () -> Unit, alBloquear: () -> Unit) {
    val container = contenedor()
    val scope = rememberCoroutineScope()
    var motivo by remember { mutableStateOf<String?>(null) }
    var detalle by remember { mutableStateOf("") }
    var enviando by remember { mutableStateOf(false) }
    var denunciado by remember { mutableStateOf(false) }
    var bloqueando by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }

    fun enviar(peticion: suspend () -> Resultado<Unit>, alOk: () -> Unit) {
        enviando = true
        error = null
        scope.launch {
            when (val r = peticion()) {
                is Resultado.Ok -> alOk()
                is Resultado.Error -> error = r.mensaje
            }
            enviando = false
        }
    }

    if (bloqueando) {
        DialogoConfirmar(
            titulo = "Bloquear a ${contenido.autor}",
            texto = "Dejaréis de ver lo que publica el otro y no podréis enviaros mensajes. Puedes deshacerlo en tu perfil.",
            confirmar = "Bloquear",
            alConfirmar = {
                bloqueando = false
                enviar({ container.socialRepositorio.bloquear(contenido.autorId) }) {
                    container.contactosRepositorio.quitarDeBusqueda(contenido.autorId)
                    alBloquear()
                }
            },
            alCancelar = { bloqueando = false },
        )
        return
    }

    AlertDialog(
        onDismissRequest = alCerrar,
        title = { Text(if (denunciado) "Denuncia enviada" else "Denunciar este ${contenido.tipo}") },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState())) {
                if (denunciado) {
                    Text("La revisaremos, y no diremos quién la ha enviado.")
                } else {
                    Column(Modifier.selectableGroup()) {
                        Moderacion.motivos.forEach { (id, nombre) ->
                            Row(
                                Modifier
                                    .fillMaxWidth()
                                    .heightIn(min = 48.dp)
                                    .selectable(motivo == id, role = Role.RadioButton) { motivo = id },
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                RadioButton(motivo == id, onClick = null)
                                Spacer(Modifier.width(12.dp))
                                Text(nombre)
                            }
                        }
                    }
                    OutlinedTextField(
                        value = detalle,
                        onValueChange = { if (it.length <= 500) detalle = it },
                        placeholder = { Text("Detalles (opcional)") },
                        maxLines = 4,
                        colors = coloresCampo(),
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
                error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
                TextButton(
                    onClick = { bloqueando = true },
                    enabled = !enviando,
                    colors = ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error),
                ) { Text("Bloquear a ${contenido.autor}") }
            }
        },
        confirmButton = {
            if (denunciado) {
                TextButton(onClick = alCerrar) { Text("Cerrar") }
            } else {
                TextButton(
                    onClick = {
                        enviar({
                            container.socialRepositorio.denunciar(
                                DenunciaPeticion(contenido.tipo, contenido.id, motivo!!, detalle.trim().ifBlank { null }),
                            )
                        }) { denunciado = true }
                    },
                    enabled = motivo != null && !enviando,
                ) { Text("Denunciar") }
            }
        },
        dismissButton = { if (!denunciado) TextButton(onClick = alCerrar) { Text("Cancelar") } },
    )
}

/** Lista de usuarios bloqueados del perfil. Se pide al desplegar la sección. */
@Composable
fun UsuariosBloqueados() {
    val repo = contenedor().socialRepositorio
    val scope = rememberCoroutineScope()
    var usuarios by remember { mutableStateOf<List<Usuario>?>(null) }
    var error by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(Unit) {
        when (val r = repo.bloqueados()) {
            is Resultado.Ok -> usuarios = r.datos
            is Resultado.Error -> error = r.mensaje
        }
    }

    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
        if (usuarios == null && error == null) Text("Cargando…")
        if (usuarios?.isEmpty() == true) Text("No has bloqueado a nadie.")
        usuarios?.forEach { u ->
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Avatar(u.photo, tamano = 36.dp)
                Spacer(Modifier.width(10.dp))
                Text(u.username, modifier = Modifier.weight(1f))
                TextButton(onClick = {
                    scope.launch {
                        when (val r = repo.desbloquear(u.id)) {
                            is Resultado.Ok -> { usuarios = usuarios?.filterNot { it.id == u.id }; error = null }
                            is Resultado.Error -> error = r.mensaje
                        }
                    }
                }) { Text("Desbloquear") }
            }
        }
    }
}

/** Enlaces a las normas y a la política de privacidad de la web. */
@Composable
fun EnlacesLegales() {
    val context = LocalContext.current
    val base = contenedor().baseUrl
    FlowRow {
        listOf("normas" to "Normas de uso", "privacidad" to "Política de privacidad").forEach { (ruta, texto) ->
            TextButton(onClick = { context.startActivity(Intent(Intent.ACTION_VIEW, "$base$ruta".toUri())) }) { Text(texto) }
        }
    }
}
