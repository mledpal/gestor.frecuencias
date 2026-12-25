package radioescucha.ledemar.es.core.util

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import androidx.core.content.ContextCompat
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import com.google.android.gms.tasks.CancellationTokenSource
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.coroutines.resume

private const val ESPERA_MS = 15_000L

val permisosUbicacion = arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION)

fun tienePermisoUbicacion(context: Context): Boolean =
    permisosUbicacion.any { ContextCompat.checkSelfPermission(context, it) == PackageManager.PERMISSION_GRANTED }

/** "lat,lng" del dispositivo, o null si no hay permiso o no se obtiene a tiempo. */
@SuppressLint("MissingPermission")
suspend fun ubicacionActual(context: Context): String? {
    if (!tienePermisoUbicacion(context)) return null
    val token = CancellationTokenSource()
    val ubicacion = withTimeoutOrNull(ESPERA_MS) {
        suspendCancellableCoroutine { cont ->
            LocationServices.getFusedLocationProviderClient(context)
                .getCurrentLocation(Priority.PRIORITY_HIGH_ACCURACY, token.token)
                .addOnSuccessListener { if (cont.isActive) cont.resume(it) }
                .addOnFailureListener { if (cont.isActive) cont.resume(null) }
            cont.invokeOnCancellation { token.cancel() }
        }
    }
    return ubicacion?.let { Formatos.formatearGps(it.latitude, it.longitude) }
}
