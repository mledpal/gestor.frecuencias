package radioescucha.ledemar.es.ui.feature.escuchas

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Hearing
import androidx.compose.material.icons.filled.MoreTime
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import radioescucha.ledemar.es.core.network.Escucha
import radioescucha.ledemar.es.core.network.EscuchaPeticion
import radioescucha.ledemar.es.core.util.Formatos
import radioescucha.ledemar.es.core.util.permisosUbicacion
import radioescucha.ledemar.es.core.util.tienePermisoUbicacion
import radioescucha.ledemar.es.data.Pendiente
import radioescucha.ledemar.es.ui.components.BotonSecundario
import radioescucha.ledemar.es.ui.components.Calidad
import radioescucha.ledemar.es.ui.components.Campo
import radioescucha.ledemar.es.ui.components.Cargando
import radioescucha.ledemar.es.ui.components.DialogoConfirmar
import radioescucha.ledemar.es.ui.components.EstadoVacio
import radioescucha.ledemar.es.ui.components.Glifo
import radioescucha.ledemar.es.ui.components.Panel
import radioescucha.ledemar.es.ui.feature.contactos.BotonMiUbicacion
import radioescucha.ledemar.es.ui.feature.contactos.DialogoFecha
import radioescucha.ledemar.es.ui.feature.contactos.DialogoHora
import radioescucha.ledemar.es.ui.theme.escaner
import java.time.LocalDateTime

/** Historial de escuchas. Quien no es el dueño solo ve fecha y calidad. */
@Composable
fun EscuchasSeccion(vm: EscuchasViewModel, esDueno: Boolean, modifier: Modifier = Modifier) {
    val estado by vm.estado.collectAsStateWithLifecycle()
    val pendientes by vm.pendientes.collectAsStateWithLifecycle()
    var editando by remember { mutableStateOf<Escucha?>(null) }
    var creando by remember { mutableStateOf(false) }
    var borrando by remember { mutableStateOf<Escucha?>(null) }
    var descartando by remember { mutableStateOf<Pendiente?>(null) }

    LazyColumn(modifier, contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        if (esDueno) {
            item(key = "opciones") {
                Column {
                    OpcionUbicacion(vm)
                    BotonSecundario("Añadir otra fecha", { creando = true }, icono = Icons.Filled.MoreTime)
                }
            }
        }
        items(pendientes, key = { it.uuid }) { p ->
            Panel {
                Row(Modifier.padding(start = 14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f).padding(vertical = 10.dp)) {
                        Text(Formatos.fechaHoraLocal(p.escucha?.oidaEn), style = MaterialTheme.typography.titleSmall)
                        Text(
                            p.error ?: "Por enviar",
                            style = MaterialTheme.typography.bodySmall,
                            color = if (p.error != null) MaterialTheme.escaner.error else MaterialTheme.escaner.rotulo,
                        )
                    }
                    IconButton(onClick = { descartando = p }) { Icon(Icons.Filled.Delete, "Descartar") }
                }
            }
        }
        estado.actividad?.takeIf { it.total > 0 }?.let { a ->
            item(key = "actividad") { MapaActividad(a.celdas) }
        }
        when {
            estado.cargando -> item(key = "cargando") { Cargando(Modifier.height(160.dp)) }
            estado.error != null -> item(key = "error") {
                EstadoVacio(Icons.Filled.Hearing, "No disponible", estado.error!!, Modifier.height(280.dp), accion = "Reintentar", alPulsar = vm::cargar)
            }
            estado.escuchas.isEmpty() -> item(key = "vacio") {
                EstadoVacio(
                    Icons.Filled.Hearing,
                    "Sin escuchas",
                    if (esDueno) "Pulsa «Lo acabo de oír» cuando lo escuches." else "Aún no hay escuchas de este contacto.",
                    Modifier.height(280.dp),
                )
            }
            else -> {
                items(estado.escuchas, key = { it.id }) { e ->
                    TarjetaEscucha(e, esDueno, alEditar = { editando = e }, alBorrar = { borrando = e })
                }
                if (estado.hayMas) {
                    item(key = "mas") { BotonSecundario("Ver más antiguas", vm::cargarMas, habilitado = !estado.ocupado) }
                }
            }
        }
    }

    if (creando || editando != null) {
        DialogoEscucha(
            escucha = editando,
            ocupado = estado.ocupado,
            alGuardar = { peticion, alTerminar -> vm.guardar(editando?.id, peticion, alTerminar) },
            alCerrar = {
                creando = false
                editando = null
            },
        )
    }

    descartando?.let { p ->
        DialogoConfirmar(
            titulo = "Descartar escucha",
            texto = "La escucha del ${Formatos.fechaHoraLocal(p.escucha?.oidaEn)} no se enviará.",
            confirmar = "Descartar",
            alConfirmar = {
                vm.descartar(p.uuid)
                descartando = null
            },
            alCancelar = { descartando = null },
        )
    }

    borrando?.let { e ->
        DialogoConfirmar(
            titulo = "Eliminar escucha",
            texto = "¿Deseas eliminar la escucha del ${Formatos.fechaHoraLocal(e.oidaEn)}?",
            alConfirmar = {
                vm.borrar(e.id)
                borrando = null
            },
            alCancelar = { borrando = null },
        )
    }
}

/** Interruptor para guardar el GPS; al activarlo pide el permiso. */
@Composable
private fun OpcionUbicacion(vm: EscuchasViewModel) {
    val context = LocalContext.current
    val activa by vm.conUbicacion.collectAsStateWithLifecycle()
    val permiso = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { concedidos ->
        if (concedidos.values.any { it }) vm.guardarUbicacion(true)
    }

    Row(
        Modifier
            .fillMaxWidth()
            .toggleable(activa, role = Role.Switch) { nueva ->
                if (nueva && !tienePermisoUbicacion(context)) permiso.launch(permisosUbicacion) else vm.guardarUbicacion(nueva)
            }
            .padding(vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f)) {
            Text("Guardar mi ubicación", style = MaterialTheme.typography.titleSmall)
            Text("Al pulsar «Lo acabo de oír». Solo la ves tú.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.escaner.rotulo)
        }
        Switch(activa, onCheckedChange = null)
    }
}

@Composable
private fun TarjetaEscucha(e: Escucha, gestionable: Boolean, alEditar: () -> Unit, alBorrar: () -> Unit) {
    Panel {
        Row(Modifier.padding(start = 14.dp, top = 6.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f).padding(vertical = 6.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(Formatos.fechaHoraLocal(e.oidaEn), style = MaterialTheme.typography.titleSmall)
                    if (e.gps != null) Glifo("GPS", descripcion = "Con ubicación")
                    if (e.origen == "sdr") Glifo("SDR", descripcion = "Detectada por el receptor, sin confirmar")
                }
                e.calidad?.takeIf { it > 0 }?.let {
                    Text("Calidad $it de 5", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.escaner.rotulo)
                }
                e.notas?.let { Text(it, style = MaterialTheme.typography.bodyMedium) }
            }
            if (gestionable) {
                IconButton(onClick = alEditar) { Icon(Icons.Filled.Edit, "Editar la escucha") }
                IconButton(onClick = alBorrar) { Icon(Icons.Filled.Delete, "Eliminar la escucha") }
            }
        }
    }
}

/** Detalles de una escucha nueva (`escucha == null`) o ya registrada. */
@Composable
private fun DialogoEscucha(
    escucha: Escucha?,
    ocupado: Boolean,
    alGuardar: (EscuchaPeticion, (String?) -> Unit) -> Unit,
    alCerrar: () -> Unit,
) {
    val inicial = remember(escucha) { escucha?.let { Formatos.aHoraLocal(it.oidaEn) } ?: LocalDateTime.now() }
    val fechaInicial = remember(inicial) { inicial.toLocalDate().toString() }
    val horaInicial = remember(inicial) { "%02d:%02d".format(inicial.hour, inicial.minute) }
    var fecha by remember { mutableStateOf(fechaInicial) }
    var hora by remember { mutableStateOf(horaInicial) }
    var calidad by remember { mutableIntStateOf(escucha?.calidad ?: 0) }
    var notas by remember { mutableStateOf(escucha?.notas.orEmpty()) }
    var gps by remember { mutableStateOf(escucha?.gps.orEmpty()) }
    var error by remember { mutableStateOf<String?>(null) }
    var elegirFecha by remember { mutableStateOf(false) }
    var elegirHora by remember { mutableStateOf(false) }

    AlertDialog(
        onDismissRequest = alCerrar,
        title = { Text(if (escucha == null) "Añadir una escucha" else "Detalles de la escucha") },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Campo(Formatos.fechaDia(fecha), {}, "Fecha", icono = Icons.Filled.CalendarMonth, alPulsar = { elegirFecha = true })
                Campo(hora, {}, "Hora", icono = Icons.Filled.Schedule, alPulsar = { elegirHora = true })
                Column {
                    Text("Calidad de la señal", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.escaner.rotulo)
                    Calidad(calidad, { calidad = it })
                }
                Campo(notas, { notas = it.take(2000) }, "Notas", lineas = 3)
                Campo(gps, { gps = it }, "Dónde estabas (GPS)", ayuda = "38.0902, -3.6244")
                BotonMiUbicacion { gps = it }
                Text("Las notas y la ubicación solo las ves tú.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.escaner.rotulo)
                error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
            }
        },
        confirmButton = {
            TextButton(
                enabled = !ocupado,
                onClick = {
                    // Sin tocar la fecha se conserva la hora exacta, con segundos.
                    val cambiada = escucha == null || fecha != fechaInicial || hora != horaInicial
                    val peticion = EscuchaPeticion(
                        oidaEn = if (cambiada) Formatos.aUtc(fecha, hora) else null,
                        calidad = calidad,
                        // Los vacíos se envían para poder borrar el dato.
                        notas = notas.trim(),
                        gps = gps.trim(),
                    )
                    alGuardar(peticion) { fallo -> if (fallo == null) alCerrar() else error = fallo }
                },
            ) { Text("Guardar") }
        },
        dismissButton = { TextButton(onClick = alCerrar) { Text("Cancelar") } },
    )

    if (elegirFecha) DialogoFecha(fecha, { fecha = it }, { elegirFecha = false })
    if (elegirHora) DialogoHora(hora, { hora = it }, { elegirHora = false })
}
