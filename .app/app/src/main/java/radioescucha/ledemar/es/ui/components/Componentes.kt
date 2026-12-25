package radioescucha.ledemar.es.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.expandVertically
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.PressInteraction
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.outlined.StarOutline
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuAnchorType
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TextFieldColors
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil3.compose.AsyncImage
import radioescucha.ledemar.es.R
import radioescucha.ledemar.es.core.network.Contacto
import radioescucha.ledemar.es.core.network.OpcionCatalogo
import radioescucha.ledemar.es.ui.theme.FuenteMarca
import radioescucha.ledemar.es.ui.theme.escaner
import radioescucha.ledemar.es.ui.theme.estiloCifras

/** Fondo y borde de la pantalla LCD (clase `.lcd` de la web). */
@Composable
fun Modifier.lcd(forma: Shape = MaterialTheme.shapes.small): Modifier {
    val e = MaterialTheme.escaner
    return clip(forma).background(e.lcdFondo).border(1.dp, e.borde, forma)
}

/** Tecla física en relieve (clase `.tecla`). Encendida, toma el color de acento. */
@Composable
fun Modifier.tecla(activa: Boolean = false, forma: Shape = MaterialTheme.shapes.small): Modifier {
    val e = MaterialTheme.escaner
    return clip(forma)
        .background(Brush.verticalGradient(listOf(e.teclaAlta, e.teclaBaja)))
        .border(1.dp, if (activa) e.enlace else e.borde, forma)
}

/** Superficie plana con borde que agrupa contenido (tarjetas de toda la app). */
@Composable
fun Panel(
    modifier: Modifier = Modifier,
    alPulsar: (() -> Unit)? = null,
    contenido: @Composable () -> Unit,
) {
    val e = MaterialTheme.escaner
    val borde = BorderStroke(1.dp, e.borde)
    val forma = MaterialTheme.shapes.medium
    if (alPulsar != null) {
        Surface(onClick = alPulsar, modifier = modifier.fillMaxWidth(), shape = forma, color = e.panel, border = borde, content = contenido)
    } else {
        Surface(modifier = modifier.fillMaxWidth(), shape = forma, color = e.panel, border = borde, content = contenido)
    }
}

/** Barra superior de todas las pantallas. Sin `alVolver` no muestra la flecha. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BarraSuperior(
    titulo: String,
    alVolver: (() -> Unit)? = null,
    contenidoTitulo: @Composable (() -> Unit)? = null,
    acciones: @Composable RowScope.() -> Unit = {},
) {
    val e = MaterialTheme.escaner
    Column {
        TopAppBar(
            title = { contenidoTitulo?.invoke() ?: Text(titulo, style = MaterialTheme.typography.titleLarge, maxLines = 1, overflow = TextOverflow.Ellipsis) },
            navigationIcon = {
                alVolver?.let { IconButton(onClick = it) { Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Volver") } }
            },
            actions = acciones,
            colors = TopAppBarDefaults.topAppBarColors(
                containerColor = e.chasisAlto,
                scrolledContainerColor = e.chasisAlto,
                actionIconContentColor = e.rotulo,
                navigationIconContentColor = e.rotulo,
            ),
        )
        HorizontalDivider(color = e.borde)
    }
}

/** Zona fija inferior con el botón principal o el campo de escritura. */
@Composable
fun BarraInferior(contenido: @Composable () -> Unit) {
    val e = MaterialTheme.escaner
    Column(Modifier.background(e.chasisAlto)) {
        HorizontalDivider(color = e.borde)
        Box(
            Modifier
                .navigationBarsPadding()
                .imePadding()
                .padding(horizontal = 16.dp, vertical = 12.dp),
        ) { contenido() }
    }
}

/** Display con la frecuencia, como la cabecera de la web. */
@Composable
fun PantallaLcd(
    frecuencia: String?,
    modifier: Modifier = Modifier,
    etiqueta: String? = null,
    subtitulo: String? = null,
    glifos: @Composable (RowScope.() -> Unit)? = null,
) {
    val e = MaterialTheme.escaner
    Column(
        modifier
            .lcd()
            .padding(horizontal = 16.dp, vertical = 12.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(frecuencia ?: "---.---", style = estiloCifras(40), color = e.lcdOn, maxLines = 1, modifier = Modifier.alignByBaseline())
            Text("MHz", style = estiloCifras(16, FontWeight.Medium), color = e.lcdOn, modifier = Modifier.padding(start = 8.dp).alignByBaseline())
            Spacer(Modifier.weight(1f))
            etiqueta?.let { Glifo(it, enLcd = true) }
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(
                subtitulo.orEmpty(),
                style = MaterialTheme.typography.bodyMedium,
                color = e.lcdOn,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f),
            )
            glifos?.let { Row(horizontalArrangement = Arrangement.spacedBy(4.dp), content = it) }
        }
    }
}

/** Indicador de la pantalla: FAV, GPS, PRI... (clase `.glifo`). */
@Composable
fun Glifo(texto: String, enLcd: Boolean = false, encendido: Boolean = true, descripcion: String? = null) {
    val e = MaterialTheme.escaner
    val color = when {
        enLcd -> if (encendido) e.lcdOn else e.lcdOff
        else -> if (encendido) e.texto else e.rotulo
    }
    Text(
        texto,
        style = estiloCifras(11),
        color = color,
        maxLines = 1,
        modifier = Modifier
            .border(1.dp, color.copy(alpha = 0.7f), RoundedCornerShape(2.dp))
            .padding(horizontal = 5.dp, vertical = 1.dp)
            .then(if (descripcion != null) Modifier.semantics { contentDescription = descripcion } else Modifier),
    )
}

/** Indicadores de un contacto, en el mismo orden que la web. */
@Composable
fun GlifosContacto(c: Contacto, enLcd: Boolean = false) {
    if (c.repetidor != null) Glifo("DUP", enLcd, descripcion = "Con repetidor")
    if (!c.localizacion?.gps.isNullOrBlank()) Glifo("GPS", enLcd, descripcion = "Con ubicación")
    if (c.privado) Glifo("PRI", enLcd, descripcion = "Privado")
    if (c.comprobado) Glifo("OK", enLcd, descripcion = "Comprobado")
    if (c.favorito) Glifo("FAV", enLcd, descripcion = "Favorito")
}

/** Botón de selección: filtros, bandas y opciones sueltas. */
@Composable
fun Ficha(
    texto: String,
    activa: Boolean,
    alPulsar: () -> Unit,
    modifier: Modifier = Modifier,
    icono: ImageVector? = null,
    punto: Color? = null,
    habilitada: Boolean = true,
) {
    val e = MaterialTheme.escaner
    val color = if (activa) e.enlace else e.texto
    Row(
        modifier
            .minimumInteractiveComponentSize()
            .heightIn(min = 38.dp)
            .then(if (activa) Modifier.tecla(activa = true) else Modifier.clip(MaterialTheme.shapes.small).border(1.dp, e.borde, MaterialTheme.shapes.small))
            .toggleable(value = activa, enabled = habilitada, role = Role.Checkbox) { alPulsar() }
            .padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        punto?.let { Box(Modifier.size(9.dp).clip(CircleShape).background(it)) }
        icono?.let { Icon(it, contentDescription = null, tint = color, modifier = Modifier.size(16.dp)) }
        Text(texto, style = MaterialTheme.typography.labelLarge, color = color, maxLines = 1)
    }
}

/** Selector de una opción entre pocas, como una fila de teclas. */
@Composable
fun <T> Segmentos(
    opciones: List<Pair<T, String>>,
    elegida: T?,
    alElegir: (T) -> Unit,
    modifier: Modifier = Modifier,
    iconos: List<ImageVector>? = null,
    habilitado: Boolean = true,
) {
    val e = MaterialTheme.escaner
    Row(
        modifier
            .fillMaxWidth()
            .height(48.dp)
            .clip(MaterialTheme.shapes.medium)
            .background(e.campo)
            .border(1.dp, e.borde, MaterialTheme.shapes.medium)
            .padding(4.dp)
            .selectableGroup(),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        opciones.forEachIndexed { i, (valor, texto) ->
            val activa = valor == elegida
            val color = if (activa) e.enlace else e.rotulo
            Row(
                Modifier
                    .weight(1f)
                    .fillMaxHeight()
                    .then(if (activa) Modifier.tecla(activa = true) else Modifier.clip(MaterialTheme.shapes.small))
                    .selectable(selected = activa, enabled = habilitado, role = Role.RadioButton) { alElegir(valor) },
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center,
            ) {
                iconos?.getOrNull(i)?.let {
                    Icon(it, contentDescription = null, tint = color, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                }
                Text(texto, style = MaterialTheme.typography.labelLarge, color = color, maxLines = 1)
            }
        }
    }
}

/** Avatar circular; con borde de acento si el usuario es administrador. */
@Composable
fun Avatar(url: String?, tamano: Dp = 44.dp, admin: Boolean = false, modifier: Modifier = Modifier) {
    val e = MaterialTheme.escaner
    AsyncImage(
        model = url,
        contentDescription = null,
        placeholder = painterResource(R.drawable.default_user),
        error = painterResource(R.drawable.default_user),
        fallback = painterResource(R.drawable.default_user),
        contentScale = ContentScale.Crop,
        modifier = modifier
            .size(tamano)
            .clip(CircleShape)
            .border(if (admin) BorderStroke(2.dp, e.ledMsg) else BorderStroke(1.dp, e.borde), CircleShape),
    )
}

/** Logo y nombre de la app en una línea. */
@Composable
fun Marca(modifier: Modifier = Modifier) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        Image(painterResource(R.drawable.logo), contentDescription = null, modifier = Modifier.size(36.dp))
        Spacer(Modifier.width(10.dp))
        Text("RADIOESCUCHA", fontFamily = FuenteMarca, fontSize = 13.sp, letterSpacing = 0.5.sp, color = MaterialTheme.escaner.texto, maxLines = 1)
    }
}

/** Colores de los campos. Deshabilitados se leen igual: son datos ajenos. */
@Composable
fun coloresCampo(): TextFieldColors {
    val e = MaterialTheme.escaner
    return OutlinedTextFieldDefaults.colors(
        focusedContainerColor = e.campo,
        unfocusedContainerColor = e.campo,
        errorContainerColor = e.campo,
        disabledContainerColor = Color.Transparent,
        disabledTextColor = e.texto,
        disabledBorderColor = e.borde,
        disabledLabelColor = e.rotulo,
        disabledLeadingIconColor = e.rotulo,
        disabledTrailingIconColor = e.rotulo,
        disabledSuffixColor = e.rotulo,
        disabledPlaceholderColor = e.rotulo,
    )
}

/** Rótulo encima del campo, como en los formularios de la web. */
@Composable
private fun ConRotulo(etiqueta: String, modifier: Modifier, campo: @Composable () -> Unit) {
    Column(modifier.fillMaxWidth()) {
        Text(
            etiqueta,
            style = MaterialTheme.typography.labelLarge,
            color = MaterialTheme.escaner.rotulo,
            // El propio campo ya lleva el nombre para los lectores de pantalla.
            modifier = Modifier.padding(bottom = 4.dp).clearAndSetSemantics { },
        )
        campo()
    }
}

/** Campo de texto con mensaje de error de validación. */
@Composable
fun Campo(
    valor: String,
    alCambiar: (String) -> Unit,
    etiqueta: String,
    modifier: Modifier = Modifier,
    error: String? = null,
    icono: ImageVector? = null,
    teclado: KeyboardType = KeyboardType.Text,
    password: Boolean = false,
    lineas: Int = 1,
    habilitado: Boolean = true,
    sufijo: @Composable (() -> Unit)? = null,
    accion: @Composable (() -> Unit)? = null,
    ayuda: String? = null,
    alPulsar: (() -> Unit)? = null,
) {
    // Con `alPulsar` no se escribe: todo el campo abre un selector.
    val pulsaciones = remember { MutableInteractionSource() }
    LaunchedEffect(pulsaciones, alPulsar) {
        if (alPulsar != null) pulsaciones.interactions.collect { if (it is PressInteraction.Release) alPulsar() }
    }
    ConRotulo(etiqueta, modifier) {
        OutlinedTextField(
            interactionSource = pulsaciones,
            readOnly = alPulsar != null,
            colors = coloresCampo(),
            placeholder = ayuda?.let { { Text(it) } },
            value = valor,
            onValueChange = alCambiar,
            modifier = Modifier
                .fillMaxWidth()
                .semantics { contentDescription = etiqueta },
            isError = error != null,
            supportingText = error?.let { { Text(it) } },
            leadingIcon = icono?.let { { Icon(it, contentDescription = null) } },
            trailingIcon = accion,
            suffix = sufijo,
            singleLine = lineas == 1,
            minLines = lineas,
            enabled = habilitado,
            keyboardOptions = KeyboardOptions(keyboardType = teclado),
            visualTransformation = if (password) PasswordVisualTransformation() else VisualTransformation.None,
            shape = MaterialTheme.shapes.small,
        )
    }
}

/** Desplegable de un catálogo `[{id, nombre}]` (la opción -1 es "Desconocido"). */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SelectorCatalogo(
    etiqueta: String,
    opciones: List<OpcionCatalogo>,
    seleccionado: Int?,
    alSeleccionar: (Int) -> Unit,
    modifier: Modifier = Modifier,
    error: String? = null,
    habilitado: Boolean = true,
) {
    var abierto by remember { mutableStateOf(false) }
    val actual = opciones.firstOrNull { it.id == seleccionado }?.nombre.orEmpty()

    ConRotulo(etiqueta, modifier) {
        ExposedDropdownMenuBox(
            expanded = abierto && habilitado,
            onExpandedChange = { if (habilitado) abierto = it },
            modifier = Modifier.fillMaxWidth(),
        ) {
            OutlinedTextField(
                value = actual,
                onValueChange = {},
                readOnly = true,
                enabled = habilitado,
                singleLine = true,
                colors = coloresCampo(),
                isError = error != null,
                supportingText = error?.let { { Text(it) } },
                trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = abierto) },
                shape = MaterialTheme.shapes.small,
                modifier = Modifier
                    .menuAnchor(ExposedDropdownMenuAnchorType.PrimaryNotEditable, habilitado)
                    .fillMaxWidth()
                    .semantics { contentDescription = etiqueta },
            )
            ExposedDropdownMenu(
                expanded = abierto,
                onDismissRequest = { abierto = false },
                shape = MaterialTheme.shapes.medium,
                containerColor = MaterialTheme.escaner.panel,
                border = BorderStroke(1.dp, MaterialTheme.escaner.borde),
            ) {
                opciones.forEach { opcion ->
                    DropdownMenuItem(
                        text = { Text(opcion.nombre) },
                        onClick = {
                            alSeleccionar(opcion.id)
                            abierto = false
                        },
                        contentPadding = ExposedDropdownMenuDefaults.ItemContentPadding,
                    )
                }
            }
        }
    }
}

/** Sección con cabecera que se pliega/despliega (Localización, Repetidor...). */
@Composable
fun SeccionPlegable(
    titulo: String,
    icono: ImageVector,
    inicialmenteAbierta: Boolean = false,
    resumen: String? = null,
    contenido: @Composable () -> Unit,
) {
    var abierta by rememberSaveable { mutableStateOf(inicialmenteAbierta) }
    val giro by animateFloatAsState(if (abierta) 180f else 0f, label = "giro")

    Panel {
        Column {
            Row(
                Modifier
                    .fillMaxWidth()
                    .clickable { abierta = !abierta }
                    .padding(horizontal = 16.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(icono, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(titulo, style = MaterialTheme.typography.titleMedium)
                    if (!abierta && !resumen.isNullOrBlank()) {
                        Text(resumen, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
                Icon(Icons.Filled.ExpandMore, contentDescription = null, modifier = Modifier.rotate(giro))
            }
            AnimatedVisibility(abierta, enter = expandVertically(), exit = shrinkVertically()) {
                Column(
                    Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) { contenido() }
            }
        }
    }
}

/** Valoración 0–5 (campo `calidad`). */
@Composable
fun Calidad(valor: Int, alCambiar: ((Int) -> Unit)?, modifier: Modifier = Modifier) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        (1..5).forEach { n ->
            val activa = n <= valor
            IconButton(
                onClick = { alCambiar?.invoke(if (valor == n) 0 else n) },
                enabled = alCambiar != null,
                modifier = Modifier.size(44.dp),
            ) {
                Icon(
                    if (activa) Icons.Filled.Star else Icons.Outlined.StarOutline,
                    contentDescription = "Calidad $n",
                    tint = if (activa) MaterialTheme.escaner.ledMsg else MaterialTheme.escaner.rotulo,
                )
            }
        }
    }
}

@Composable
fun DialogoConfirmar(
    titulo: String,
    texto: String,
    confirmar: String = "Eliminar",
    peligroso: Boolean = true,
    alConfirmar: () -> Unit,
    alCancelar: () -> Unit,
) {
    AlertDialog(
        onDismissRequest = alCancelar,
        title = { Text(titulo) },
        text = { Text(texto) },
        confirmButton = {
            Button(
                onClick = alConfirmar,
                shape = MaterialTheme.shapes.small,
                colors = if (peligroso) ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error, contentColor = MaterialTheme.colorScheme.onError) else ButtonDefaults.buttonColors(),
            ) { Text(confirmar) }
        },
        dismissButton = { TextButton(onClick = alCancelar) { Text("Cancelar") } },
    )
}

@Composable
fun EstadoVacio(
    icono: ImageVector,
    titulo: String,
    texto: String,
    modifier: Modifier = Modifier,
    accion: String? = null,
    alPulsar: (() -> Unit)? = null,
    extra: @Composable (() -> Unit)? = null,
) {
    Column(
        modifier
            .fillMaxSize()
            .padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Box(Modifier.size(72.dp).tecla(forma = MaterialTheme.shapes.large), contentAlignment = Alignment.Center) {
            Icon(icono, contentDescription = null, tint = MaterialTheme.escaner.rotulo, modifier = Modifier.size(32.dp))
        }
        Spacer(Modifier.height(20.dp))
        Text(titulo, style = MaterialTheme.typography.titleLarge, textAlign = TextAlign.Center)
        Spacer(Modifier.height(8.dp))
        Text(texto, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center)
        if (accion != null && alPulsar != null) {
            Spacer(Modifier.height(20.dp))
            BotonPrincipal(accion, cargando = false, alPulsar = alPulsar, modifier = Modifier.widthIn(max = 280.dp))
        }
        extra?.let {
            Spacer(Modifier.height(12.dp))
            it()
        }
    }
}

@Composable
fun Cargando(modifier: Modifier = Modifier) {
    Box(modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator() }
}

/** Botón principal de cada pantalla (clase `.accion` de la web). */
@Composable
fun BotonPrincipal(texto: String, cargando: Boolean, alPulsar: () -> Unit, modifier: Modifier = Modifier, icono: ImageVector? = null) {
    val e = MaterialTheme.escaner
    val forma = MaterialTheme.shapes.small
    Row(
        modifier
            .fillMaxWidth()
            .height(50.dp)
            .alpha(if (cargando) 0.7f else 1f)
            .clip(forma)
            .background(Brush.verticalGradient(listOf(e.accionAlta, e.accionBaja)))
            .border(1.dp, e.accionBorde, forma)
            .clickable(enabled = !cargando, role = Role.Button, onClick = alPulsar),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center,
    ) {
        if (cargando) {
            CircularProgressIndicator(Modifier.size(22.dp), strokeWidth = 2.dp, color = e.accionTexto)
        } else {
            icono?.let {
                Icon(it, contentDescription = null, tint = e.accionTexto, modifier = Modifier.size(20.dp))
                Spacer(Modifier.width(8.dp))
            }
            Text(texto, style = MaterialTheme.typography.titleMedium, color = e.accionTexto)
        }
    }
}

/** Botón secundario ancho, con aspecto de tecla. */
@Composable
fun BotonSecundario(
    texto: String,
    alPulsar: () -> Unit,
    modifier: Modifier = Modifier,
    icono: ImageVector? = null,
    habilitado: Boolean = true,
    color: Color = MaterialTheme.escaner.texto,
) {
    Row(
        modifier
            .fillMaxWidth()
            .height(48.dp)
            .alpha(if (habilitado) 1f else 0.6f)
            .tecla()
            .clickable(enabled = habilitado, role = Role.Button, onClick = alPulsar),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center,
    ) {
        icono?.let {
            Icon(it, contentDescription = null, tint = color, modifier = Modifier.size(20.dp))
            Spacer(Modifier.width(8.dp))
        }
        Text(texto, style = MaterialTheme.typography.labelLarge, color = color)
    }
}

/** Botón flotante con el color de la acción principal. */
@Composable
fun BotonFlotante(icono: ImageVector, descripcion: String, alPulsar: () -> Unit) {
    val e = MaterialTheme.escaner
    FloatingActionButton(
        onClick = alPulsar,
        shape = MaterialTheme.shapes.large,
        containerColor = e.accionAlta,
        contentColor = e.accionTexto,
    ) { Icon(icono, contentDescription = descripcion) }
}

/** Etiqueta pequeña con el color de acento (rol del usuario...). */
@Composable
fun Etiqueta(texto: String, modifier: Modifier = Modifier) {
    val color = MaterialTheme.escaner.ledMsg
    Text(
        texto,
        color = color,
        style = MaterialTheme.typography.labelSmall,
        maxLines = 1,
        modifier = modifier
            .border(1.dp, color, RoundedCornerShape(3.dp))
            .padding(horizontal = 6.dp, vertical = 2.dp),
    )
}
