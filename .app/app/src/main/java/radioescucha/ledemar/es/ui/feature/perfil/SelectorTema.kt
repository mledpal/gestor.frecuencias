package radioescucha.ledemar.es.ui.feature.perfil

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import radioescucha.ledemar.es.core.datastore.Tema
import radioescucha.ledemar.es.ui.theme.TokensDeTema
import radioescucha.ledemar.es.ui.theme.escaner
import radioescucha.ledemar.es.ui.theme.escanerDe
import radioescucha.ledemar.es.ui.theme.estiloCifras

/** Elección del tema con una muestra de cada uno (SelectorTema.jsx). */
@Composable
fun SelectorTema(elegido: Tema, alElegir: (Tema) -> Unit) {
    val e = MaterialTheme.escaner
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("Se aplica también en la web. Solo cambia para ti.", style = MaterialTheme.typography.bodyMedium, color = e.rotulo)
        Row(Modifier.selectableGroup(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Tema.entries.forEach { tema ->
                val activo = tema == elegido
                Column(
                    Modifier
                        .weight(1f)
                        .clip(MaterialTheme.shapes.medium)
                        .border(if (activo) 2.dp else 1.dp, if (activo) e.enlace else e.borde, MaterialTheme.shapes.medium)
                        .selectable(selected = activo, role = Role.RadioButton) { alElegir(tema) }
                        .padding(8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    TokensDeTema(escanerDe(tema)) { Muestra() }
                    Text(tema.nombre, style = MaterialTheme.typography.labelLarge, color = if (activo) e.enlace else e.texto)
                }
            }
        }
        Text(elegido.descripcion, style = MaterialTheme.typography.bodyMedium, color = e.rotulo)
    }
}

@Composable
private fun Muestra() {
    val e = MaterialTheme.escaner
    val forma = MaterialTheme.shapes.extraSmall
    Column(
        Modifier
            .fillMaxWidth()
            .clip(forma)
            .background(Brush.verticalGradient(listOf(e.chasisAlto, e.chasisBajo)))
            .border(1.dp, e.borde, forma)
            .padding(8.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Text(
            "145.500",
            style = estiloCifras(16),
            color = e.lcdOn,
            maxLines = 1,
            modifier = Modifier
                .fillMaxWidth()
                .clip(forma)
                .background(e.lcdFondo)
                .padding(horizontal = 6.dp, vertical = 3.dp),
        )
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Box(Modifier.weight(1f).height(16.dp).background(e.campo, forma).border(1.dp, e.borde, forma))
            Box(Modifier.width(26.dp).height(16.dp).background(Brush.verticalGradient(listOf(e.accionAlta, e.accionBaja)), forma))
        }
    }
}
