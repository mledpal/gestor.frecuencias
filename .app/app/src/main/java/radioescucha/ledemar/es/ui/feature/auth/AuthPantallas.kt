package radioescucha.ledemar.es.ui.feature.auth

import android.app.Activity
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Login
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.SettingsInputAntenna
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import radioescucha.ledemar.es.core.datastore.Tema
import radioescucha.ledemar.es.core.network.RegistroPeticion
import radioescucha.ledemar.es.core.network.Resultado
import radioescucha.ledemar.es.data.AuthRepositorio
import radioescucha.ledemar.es.ui.appViewModel
import radioescucha.ledemar.es.ui.feature.moderacion.EnlacesLegales
import radioescucha.ledemar.es.ui.components.BotonPrincipal
import radioescucha.ledemar.es.ui.components.Campo
import radioescucha.ledemar.es.ui.components.Marca
import radioescucha.ledemar.es.ui.components.lcd
import radioescucha.ledemar.es.ui.theme.escaner

data class AuthEstado(
    val cargando: Boolean = false,
    val error: String? = null,
    val errores: Map<String, String> = emptyMap(),
    val aviso: String? = null,
    /** La contraseña es correcta y falta el código de verificación en dos pasos. */
    val pideCodigo: Boolean = false,
)

/** Respuesta de la API cuando la cuenta tiene verificación en dos pasos. */
private const val HTTP_FALTA_CODIGO = 409

class AuthViewModel(private val repo: AuthRepositorio) : ViewModel() {

    private val _estado = MutableStateFlow(AuthEstado())
    val estado = _estado.asStateFlow()

    private fun ejecutar(bloque: suspend () -> Resultado<*>, alOk: (Any?) -> Unit = {}) {
        if (_estado.value.cargando) return
        val pideCodigo = _estado.value.pideCodigo
        _estado.value = AuthEstado(cargando = true, pideCodigo = pideCodigo)
        viewModelScope.launch {
            when (val r = bloque()) {
                is Resultado.Ok -> {
                    _estado.update { it.copy(cargando = false) }
                    alOk(r.datos)
                }
                is Resultado.Error -> _estado.value = if (r.codigo == HTTP_FALTA_CODIGO) {
                    AuthEstado(pideCodigo = true)
                } else {
                    AuthEstado(error = r.mensaje, errores = r.campos, pideCodigo = pideCodigo)
                }
            }
        }
    }

    fun login(email: String, password: String, codigo: String) {
        if (email.isBlank() || password.isBlank()) {
            _estado.value = AuthEstado(error = "Introduce tu email y contraseña")
            return
        }
        val pideCodigo = _estado.value.pideCodigo
        if (pideCodigo && codigo.isBlank()) {
            _estado.update { it.copy(errores = mapOf("codigo" to "Escribe el código")) }
            return
        }
        ejecutar({ repo.login(email, password, codigo.takeIf { pideCodigo }) })
    }

    fun registro(peticion: RegistroPeticion) = ejecutar({ repo.registro(peticion) })

    fun recuperar(email: String) = ejecutar({ repo.recuperarPassword(email) }) {
        _estado.update { it.copy(aviso = "Te hemos enviado un enlace para restablecer la contraseña a $email") }
    }

    fun limpiar() {
        _estado.value = AuthEstado()
    }
}

/**
 * Marco de las pantallas de acceso. El formulario es siempre el mismo y cada
 * tema cambia lo que lo rodea: la emisora en grafito, un dial en aluminio y
 * una antena en acero (Acceso.jsx).
 */
@Composable
private fun FondoAuth(contenido: @Composable ColumnScope.() -> Unit) {
    val e = MaterialTheme.escaner
    val centro = Modifier.widthIn(max = 480.dp).fillMaxWidth()
    val campos: @Composable () -> Unit = {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { contenido() }
    }
    Column(
        Modifier
            .fillMaxSize()
            .background(e.chasisBajo)
            .then(if (e.tema == Tema.ACERO) Modifier.navigationBarsPadding() else Modifier.safeDrawingPadding())
            .imePadding()
            .verticalScroll(rememberScrollState()),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = if (e.tema == Tema.ACERO) Arrangement.Top else Arrangement.Center,
    ) {
        when (e.tema) {
            Tema.GRAFITO -> {
                Marca(Modifier.padding(vertical = 20.dp))
                Equipo(centro, listOf(Color(0xFF34393F), Color(0xFF24282C))) {
                    Box(Modifier.lcd().padding(horizontal = 16.dp, vertical = 20.dp)) { campos() }
                    TeclasEmisora()
                }
            }
            Tema.ALUMINIO -> {
                Marca(Modifier.padding(vertical = 20.dp))
                Equipo(centro, listOf(Color(0xFFE9EBED), Color(0xFFD8DBDE))) {
                    Dial()
                    Box(Modifier.padding(8.dp)) { campos() }
                }
            }
            Tema.ACERO -> {
                IconosDeEstadoClaros()
                Antena(Modifier.height(230.dp))
                Column(centro.padding(horizontal = 24.dp, vertical = 20.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
                    Marca()
                    campos()
                }
            }
        }
    }
}

/** La antena es oscura y llega hasta la barra de estado. */
@Composable
private fun IconosDeEstadoClaros() {
    val vista = LocalView.current
    DisposableEffect(vista) {
        val barras = WindowCompat.getInsetsController((vista.context as Activity).window, vista)
        val antes = barras.isAppearanceLightStatusBars
        barras.isAppearanceLightStatusBars = false
        onDispose { barras.isAppearanceLightStatusBars = antes }
    }
}

/** Frontal del equipo que contiene el formulario. */
@Composable
private fun Equipo(modifier: Modifier, colores: List<Color>, contenido: @Composable ColumnScope.() -> Unit) {
    val forma = MaterialTheme.shapes.extraLarge
    Column(
        Modifier
            .padding(horizontal = 16.dp)
            .then(modifier)
            .clip(forma)
            .background(Brush.verticalGradient(colores))
            .border(1.dp, MaterialTheme.escaner.borde, forma)
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        content = contenido,
    )
}

@Composable
private fun MensajeError(texto: String?) {
    if (texto != null) {
        Text(texto, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(vertical = 4.dp))
    }
}

@Composable
private fun CampoPassword(valor: String, alCambiar: (String) -> Unit, etiqueta: String, error: String? = null) {
    var visible by remember { mutableStateOf(false) }
    Campo(
        valor, alCambiar, etiqueta,
        icono = Icons.Filled.Lock,
        password = !visible,
        teclado = KeyboardType.Password,
        error = error,
        accion = {
            IconButton(onClick = { visible = !visible }) {
                Icon(if (visible) Icons.Filled.VisibilityOff else Icons.Filled.Visibility, contentDescription = "Mostrar contraseña")
            }
        },
    )
}

@Composable
fun LoginPantalla(alRegistro: () -> Unit, alRecuperar: () -> Unit) {
    val vm = appViewModel { AuthViewModel(it.authRepositorio) }
    val estado by vm.estado.collectAsStateWithLifecycle()
    var email by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }
    var codigo by rememberSaveable { mutableStateOf("") }

    if (estado.pideCodigo) {
        CodigoPantalla(
            codigo = codigo,
            alCambiar = { codigo = it },
            estado = estado,
            alVerificar = { vm.login(email, password, codigo) },
            alVolver = { codigo = ""; vm.limpiar() },
        )
        return
    }

    FondoAuth {
        Text("Iniciar sesión", style = MaterialTheme.typography.headlineSmall)
        Text("Accede a tu banco de frecuencias", color = MaterialTheme.colorScheme.onSurfaceVariant)
        Spacer(Modifier.height(12.dp))
        Campo(email, { email = it }, "Email", icono = Icons.Filled.Email, teclado = KeyboardType.Email, error = estado.errores["email"])
        CampoPassword(password, { password = it }, "Contraseña", estado.errores["password"])
        MensajeError(estado.error.takeIf { estado.errores.isEmpty() })
        Spacer(Modifier.height(8.dp))
        BotonPrincipal("Entrar", estado.cargando, { vm.login(email, password, codigo) }, icono = Icons.AutoMirrored.Filled.Login)
        TextButton(onClick = { vm.limpiar(); alRecuperar() }, modifier = Modifier.align(Alignment.CenterHorizontally)) {
            Text("¿Has olvidado tu contraseña?")
        }
        TextButton(onClick = { vm.limpiar(); alRegistro() }, modifier = Modifier.align(Alignment.CenterHorizontally)) {
            Text("¿No tienes cuenta? Regístrate")
        }
    }
}

/** Segundo paso del acceso para cuentas con verificación en dos pasos. */
@Composable
private fun CodigoPantalla(
    codigo: String,
    alCambiar: (String) -> Unit,
    estado: AuthEstado,
    alVerificar: () -> Unit,
    alVolver: () -> Unit,
) {
    BackHandler(onBack = alVolver)

    FondoAuth {
        Text("Verificación en dos pasos", style = MaterialTheme.typography.headlineSmall)
        Text(
            "Escribe el código de tu app de autenticación o uno de tus códigos de recuperación",
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Spacer(Modifier.height(12.dp))
        // Teclado de texto: los códigos de recuperación llevan letras.
        Campo(codigo, alCambiar, "Código", icono = Icons.Filled.Lock, error = estado.errores["codigo"])
        MensajeError(estado.error.takeIf { "codigo" !in estado.errores })
        Spacer(Modifier.height(8.dp))
        BotonPrincipal("Verificar", estado.cargando, alVerificar, icono = Icons.AutoMirrored.Filled.Login)
        TextButton(onClick = alVolver, modifier = Modifier.align(Alignment.CenterHorizontally)) {
            Text("Volver")
        }
    }
}

@Composable
fun RegistroPantalla(alVolver: () -> Unit) {
    val vm = appViewModel { AuthViewModel(it.authRepositorio) }
    val estado by vm.estado.collectAsStateWithLifecycle()
    var username by rememberSaveable { mutableStateOf("") }
    var nombre by rememberSaveable { mutableStateOf("") }
    var apellidos by rememberSaveable { mutableStateOf("") }
    var email by rememberSaveable { mutableStateOf("") }
    var indicativo by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }
    var confirmacion by rememberSaveable { mutableStateOf("") }
    val e = estado.errores

    FondoAuth {
        Text("Crear cuenta", style = MaterialTheme.typography.headlineSmall)
        Spacer(Modifier.height(8.dp))
        Campo(username, { username = it }, "Usuario", icono = Icons.Filled.Person, error = e["username"])
        Campo(nombre, { nombre = it }, "Nombre", icono = Icons.Filled.Badge, error = e["nombre"])
        Campo(apellidos, { apellidos = it }, "Apellidos", icono = Icons.Filled.Badge, error = e["apellidos"])
        Campo(email, { email = it }, "Email", icono = Icons.Filled.Email, teclado = KeyboardType.Email, error = e["email"])
        Campo(indicativo, { indicativo = it.uppercase() }, "Indicativo (opcional)", icono = Icons.Filled.SettingsInputAntenna, error = e["indicativo"])
        CampoPassword(password, { password = it }, "Contraseña", e["password"])
        CampoPassword(confirmacion, { confirmacion = it }, "Repite la contraseña")
        MensajeError(estado.error.takeIf { e.isEmpty() })
        Spacer(Modifier.height(8.dp))
        Text("Al registrarte aceptas las normas de uso y la política de privacidad.", style = MaterialTheme.typography.bodySmall)
        EnlacesLegales()
        BotonPrincipal("Registrarme", estado.cargando, {
            vm.registro(
                RegistroPeticion(
                    username = username.trim(),
                    nombre = nombre.trim(),
                    apellidos = apellidos.trim(),
                    email = email.trim(),
                    indicativo = indicativo.trim().ifBlank { null },
                    password = password,
                    confirmacion = confirmacion,
                ),
            )
        })
        TextButton(onClick = alVolver, modifier = Modifier.align(Alignment.CenterHorizontally)) {
            Text("Ya tengo cuenta")
        }
    }
}

@Composable
fun RecuperarPantalla(alVolver: () -> Unit) {
    val vm = appViewModel { AuthViewModel(it.authRepositorio) }
    val estado by vm.estado.collectAsStateWithLifecycle()
    var email by rememberSaveable { mutableStateOf("") }

    FondoAuth {
        Text("Recuperar contraseña", style = MaterialTheme.typography.headlineSmall)
        Text(
            "Escribe tu email y te enviaremos un enlace para crear una nueva contraseña.",
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Spacer(Modifier.height(8.dp))
        Campo(email, { email = it }, "Email", icono = Icons.Filled.Email, teclado = KeyboardType.Email, error = estado.errores["email"])
        MensajeError(estado.error.takeIf { estado.errores.isEmpty() })
        estado.aviso?.let {
            Text(it, color = MaterialTheme.colorScheme.tertiary, textAlign = TextAlign.Start, modifier = Modifier.padding(vertical = 4.dp))
        }
        Spacer(Modifier.height(8.dp))
        BotonPrincipal("Enviar enlace", estado.cargando, { vm.recuperar(email) })
        TextButton(onClick = alVolver, modifier = Modifier.align(Alignment.CenterHorizontally)) {
            Text("Volver al inicio de sesión")
        }
    }
}
