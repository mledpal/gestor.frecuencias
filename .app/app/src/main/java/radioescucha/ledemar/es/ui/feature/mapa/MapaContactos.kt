package radioescucha.ledemar.es.ui.feature.mapa

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import com.google.android.gms.maps.CameraUpdateFactory
import com.google.android.gms.maps.model.BitmapDescriptor
import com.google.android.gms.maps.model.BitmapDescriptorFactory
import com.google.android.gms.maps.model.CameraPosition
import com.google.android.gms.maps.model.LatLng
import com.google.android.gms.maps.model.LatLngBounds
import com.google.maps.android.compose.CameraPositionState
import com.google.maps.android.compose.ComposeMapColorScheme
import com.google.maps.android.compose.GoogleMap
import com.google.maps.android.compose.MapUiSettings
import com.google.maps.android.compose.Marker
import com.google.maps.android.compose.MarkerState
import radioescucha.ledemar.es.BuildConfig
import radioescucha.ledemar.es.core.network.Contacto
import radioescucha.ledemar.es.core.util.ColoresTailwind
import radioescucha.ledemar.es.core.util.PuntoMapa
import radioescucha.ledemar.es.core.util.puntosMapa
import radioescucha.ledemar.es.core.util.tinteTipo
import radioescucha.ledemar.es.ui.feature.contactos.FilaContacto
import radioescucha.ledemar.es.ui.theme.escaner

/** España, como la portada de la web. */
val posicionInicial: CameraPosition = CameraPosition.fromLatLngZoom(LatLng(40.4168, -3.7038), 5.5f)

private const val ZOOM_MAXIMO_INICIAL = 12f

@Composable
fun esquemaMapa() = if (MaterialTheme.escaner.oscuro) ComposeMapColorScheme.DARK else ComposeMapColorScheme.LIGHT

/**
 * Mapa con los contactos visibles (MapaContactos.jsx). Los que comparten
 * coordenadas van en un solo marcador con su número; al pulsarlo se listan
 * abajo. `encuadre` identifica los puntos ya encuadrados: solo se mueve la
 * cámara cuando cambian.
 */
@Composable
fun MapaContactos(
    contactos: List<Contacto>,
    camara: CameraPositionState,
    encuadre: String?,
    alEncuadrar: (String) -> Unit,
    alAbrir: ((Int) -> Unit)?,
    modifier: Modifier = Modifier,
) {
    if (!BuildConfig.MAPS_CONFIGURADO) {
        AvisoSinClave(modifier)
        return
    }
    val e = MaterialTheme.escaner
    val densidad = LocalDensity.current.density
    val puntos = remember(contactos) { puntosMapa(contactos) }
    var listo by remember { mutableStateOf(false) }
    var elegido by rememberSaveable { mutableStateOf<String?>(null) }
    val punto = puntos.firstOrNull { it.clave == elegido }

    LaunchedEffect(listo, puntos) {
        val clave = puntos.map { it.clave }.sorted().joinToString("|")
        if (!listo || puntos.isEmpty() || clave == encuadre) return@LaunchedEffect
        alEncuadrar(clave)
        val limites = LatLngBounds.builder().apply { puntos.forEach { include(LatLng(it.lat, it.lng)) } }.build()
        camara.move(CameraUpdateFactory.newLatLngBounds(limites, (48 * densidad).toInt()))
        if (camara.position.zoom > ZOOM_MAXIMO_INICIAL) camara.move(CameraUpdateFactory.zoomTo(ZOOM_MAXIMO_INICIAL))
    }

    Box(modifier.fillMaxSize()) {
        GoogleMap(
            modifier = Modifier.fillMaxSize(),
            cameraPositionState = camara,
            mapColorScheme = esquemaMapa(),
            uiSettings = MapUiSettings(zoomControlsEnabled = false, mapToolbarEnabled = false),
            onMapLoaded = { listo = true },
            onMapClick = { elegido = null },
        ) {
            puntos.forEach { p ->
                key(p.clave) {
                    val icono = remember(p, elegido == p.clave) { iconoDe(p, elegido == p.clave, densidad) }
                    Marker(
                        state = remember { MarkerState(LatLng(p.lat, p.lng)) },
                        icon = icono,
                        anchor = Offset(0.5f, 0.5f),
                        contentDescription = "${p.contactos.size} contactos en ${p.contactos.first().localizacion?.localidad ?: "este punto"}",
                        onClick = { elegido = p.clave; true },
                    )
                }
            }
        }

        Text(
            "${puntos.sumOf { it.contactos.size }} de ${contactos.size} con ubicación",
            style = MaterialTheme.typography.labelMedium,
            color = e.texto,
            modifier = Modifier
                .padding(12.dp)
                .background(e.panel, MaterialTheme.shapes.small)
                .border(1.dp, e.borde, MaterialTheme.shapes.small)
                .padding(horizontal = 12.dp, vertical = 6.dp),
        )

        if (punto != null) {
            Column(
                Modifier
                    .align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .background(e.panel),
            ) {
                HorizontalDivider(color = e.borde)
                LazyColumn(Modifier.heightIn(max = 260.dp), contentPadding = PaddingValues(bottom = 80.dp)) {
                    items(punto.contactos, key = { it.id }) { c -> FilaContacto(c, alPulsar = alAbrir?.let { abrir -> { abrir(c.id) } }) }
                }
            }
        }
    }
}

private val PuntoMapa.clave get() = "$lat,$lng"

/** Círculo con el color del tipo y, si hay varios contactos, su número. */
private fun iconoDe(p: PuntoMapa, elegido: Boolean, densidad: Float): BitmapDescriptor {
    val varios = p.contactos.size > 1
    val tipo = p.contactos.first().tipo
    val relleno = if (p.contactos.all { it.tipo?.id == tipo?.id }) ColoresTailwind.aColor(tipo?.color).tinteTipo() else Color(0xFF5B6770)
    val radio = (if (varios) 14 else 9) * densidad * (if (elegido) 1.3f else 1f)
    val trazo = 2 * densidad
    val lado = ((radio + trazo) * 2).toInt()
    val bitmap = Bitmap.createBitmap(lado, lado, Bitmap.Config.ARGB_8888)
    val lienzo = Canvas(bitmap)
    val centro = lado / 2f
    val pincel = Paint(Paint.ANTI_ALIAS_FLAG)

    pincel.color = android.graphics.Color.WHITE
    lienzo.drawCircle(centro, centro, radio + trazo, pincel)
    pincel.color = relleno.toArgb()
    lienzo.drawCircle(centro, centro, radio, pincel)
    if (varios) {
        pincel.color = android.graphics.Color.WHITE
        pincel.textSize = 13 * densidad
        pincel.isFakeBoldText = true
        pincel.textAlign = Paint.Align.CENTER
        lienzo.drawText("${p.contactos.size}", centro, centro - (pincel.ascent() + pincel.descent()) / 2, pincel)
    }
    return BitmapDescriptorFactory.fromBitmap(bitmap)
}
