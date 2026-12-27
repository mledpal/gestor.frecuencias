package radioescucha.ledemar.es.ui.feature.contactos

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.FormatListBulleted
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ArrowDownward
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Equalizer
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material.icons.filled.Map
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.SettingsInputAntenna
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.google.maps.android.compose.rememberCameraPositionState
import radioescucha.ledemar.es.core.network.Contacto
import radioescucha.ledemar.es.core.util.CampoOrden
import radioescucha.ledemar.es.core.util.ColoresTailwind
import radioescucha.ledemar.es.core.util.EstadoContacto
import radioescucha.ledemar.es.core.util.Formatos
import radioescucha.ledemar.es.core.util.Orden
import radioescucha.ledemar.es.core.util.tinteTipo
import radioescucha.ledemar.es.ui.appViewModel
import radioescucha.ledemar.es.ui.components.Avatar
import radioescucha.ledemar.es.ui.components.BarraSuperior
import radioescucha.ledemar.es.ui.components.BotonFlotante
import radioescucha.ledemar.es.ui.components.Cargando
import radioescucha.ledemar.es.ui.components.EstadoVacio
import radioescucha.ledemar.es.ui.components.Ficha
import radioescucha.ledemar.es.ui.components.Glifo
import radioescucha.ledemar.es.ui.components.GlifosContacto
import radioescucha.ledemar.es.ui.components.Marca
import radioescucha.ledemar.es.ui.components.Segmentos
import radioescucha.ledemar.es.ui.components.tecla
import radioescucha.ledemar.es.ui.feature.mapa.MapaContactos
import radioescucha.ledemar.es.ui.feature.mapa.posicionInicial
import radioescucha.ledemar.es.ui.feature.pendientes.AvisoConexion
import radioescucha.ledemar.es.ui.theme.escaner
import radioescucha.ledemar.es.ui.theme.estiloCifras

private enum class Vista(val texto: String, val icono: ImageVector) {
    LISTA("Lista", Icons.AutoMirrored.Filled.FormatListBulleted),
    MAPA("Mapa", Icons.Filled.Map),
    ESPECTRO("Espectro", Icons.Filled.Equalizer),
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ContactosPantalla(
    alAbrir: (Int) -> Unit,
    alNuevo: () -> Unit,
    alBuscar: () -> Unit,
) {
    val vm = appViewModel { ContactosViewModel(it.contactosRepositorio, it.sesion, it.json) }
    val estado by vm.estado.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    var verFiltros by rememberSaveable { mutableStateOf(false) }
    var vista by rememberSaveable { mutableStateOf(Vista.LISTA) }
    // Fuera de cada vista, para conservar su posición al cambiar entre ellas.
    val lista = rememberLazyListState()
    val camara = rememberCameraPositionState { position = posicionInicial }
    var encuadre by rememberSaveable { mutableStateOf<String?>(null) }

    LaunchedEffect(estado.error) {
        estado.error?.let {
            snackbar.showSnackbar(it)
            vm.descartarError()
        }
    }

    Scaffold(
        topBar = {
            BarraSuperior("Radioescucha", contenidoTitulo = { Marca() }) {
                IconButton(onClick = { verFiltros = true }) {
                    BadgedBox(badge = {
                        if (estado.filtros.numero > 0) {
                            Badge(containerColor = MaterialTheme.escaner.enlace, contentColor = MaterialTheme.escaner.accionTexto) { Text("${estado.filtros.numero}") }
                        }
                    }) { Icon(Icons.Filled.FilterList, contentDescription = "Filtros") }
                }
            }
        },
        floatingActionButton = { BotonFlotante(Icons.Filled.Add, "Añadir contacto", alNuevo) },
        snackbarHost = { SnackbarHost(snackbar) },
    ) { padding ->
        Column(
            Modifier
                .padding(padding)
                .fillMaxSize(),
        ) {
            AvisoConexion(Modifier.padding(start = 16.dp, end = 16.dp, top = 12.dp))
            if (estado.todos.isEmpty() && !estado.enBusqueda) {
                PullToRefreshBox(isRefreshing = false, onRefresh = vm::refrescar, modifier = Modifier.fillMaxSize()) {
                    if (estado.cargando) {
                        Cargando()
                    } else {
                        EstadoVacio(
                            icono = Icons.Filled.SettingsInputAntenna,
                            titulo = "Aquí verás tus escuchas",
                            texto = "Añade un contacto con su frecuencia y su ubicación para verlo en la lista, el mapa y el espectro.",
                            accion = "Añadir contacto",
                            alPulsar = alNuevo,
                            modifier = Modifier.verticalScroll(rememberScrollState()),
                            extra = { TextButton(onClick = alBuscar) { Text("Buscar contactos de la comunidad") } },
                        )
                    }
                }
                return@Column
            }

            Column(Modifier.padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Buscador(vm.texto, { vm.texto = it })
                Segmentos(Vista.entries.map { it to it.texto }, vista, { vista = it }, iconos = Vista.entries.map { it.icono })
            }

            val cabecera: @Composable () -> Unit = { Cabecera(estado, vm, conOrden = vista == Vista.LISTA) }
            when (vista) {
                Vista.LISTA -> PullToRefreshBox(
                    isRefreshing = estado.cargando,
                    onRefresh = vm::refrescar,
                    modifier = Modifier.fillMaxSize(),
                ) {
                    LazyColumn(state = lista, contentPadding = PaddingValues(bottom = 96.dp), modifier = Modifier.fillMaxSize()) {
                        item(key = "cabecera") { cabecera() }
                        if (estado.visibles.isEmpty()) {
                            item(key = "vacio") { SinResultados(estado, vm) }
                        }
                        items(estado.visibles, key = { it.id }) { c ->
                            FilaContacto(c, alPulsar = { alAbrir(c.id) }, modifier = Modifier.animateItem())
                        }
                    }
                }
                Vista.MAPA -> {
                    cabecera()
                    MapaContactos(estado.visibles, camara, encuadre, { encuadre = it }, alAbrir, Modifier.weight(1f))
                }
                Vista.ESPECTRO -> {
                    cabecera()
                    EspectroContactos(
                        todos = estado.todos,
                        contactos = estado.visibles,
                        rangoElegido = vm.rango,
                        alCambiarRango = { vm.rango = it },
                        alAbrir = alAbrir,
                        modifier = Modifier.weight(1f),
                    )
                }
            }
        }
    }

    if (verFiltros) HojaFiltros(estado, vm, alCerrar = { verFiltros = false })
}

/** Búsqueda instantánea sobre la lista cargada. */
@Composable
fun Buscador(texto: String, alCambiar: (String) -> Unit, ayuda: String = "Frecuencia, nombre o localidad") {
    val e = MaterialTheme.escaner
    val foco = LocalFocusManager.current
    BasicTextField(
        value = texto,
        onValueChange = alCambiar,
        singleLine = true,
        textStyle = MaterialTheme.typography.bodyLarge.copy(color = e.texto),
        cursorBrush = SolidColor(e.enlace),
        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
        keyboardActions = KeyboardActions(onSearch = { foco.clearFocus() }),
        modifier = Modifier
            .fillMaxWidth()
            .semantics { contentDescription = "Buscar en la lista" },
    ) { campo ->
        Row(
            Modifier
                .height(48.dp)
                .background(e.campo, MaterialTheme.shapes.medium)
                .border(1.dp, if (texto.isEmpty()) e.borde else e.enlace, MaterialTheme.shapes.medium)
                .padding(start = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(Icons.Filled.Search, contentDescription = null, tint = e.rotulo, modifier = Modifier.size(20.dp))
            Box(
                Modifier
                    .weight(1f)
                    .padding(horizontal = 10.dp),
            ) {
                if (texto.isEmpty()) Text(ayuda, style = MaterialTheme.typography.bodyLarge, color = e.rotulo, maxLines = 1)
                campo()
            }
            if (texto.isNotEmpty()) {
                IconButton(onClick = { alCambiar("") }) { Icon(Icons.Filled.Close, contentDescription = "Vaciar el buscador", tint = e.rotulo) }
            }
        }
    }
}

/** Totales, búsqueda avanzada activa y recuento. El orden solo afecta a la lista. */
@Composable
private fun Cabecera(estado: ListaContactosEstado, vm: ContactosViewModel, conOrden: Boolean) {
    val e = MaterialTheme.escaner
    Column(Modifier.padding(horizontal = 16.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Cifra("Todos", estado.todos.size, !estado.hayFiltro, vm::verTodos, Modifier.weight(1f))
            listOf(EstadoContacto.FAVORITO, EstadoContacto.PRIVADO, EstadoContacto.SIN_COMPROBAR).forEach { clave ->
                Cifra(clave.etiqueta, estado.todos.count(clave.cumple), clave in estado.filtros.estados, { vm.alternarEstado(clave) }, Modifier.weight(1f))
            }
        }
        if (estado.enBusqueda) {
            Row(
                Modifier
                    .padding(top = 10.dp)
                    .fillMaxWidth()
                    .border(1.dp, e.enlace, MaterialTheme.shapes.small)
                    .padding(start = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Resultado de la búsqueda", style = MaterialTheme.typography.labelLarge, color = e.enlace, modifier = Modifier.weight(1f))
                TextButton(onClick = vm::limpiarBusqueda) { Text("Volver a los míos") }
            }
        }
        Row(Modifier.height(48.dp), verticalAlignment = Alignment.CenterVertically) {
            val total = estado.todos.size
            Text(
                if (estado.visibles.size == total) "$total ${if (total == 1) "contacto" else "contactos"}" else "${estado.visibles.size} de $total",
                style = MaterialTheme.typography.bodyMedium,
                color = e.rotulo,
            )
            if (estado.hayFiltro) TextButton(onClick = vm::verTodos) { Text("Ver todos") }
            Spacer(Modifier.weight(1f))
            if (conOrden) SelectorOrden(
                CampoOrden.entries.map { it to it.etiqueta },
                estado.orden.campo,
                estado.orden.descendente,
            ) { campo, descendente -> vm.ordenar(Orden(campo, descendente)) }
        }
    }
}

@Composable
fun Cifra(etiqueta: String, valor: Int, activa: Boolean, alPulsar: () -> Unit, modifier: Modifier = Modifier) {
    val e = MaterialTheme.escaner
    Column(
        modifier
            .tecla(activa)
            .toggleable(value = activa, role = Role.Checkbox) { alPulsar() }
            .padding(horizontal = 4.dp, vertical = 8.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text("$valor", style = estiloCifras(22), color = if (activa) e.enlace else e.texto)
        Text(etiqueta, style = MaterialTheme.typography.labelSmall, color = if (activa) e.enlace else e.rotulo, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
fun <T> SelectorOrden(campos: List<Pair<T, String>>, elegido: T, descendente: Boolean, alOrdenar: (T, Boolean) -> Unit) {
    val e = MaterialTheme.escaner
    var abierto by remember { mutableStateOf(false) }
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box {
            TextButton(onClick = { abierto = true }) { Text("Por ${campos.first { it.first == elegido }.second.lowercase()}") }
            DropdownMenu(abierto, onDismissRequest = { abierto = false }, containerColor = e.panel, shape = MaterialTheme.shapes.medium) {
                campos.forEach { (campo, etiqueta) ->
                    DropdownMenuItem(
                        text = { Text(etiqueta, color = if (campo == elegido) e.enlace else e.texto) },
                        onClick = { alOrdenar(campo, descendente); abierto = false },
                    )
                }
            }
        }
        IconButton(onClick = { alOrdenar(elegido, !descendente) }) {
            Icon(
                if (descendente) Icons.Filled.ArrowDownward else Icons.Filled.ArrowUpward,
                contentDescription = if (descendente) "Orden descendente; cambiar a ascendente" else "Orden ascendente; cambiar a descendente",
                tint = e.rotulo,
                modifier = Modifier.size(20.dp),
            )
        }
    }
}

@Composable
private fun SinResultados(estado: ListaContactosEstado, vm: ContactosViewModel) {
    val porFiltro = estado.hayFiltro && estado.todos.isNotEmpty()
    EstadoVacio(
        icono = if (porFiltro) Icons.Filled.FilterList else Icons.Filled.Search,
        titulo = "Sin resultados",
        texto = if (porFiltro) "Ningún contacto coincide con el buscador y los filtros." else "La búsqueda no ha encontrado contactos.",
        accion = if (porFiltro) "Ver todos" else "Volver a mis contactos",
        alPulsar = if (porFiltro) vm::verTodos else vm::limpiarBusqueda,
        modifier = Modifier.height(340.dp),
    )
}

/** Fila de la lista: franja con el color del tipo, frecuencia e indicadores. */
@Composable
fun FilaContacto(contacto: Contacto, alPulsar: (() -> Unit)?, modifier: Modifier = Modifier) {
    val e = MaterialTheme.escaner
    Column(
        modifier
            .fillMaxWidth()
            .background(e.panel)
            .then(if (alPulsar != null) Modifier.clickable(onClick = alPulsar) else Modifier),
    ) {
        Row(Modifier.height(IntrinsicSize.Min)) {
            Box(
                Modifier
                    .width(5.dp)
                    .fillMaxHeight()
                    .background(ColoresTailwind.aColor(contacto.tipo?.color).tinteTipo()),
            )
            Column(
                Modifier
                    .weight(1f)
                    .padding(horizontal = 14.dp, vertical = 11.dp),
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(contacto.frecuencia ?: "---", style = estiloCifras(24), color = e.texto)
                    Spacer(Modifier.weight(1f))
                    GlifosContacto(contacto)
                    contacto.modo?.let { Glifo(it.nombre) }
                }
                Text(
                    listOfNotNull(contacto.nombre, contacto.localizacion?.localidad?.takeIf { it.isNotBlank() }).joinToString(" · "),
                    style = MaterialTheme.typography.bodyLarge,
                    color = e.texto,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        listOfNotNull(contacto.tipo?.nombre, contacto.ultimaEscucha?.let { "Oído el ${Formatos.fechaHoraLocal(it)}" }).joinToString(" · "),
                        style = MaterialTheme.typography.bodySmall,
                        color = e.rotulo,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f),
                    )
                    contacto.usuario?.let { dueno ->
                        Spacer(Modifier.width(8.dp))
                        Avatar(dueno.photo, tamano = 18.dp)
                        Spacer(Modifier.width(6.dp))
                        Text(dueno.username, style = MaterialTheme.typography.bodySmall, color = e.rotulo, maxLines = 1)
                    }
                }
            }
        }
        HorizontalDivider(color = e.borde)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun HojaFiltros(estado: ListaContactosEstado, vm: ContactosViewModel, alCerrar: () -> Unit) {
    val e = MaterialTheme.escaner
    ModalBottomSheet(
        onDismissRequest = alCerrar,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = e.panel,
    ) {
        Column(
            Modifier
                .verticalScroll(rememberScrollState())
                .padding(start = 20.dp, end = 20.dp, bottom = 32.dp),
        ) {
            Row(Modifier.height(48.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("Filtros", style = MaterialTheme.typography.titleLarge, modifier = Modifier.weight(1f))
                if (estado.hayFiltro) TextButton(onClick = vm::verTodos) { Text("Ver todos") }
            }
            Text(
                "${estado.visibles.size} de ${estado.todos.size} contactos",
                style = MaterialTheme.typography.bodyMedium,
                color = e.rotulo,
            )
            Spacer(Modifier.height(12.dp))
            EstadoContacto.entries.groupBy { it.grupo }.values.forEach { grupo ->
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    grupo.forEach { Ficha(it.etiqueta, it in estado.filtros.estados, { vm.alternarEstado(it) }) }
                }
            }
            if (estado.tipos.isNotEmpty()) {
                HorizontalDivider(Modifier.padding(vertical = 14.dp), color = e.borde)
                Text("Tipo de contacto", style = MaterialTheme.typography.titleSmall)
                Spacer(Modifier.height(4.dp))
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    estado.tipos.forEach { tipo ->
                        Ficha(
                            tipo.nombre,
                            tipo.id in estado.filtros.tipos,
                            { vm.alternarTipo(tipo.id) },
                            punto = ColoresTailwind.aColor(tipo.color).tinteTipo(),
                        )
                    }
                }
            }
        }
    }
}
