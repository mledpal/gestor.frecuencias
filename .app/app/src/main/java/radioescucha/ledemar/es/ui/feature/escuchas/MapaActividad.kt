package radioescucha.ledemar.es.ui.feature.escuchas

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.background
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import radioescucha.ledemar.es.core.util.MapaCalor
import radioescucha.ledemar.es.ui.components.Panel
import radioescucha.ledemar.es.ui.theme.escaner

private val ANCHO_DIAS = 32.dp
private val ALTO_HORAS = 18.dp
private val ALTO_CELDA = 20.dp
private val HUECO = 2.dp

/** Mapa de calor de escuchas por día y hora; al tocar una casilla se lee su dato. */
@Composable
fun MapaActividad(celdas: List<List<Int>>, modifier: Modifier = Modifier) {
    val e = MaterialTheme.escaner
    val max = MapaCalor.maximo(celdas)
    val punta = MapaCalor.horaPunta(celdas)
    var elegida by remember(celdas) { mutableStateOf<Pair<Int, Int>?>(null) }
    val medidor = rememberTextMeasurer()
    val estilo = MaterialTheme.typography.labelSmall.copy(color = e.rotulo)
    // Un solo tono, del fondo del panel al color de acento.
    val colores = remember(e) {
        List(MapaCalor.NIVELES + 1) { n -> if (n == 0) lerp(e.panel, e.borde, 0.28f) else lerp(e.panel, e.enlace, n.toFloat() / MapaCalor.NIVELES) }
    }

    fun describir(c: Pair<Int, Int>) = MapaCalor.describir(c.first, c.second, celdas[c.first][c.second])
    val resumen = punta?.let { "Más actividad: ${describir(it)}" }
    // Para lector de pantalla: las casillas con escuchas, día a día.
    val lectura = remember(celdas) {
        "Escuchas por día y hora. " + celdas.flatMapIndexed { d, horas ->
            horas.mapIndexedNotNull { h, n -> if (n > 0) MapaCalor.describir(d, h, n) else null }
        }.joinToString(". ")
    }

    Panel(modifier) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Cuándo se oye", style = MaterialTheme.typography.titleSmall)
            Canvas(
                Modifier
                    .fillMaxWidth()
                    .height(ALTO_HORAS + ALTO_CELDA * celdas.size)
                    .semantics { contentDescription = lectura }
                    .pointerInput(celdas) {
                        detectTapGestures { p ->
                            val ancho = (size.width - ANCHO_DIAS.toPx()) / 24
                            val hora = ((p.x - ANCHO_DIAS.toPx()) / ancho).toInt()
                            val dia = ((p.y - ALTO_HORAS.toPx()) / ALTO_CELDA.toPx()).toInt()
                            val dentro = p.x >= ANCHO_DIAS.toPx() && p.y >= ALTO_HORAS.toPx() && hora in 0..23 && dia in celdas.indices
                            elegida = if (dentro) dia to hora else null
                        }
                    },
            ) {
                val x0 = ANCHO_DIAS.toPx()
                val y0 = ALTO_HORAS.toPx()
                val ancho = (size.width - x0) / 24
                val alto = ALTO_CELDA.toPx()
                val hueco = HUECO.toPx()
                val radio = CornerRadius(3.dp.toPx())

                for (hora in 0..21 step 3) drawText(medidor, "$hora", Offset(x0 + hora * ancho, 0f), estilo, softWrap = false)
                celdas.forEachIndexed { dia, horas ->
                    val rotulo = medidor.measure(MapaCalor.dias[dia].take(3), estilo)
                    drawText(rotulo, topLeft = Offset(0f, y0 + dia * alto + (alto - rotulo.size.height) / 2))
                    horas.forEachIndexed { hora, n ->
                        val esquina = Offset(x0 + hora * ancho + hueco / 2, y0 + dia * alto + hueco / 2)
                        val medida = Size(ancho - hueco, alto - hueco)
                        drawRoundRect(colores[MapaCalor.nivel(n, max)], esquina, medida, radio)
                        if (elegida == dia to hora) drawRoundRect(e.texto, esquina, medida, radio, style = Stroke(2.dp.toPx()))
                    }
                }
            }
            Text(elegida?.let(::describir) ?: resumen ?: "Toca una casilla para ver sus escuchas", style = MaterialTheme.typography.bodySmall)
            Leyenda(colores, max)
        }
    }
}

@Composable
private fun Leyenda(colores: List<Color>, max: Int) {
    val estilo = MaterialTheme.typography.labelSmall
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
        Text("0", style = estilo, color = MaterialTheme.escaner.rotulo)
        colores.forEach { Box(Modifier.size(12.dp).clip(MaterialTheme.shapes.extraSmall).background(it)) }
        Text("$max", style = estilo, color = MaterialTheme.escaner.rotulo)
    }
}
