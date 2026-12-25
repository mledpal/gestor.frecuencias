package radioescucha.ledemar.es.core.network

import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody

/**
 * El servidor web de producción responde 403 a PUT, PATCH y DELETE antes de
 * llegar a Laravel. Se envían como POST y el método real va en una cabecera
 * que Laravel reconoce, igual que en resources/js/Helpers/metodoHttp.js.
 */
const val CABECERA_METODO = "X-HTTP-Method-Override"

private val METODOS_BLOQUEADOS = setOf("PUT", "PATCH", "DELETE")

fun Request.comoPost(): Request =
    if (method !in METODOS_BLOQUEADOS) {
        this
    } else {
        newBuilder()
            .header(CABECERA_METODO, method)
            .post(body ?: ByteArray(0).toRequestBody())
            .build()
    }
