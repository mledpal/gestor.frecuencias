package radioescucha.ledemar.es.ui.feature.auth

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import radioescucha.ledemar.es.ui.components.lcd
import radioescucha.ledemar.es.ui.components.tecla
import radioescucha.ledemar.es.ui.theme.escaner
import radioescucha.ledemar.es.ui.theme.estiloCifras

// Adornos de las pantallas de acceso, uno por tema (Adornos.jsx y Radio.jsx).
// Son decorativos: los lectores de pantalla los ignoran.

/** Grafito: teclas bajo la pantalla de la emisora. */
@Composable
fun TeclasEmisora(modifier: Modifier = Modifier) {
    Row(modifier.fillMaxWidth().clearAndSetSemantics { }, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        listOf("M/S", "BS", "SCAN", "PMS", "DIM").forEach {
            Box(Modifier.weight(1f).height(26.dp).tecla(), contentAlignment = Alignment.Center) {
                Text(it, style = estiloCifras(11, FontWeight.Medium), color = MaterialTheme.escaner.rotulo, maxLines = 1)
            }
        }
    }
}

/** Aluminio: dial de sintonía de la banda de 2 m. */
@Composable
fun Dial(modifier: Modifier = Modifier) {
    val e = MaterialTheme.escaner
    val medidor = rememberTextMeasurer()
    val estilo = estiloCifras(12, FontWeight.Medium).copy(color = e.lcdOn)
    Box(modifier.fillMaxWidth().lcd().padding(horizontal = 16.dp, vertical = 8.dp)) {
        Canvas(Modifier.fillMaxWidth().height(58.dp)) {
            val base = size.height - 20.dp.toPx()
            fun x(i: Int) = size.width * i / 20
            for (i in 0..20) {
                val alto = (if (i % 5 == 0) 20 else 10).dp.toPx()
                drawLine(e.lcdOn, Offset(x(i), base), Offset(x(i), base - alto), 1.dp.toPx())
                if (i % 5 == 0) {
                    val texto = medidor.measure("%.1f".format(java.util.Locale.US, 144 + i * 0.1), estilo)
                    val izquierda = (x(i) - texto.size.width / 2f).coerceIn(0f, size.width - texto.size.width)
                    drawText(texto, topLeft = Offset(izquierda, base + 4.dp.toPx()))
                }
            }
            val aguja = size.width * 0.63f
            drawLine(Color(0xFFE39A68), Offset(aguja, 0f), Offset(aguja, base + 4.dp.toPx()), 2.5.dp.toPx())
        }
    }
}

/** Acero: antena emitiendo. */
@Composable
fun Antena(modifier: Modifier = Modifier) {
    val fondo = Brush.linearGradient(listOf(Color(0xFF35424C), Color(0xFF4D5C68), Color(0xFF3C4954), Color(0xFF46545F)))
    Canvas(modifier.fillMaxWidth().background(fondo).clipToBounds()) {
        val x = size.width / 2
        val punta = size.height * 0.42f
        val trazo = Color(0xFFE4E9ED)
        for (i in 0 until 9) {
            drawCircle(Color(0xFFC9D3DB), (18 + i * 24).dp.toPx(), Offset(x, punta), alpha = 0.6f - i * 0.055f, style = Stroke(1.dp.toPx()))
        }
        val cima = punta + 18.dp.toPx()
        val alto = size.height - cima
        fun semiancho(y: Float) = (y - cima) / alto * 26.dp.toPx()
        drawLine(trazo, Offset(x, punta), Offset(x, cima), 2.dp.toPx())
        listOf(-1, 1).forEach { drawLine(trazo, Offset(x, cima), Offset(x + it * semiancho(size.height), size.height), 2.dp.toPx()) }
        for (i in 1..4) {
            val y = cima + alto * i / 5
            val sig = cima + alto * (i + 1) / 5
            val a = semiancho(y)
            val b = semiancho(sig)
            drawLine(trazo, Offset(x - a, y), Offset(x + a, y), 1.dp.toPx())
            drawLine(trazo, Offset(x - a, y), Offset(x + b, sig), 1.dp.toPx())
            drawLine(trazo, Offset(x + a, y), Offset(x - b, sig), 1.dp.toPx())
        }
        drawCircle(Color(0xFFD08A5E), 5.dp.toPx(), Offset(x, punta))
    }
}
