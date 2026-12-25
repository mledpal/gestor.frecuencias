package radioescucha.ledemar.es.ui.feature.mapa

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Map
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.google.android.gms.maps.CameraUpdateFactory
import com.google.android.gms.maps.model.CameraPosition
import com.google.android.gms.maps.model.LatLng
import com.google.maps.android.compose.GoogleMap
import com.google.maps.android.compose.MapUiSettings
import com.google.maps.android.compose.Marker
import com.google.maps.android.compose.rememberCameraPositionState
import com.google.maps.android.compose.rememberUpdatedMarkerState
import radioescucha.ledemar.es.BuildConfig
import radioescucha.ledemar.es.core.network.Contacto
import radioescucha.ledemar.es.core.network.Resultado
import radioescucha.ledemar.es.core.util.Formatos
import radioescucha.ledemar.es.ui.components.BarraSuperior
import radioescucha.ledemar.es.ui.components.BotonPrincipal
import radioescucha.ledemar.es.ui.components.Cargando
import radioescucha.ledemar.es.ui.components.EstadoVacio
import radioescucha.ledemar.es.ui.components.Panel
import radioescucha.ledemar.es.ui.contenedor
import radioescucha.ledemar.es.ui.feature.contactos.BotonMiUbicacion

/** Centro por defecto de GPSSearch.jsx (Linares). */
private val CentroPorDefecto = LatLng(38.095929, -3.634245)

@Composable
internal fun AvisoSinClave(modifier: Modifier = Modifier) {
    EstadoVacio(
        Icons.Filled.Map,
        "Mapa no configurado",
        "Añade MAPS_API_KEY en local.properties (clave de Maps SDK for Android) y vuelve a compilar.",
        modifier,
    )
}

/**
 * Mapa de un punto GPS. Con `editable` se elige la posición tocando el mapa
 * (equivalente a GPSSearch.jsx) y se devuelve con `alConfirmar`.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MapaPantalla(gpsInicial: String?, editable: Boolean, alConfirmar: (String) -> Unit, alVolver: () -> Unit) {
    val inicial = Formatos.parsearGps(gpsInicial)?.let { LatLng(it.first, it.second) }
    var punto by remember { mutableStateOf(inicial) }
    val camara = rememberCameraPositionState { position = CameraPosition.fromLatLngZoom(inicial ?: CentroPorDefecto, if (inicial != null) 13f else 6f) }

    Scaffold(
        topBar = {
            BarraSuperior(if (editable) "Elegir ubicación" else "Ubicación", alVolver)
        },
    ) { padding ->
        if (!BuildConfig.MAPS_CONFIGURADO) {
            AvisoSinClave(Modifier.padding(padding))
            return@Scaffold
        }
        Box(
            Modifier
                .padding(padding)
                .fillMaxSize(),
        ) {
            GoogleMap(
                modifier = Modifier.fillMaxSize(),
                cameraPositionState = camara,
                mapColorScheme = esquemaMapa(),
                uiSettings = MapUiSettings(zoomControlsEnabled = false),
                onMapClick = { if (editable) punto = it },
            ) {
                punto?.let { Marker(state = rememberUpdatedMarkerState(it), title = Formatos.formatearGps(it.latitude, it.longitude)) }
            }

            if (editable) {
                Panel(
                    Modifier
                        .align(Alignment.BottomCenter)
                        .navigationBarsPadding()
                        .padding(16.dp),
                ) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text(
                            punto?.let { Formatos.formatearGps(it.latitude, it.longitude) } ?: "Toca el mapa para situar el contacto",
                            style = MaterialTheme.typography.titleSmall,
                        )
                        BotonMiUbicacion { gps ->
                            Formatos.parsearGps(gps)?.let {
                                punto = LatLng(it.first, it.second)
                                camara.move(CameraUpdateFactory.newLatLngZoom(punto!!, 14f))
                            }
                        }
                        BotonPrincipal(
                            "Usar esta ubicación",
                            cargando = false,
                            alPulsar = { punto?.let { alConfirmar(Formatos.formatearGps(it.latitude, it.longitude)) } },
                            icono = Icons.Filled.Check,
                        )
                    }
                }
            }
        }
    }
}

/**
 * Mapa con todas las frecuencias localizadas de un usuario (MapaFrecuencias.jsx, solo admin).
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MapaUsuarioPantalla(usuarioId: Int, username: String, alVolver: () -> Unit) {
    val container = contenedor()
    val resultado by produceState<Resultado<List<Contacto>>?>(null, usuarioId) {
        value = container.adminRepositorio.frecuenciasUsuario(usuarioId)
    }
    val camara = rememberCameraPositionState { position = posicionInicial }
    var encuadre by rememberSaveable { mutableStateOf<String?>(null) }

    Scaffold(
        topBar = {
            BarraSuperior("Frecuencias de $username", alVolver)
        },
    ) { padding ->
        val r = resultado
        when {
            !BuildConfig.MAPS_CONFIGURADO -> AvisoSinClave(Modifier.padding(padding))
            r == null -> Cargando(Modifier.padding(padding))
            r is Resultado.Error -> EstadoVacio(Icons.Filled.Map, "Error", r.mensaje, Modifier.padding(padding))
            r is Resultado.Ok -> MapaContactos(
                contactos = r.datos,
                camara = camara,
                encuadre = encuadre,
                alEncuadrar = { encuadre = it },
                // Son contactos de otro usuario: no se abren desde aquí.
                alAbrir = null,
                modifier = Modifier.padding(padding),
            )
        }
    }
}
