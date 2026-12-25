package radioescucha.ledemar.es.core.util

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities

/**
 * Avisa cada vez que vuelve la conexión. Se llama al aparecer la red y otra
 * vez al validarse, porque al principio aún puede no resolver nombres.
 */
class Conectividad(context: Context, private val alRecuperar: () -> Unit) {

    init {
        context.getSystemService(ConnectivityManager::class.java)?.registerDefaultNetworkCallback(
            object : ConnectivityManager.NetworkCallback() {
                private var validada = false

                override fun onAvailable(network: Network) {
                    validada = false
                    alRecuperar()
                }

                override fun onCapabilitiesChanged(network: Network, capacidades: NetworkCapabilities) {
                    val ahora = capacidades.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
                    if (ahora && !validada) alRecuperar()
                    validada = ahora
                }
            },
        )
    }
}
