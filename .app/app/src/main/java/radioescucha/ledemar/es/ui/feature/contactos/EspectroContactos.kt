package radioescucha.ledemar.es.ui.feature.contactos

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ZoomIn
import androidx.compose.material.icons.filled.ZoomOut
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import radioescucha.ledemar.es.core.network.Contacto
import radioescucha.ledemar.es.core.util.BandaEspectro
import radioescucha.ledemar.es.core.util.ColoresTailwind
import radioescucha.ledemar.es.core.util.Espectro
import radioescucha.ledemar.es.core.util.Rango
import radioescucha.ledemar.es.core.util.Senal
import radioescucha.ledemar.es.core.util.sobreLcd
import radioescucha.ledemar.es.ui.components.Ficha
import radioescucha.ledemar.es.ui.components.lcd
import radioescucha.ledemar.es.ui.theme.escaner
import radioescucha.ledemar.es.ui.theme.estiloCifras
import kotlin.math.abs
import kotlin.math.log2
import kotlin.math.max
import kotlin.math.min

/**
 * Contactos situados en su frecuencia (Espectro.jsx). Se amplía con dos dedos
 * o con los botones y se desplaza arrastrando. Debajo, los contactos del tramo
 * a la vista o los de la señal elegida.
 */
@Composable
fun EspectroContactos(
    todos: List<Contacto>,
    contactos: List<Contacto>,
    rangoElegido: Rango?,
    alCambiarRango: (Rango?) -> Unit,
    alAbrir: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val e = MaterialTheme.escaner
    // El eje depende de todos los contactos, no de los filtrados: así las
    // señales no cambian de sitio al filtrar.
    val limites = remember(todos) { Espectro.rangoDe(todos) }
    if (limites == null) {
        Text("No hay frecuencias que mostrar.", color = e.rotulo, modifier = modifier.padding(16.dp))
        return
    }
    val bandas = remember(todos) { Espectro.bandasConContactos(todos) }
    val rango = rangoElegido?.let { Espectro.encajar(it, limites) } ?: limites
    val separacion = with(LocalDensity.current) { 9.dp.toPx() }
    var ancho by remember { mutableFloatStateOf(1000f) }
    val senales = remember(contactos, rango, ancho) { Espectro.agrupar(contactos, rango, ancho, separacion) }
    var pulsada by remember { mutableStateOf<Set<Int>>(emptySet()) }
    // Al filtrar o ampliar, la señal elegida puede dejar de existir.
    val elegida = senales.firstOrNull { s -> pulsada.isNotEmpty() && s.contactos.any { it.id in pulsada } }

    fun mover(nuevo: Rango?) {
        pulsada = emptySet()
        alCambiarRango(nuevo)
    }

    Column(modifier) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Row(
                Modifier
                    .weight(1f)
                    .horizontalScroll(rememberScrollState())
                    .padding(start = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Ficha("Todo", rangoElegido == null, { mover(null) })
                bandas.forEach { banda -> Ficha(banda.nombre, rangoElegido == banda.rango, { mover(banda.rango) }) }
            }
            IconButton(onClick = { mover(Espectro.zoom(rango, 1.6, 0.5, limites)) }) { Icon(Icons.Filled.ZoomOut, "Alejar el espectro", tint = e.rotulo) }
            IconButton(onClick = { mover(Espectro.zoom(rango, 0.625, 0.5, limites)) }) { Icon(Icons.Filled.ZoomIn, "Ampliar el espectro", tint = e.rotulo) }
        }

        Column(
            Modifier
                .padding(horizontal = 16.dp, vertical = 6.dp)
                .lcd()
                .padding(horizontal = 12.dp, vertical = 8.dp),
        ) {
            val enTramo = senales.sumOf { it.contactos.size }
            Text(
                elegida?.let(::describir) ?: "$enTramo ${if (enTramo == 1) "contacto" else "contactos"} en este tramo",
                style = estiloCifras(15, FontWeight.Medium),
                color = e.lcdOn,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Grafica(
                rango = rango,
                senales = senales,
                elegida = elegida,
                alMedir = { ancho = it },
                alTransformar = { centro, desplazamiento, zoom ->
                    val ampliado = Espectro.zoom(rango, 1.0 / zoom, centro, limites)
                    val mhz = desplazamiento * ampliado.ancho
                    mover(Espectro.encajar(Rango(ampliado.desde - mhz, ampliado.hasta - mhz), limites))
                },
                alElegir = { s -> pulsada = s?.contactos?.map { it.id }?.toSet().orEmpty() },
            )
        }

        val enLista = elegida?.contactos ?: remember(senales) { senales.flatMap { it.contactos } }
        HorizontalDivider(Modifier.padding(top = 6.dp), color = e.borde)
        LazyColumn(contentPadding = PaddingValues(bottom = 96.dp), modifier = Modifier.weight(1f)) {
            items(enLista, key = { it.id }) { c -> FilaContacto(c, alPulsar = { alAbrir(c.id) }) }
        }
    }
}

private fun describir(s: Senal): String {
    val primero = s.contactos.first()
    return when {
        s.contactos.size == 1 -> listOfNotNull("${primero.frecuencia} MHz", primero.nombre).joinToString(" · ")
        s.desde == s.hasta -> "${primero.frecuencia} MHz · ${s.contactos.size} contactos"
        else -> "${primero.frecuencia} – ${s.contactos.last().frecuencia} MHz · ${s.contactos.size} contactos"
    }
}

@Composable
private fun Grafica(
    rango: Rango,
    senales: List<Senal>,
    elegida: Senal?,
    alMedir: (Float) -> Unit,
    alTransformar: (centro: Double, desplazamiento: Double, zoom: Float) -> Unit,
    alElegir: (Senal?) -> Unit,
) {
    val e = MaterialTheme.escaner
    val medidor = rememberTextMeasurer()
    val estiloEje = estiloCifras(12, FontWeight.Medium).copy(color = e.lcdOn)
    val transformar by rememberUpdatedState(alTransformar)
    val elegir by rememberUpdatedState(alElegir)
    val actuales by rememberUpdatedState(senales)

    Box(
        Modifier
            .fillMaxWidth()
            .height(150.dp)
            .onSizeChanged { if (it.width > 0) alMedir(it.width.toFloat()) }
            .semantics { contentDescription = "Espectro de frecuencias; los mismos contactos están en la lista de debajo" }
            .pointerInput(Unit) {
                detectTransformGestures { centro, desplazamiento, zoom, _ ->
                    transformar((centro.x / size.width).toDouble(), (desplazamiento.x / size.width).toDouble(), zoom)
                }
            }
            .pointerInput(Unit) {
                detectTapGestures { punto ->
                    val cercana = actuales.minByOrNull { abs(it.posicion * size.width - punto.x) }
                    elegir(cercana?.takeIf { abs(it.posicion * size.width - punto.x) <= 24.dp.toPx() })
                }
            },
    ) {
        Canvas(Modifier.matchParentSize()) {
            val base = size.height - 24.dp.toPx()
            val linea = 1.dp.toPx()

            BandaEspectro.entries.forEach { banda ->
                val inicio = max(banda.desde, rango.desde)
                val fin = min(banda.hasta, rango.hasta)
                if (fin <= inicio) return@forEach
                val x = (rango.posicion(inicio) * size.width).toFloat()
                val w = ((fin - inicio) / rango.ancho * size.width).toFloat()
                drawRect(e.lcdOff.copy(alpha = 0.14f), Offset(x, 0f), Size(w, base))
                listOf(x, x + w).forEach { drawLine(e.lcdOff.copy(alpha = 0.5f), Offset(it, 0f), Offset(it, base), linea) }
                val rotulo = medidor.measure(banda.nombre, estiloEje)
                if (w > rotulo.size.width + 8.dp.toPx()) drawText(rotulo, topLeft = Offset(x + 4.dp.toPx(), 0f))
            }

            drawLine(e.lcdOff, Offset(0f, base), Offset(size.width, base), linea)
            Espectro.marcas(rango, size.width, 72.dp.toPx()).forEach { marca ->
                val x = (marca.posicion * size.width).toFloat()
                drawLine(e.lcdOff, Offset(x, base), Offset(x, base + 5.dp.toPx()), linea)
                val texto = medidor.measure(marca.etiqueta, estiloEje)
                val izquierda = x - texto.size.width / 2f
                // En los bordes el número saldría cortado.
                if (izquierda >= 0 && izquierda + texto.size.width <= size.width) {
                    drawText(texto, topLeft = Offset(izquierda, base + 6.dp.toPx()))
                }
            }

            val altoUtil = base - 20.dp.toPx()
            senales.forEach { s ->
                val alto = altoUtil * min(1f, 0.35f + 0.18f * log2(s.contactos.size.toFloat()))
                val tipo = s.contactos.first().tipo
                val color = if (tipo?.color != null && s.contactos.all { it.tipo?.id == tipo.id }) ColoresTailwind.aColor(tipo.color).sobreLcd() else e.lcdOn
                val grosor = (if (s == elegida) 6.dp else 3.dp).toPx()
                drawRoundRect(
                    color = color,
                    topLeft = Offset((s.posicion * size.width).toFloat() - grosor / 2, base - alto),
                    size = Size(grosor, alto),
                    cornerRadius = CornerRadius(1.5.dp.toPx()),
                    alpha = if (elegida == null || s == elegida) 1f else 0.4f,
                )
            }
        }
    }
}
