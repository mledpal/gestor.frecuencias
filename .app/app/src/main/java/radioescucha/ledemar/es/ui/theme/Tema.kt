package radioescucha.ledemar.es.ui.theme

import android.app.Activity
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.ExperimentalTextApi
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat
import radioescucha.ledemar.es.R
import radioescucha.ledemar.es.core.datastore.Tema

/** Tipografía del nombre de la app, como `font-ethno` en la web. */
val FuenteMarca = FontFamily(Font(R.font.ethnocentric))

@OptIn(ExperimentalTextApi::class)
private fun variable(recurso: Int) = FontFamily(
    listOf(FontWeight.Normal, FontWeight.Medium, FontWeight.SemiBold).map { peso ->
        Font(recurso, peso, variationSettings = FontVariation.Settings(FontVariation.weight(peso.weight)))
    },
)

private val Saira = variable(R.font.saira)
private val PlexSans = variable(R.font.ibm_plex_sans)
private val Barlow = FontFamily(
    Font(R.font.barlow_regular, FontWeight.Normal),
    Font(R.font.barlow_medium, FontWeight.Medium),
    Font(R.font.barlow_semibold, FontWeight.SemiBold),
)
private val SairaCifras = FontFamily(
    Font(R.font.saira_semi_condensed_medium, FontWeight.Medium),
    Font(R.font.saira_semi_condensed_semibold, FontWeight.SemiBold),
)
private val BarlowCifras = FontFamily(
    Font(R.font.barlow_semi_condensed_medium, FontWeight.Medium),
    Font(R.font.barlow_semi_condensed_semibold, FontWeight.SemiBold),
)
private val PlexCifras = FontFamily(
    Font(R.font.ibm_plex_mono_medium, FontWeight.Medium),
    Font(R.font.ibm_plex_mono_semibold, FontWeight.SemiBold),
)

/**
 * Tokens de un tema, equivalentes a las variables --esc-* de
 * resources/css/temas.css. Las pantallas usan siempre estos valores (o los de
 * MaterialTheme, que se derivan de ellos), nunca colores fijos.
 */
@Immutable
data class Escaner(
    val tema: Tema,
    val oscuro: Boolean,
    val fuente: FontFamily,
    val fuenteCifras: FontFamily,
    val chasisAlto: Color,
    val chasisBajo: Color,
    val panel: Color,
    val borde: Color,
    val texto: Color,
    val rotulo: Color,
    val enlace: Color,
    val campo: Color,
    val teclaAlta: Color,
    val teclaBaja: Color,
    val accionAlta: Color,
    val accionBaja: Color,
    val accionBorde: Color,
    val accionTexto: Color,
    val lcdFondo: Color,
    val lcdOn: Color,
    val lcdOff: Color,
    val ledRx: Color,
    val ledTx: Color,
    val ledMsg: Color,
    val error: Color,
)

private val Grafito = Escaner(
    tema = Tema.GRAFITO, oscuro = true, fuente = Saira, fuenteCifras = SairaCifras,
    chasisAlto = Color(0xFF212529), chasisBajo = Color(0xFF17191C), panel = Color(0xFF25292D),
    borde = Color(0xFF41474E), texto = Color(0xFFE6E9EC), rotulo = Color(0xFFAEB6BE), enlace = Color(0xFFD8C8A2),
    campo = Color(0xFF181B1E), teclaAlta = Color(0xFF3A3F45), teclaBaja = Color(0xFF2A2E33),
    accionAlta = Color(0xFFDCCFAE), accionBaja = Color(0xFFBBAA80), accionBorde = Color(0xFF8D8162), accionTexto = Color(0xFF211E16),
    lcdFondo = Color(0xFF101518), lcdOn = Color(0xFFCFE0E3), lcdOff = Color(0xFF56646A),
    ledRx = Color(0xFF86B892), ledTx = Color(0xFFD0806F), ledMsg = Color(0xFFD8C8A2), error = Color(0xFFF0A596),
)

private val Aluminio = Escaner(
    tema = Tema.ALUMINIO, oscuro = false, fuente = Barlow, fuenteCifras = BarlowCifras,
    chasisAlto = Color(0xFFD9DCDF), chasisBajo = Color(0xFFCFD3D7), panel = Color(0xFFE7E9EB),
    borde = Color(0xFFA5ADB4), texto = Color(0xFF20262C), rotulo = Color(0xFF48525B), enlace = Color(0xFF1D5A6B),
    campo = Color(0xFFF3F4F5), teclaAlta = Color(0xFFECEEF0), teclaBaja = Color(0xFFD3D7DA),
    accionAlta = Color(0xFF1D5A6B), accionBaja = Color(0xFF1D5A6B), accionBorde = Color(0xFF123F4C), accionTexto = Color.White,
    lcdFondo = Color(0xFF212C32), lcdOn = Color(0xFFCFDADE), lcdOff = Color(0xFF7D8F97),
    ledRx = Color(0xFF3C7A4E), ledTx = Color(0xFFA8432F), ledMsg = Color(0xFFA4582A), error = Color(0xFF9B2C1C),
)

private val Acero = Escaner(
    tema = Tema.ACERO, oscuro = false, fuente = PlexSans, fuenteCifras = PlexCifras,
    chasisAlto = Color(0xFFE9ECEF), chasisBajo = Color(0xFFE9ECEF), panel = Color.White,
    borde = Color(0xFFB7C0C8), texto = Color(0xFF1F2930), rotulo = Color(0xFF4A5661), enlace = Color(0xFF8A4B26),
    campo = Color.White, teclaAlta = Color.White, teclaBaja = Color.White,
    accionAlta = Color(0xFF8A4B26), accionBaja = Color(0xFF8A4B26), accionBorde = Color(0xFF8A4B26), accionTexto = Color.White,
    lcdFondo = Color(0xFF3B4853), lcdOn = Color(0xFFEEF1F4), lcdOff = Color(0xFF93A0AB),
    ledRx = Color(0xFF3C7A4E), ledTx = Color(0xFFA8432F), ledMsg = Color(0xFFA35A30), error = Color(0xFF9B2C1C),
)

fun escanerDe(tema: Tema): Escaner = when (tema) {
    Tema.GRAFITO -> Grafito
    Tema.ALUMINIO -> Aluminio
    Tema.ACERO -> Acero
}

private val LocalEscaner = staticCompositionLocalOf { Grafito }

/** Tokens del tema activo. */
val MaterialTheme.escaner: Escaner
    @Composable @ReadOnlyComposable
    get() = LocalEscaner.current

/** Los componentes de Material 3 toman sus colores de los mismos tokens. */
private fun esquemaDe(e: Escaner): ColorScheme {
    val suave = lerp(e.panel, e.enlace, if (e.oscuro) 0.18f else 0.14f)
    return (if (e.oscuro) darkColorScheme() else lightColorScheme()).copy(
        primary = e.enlace,
        onPrimary = e.accionTexto,
        primaryContainer = suave,
        onPrimaryContainer = e.texto,
        secondary = e.rotulo,
        onSecondary = e.panel,
        secondaryContainer = suave,
        onSecondaryContainer = e.enlace,
        tertiary = e.ledRx,
        onTertiary = e.panel,
        tertiaryContainer = lerp(e.panel, e.ledRx, 0.18f),
        onTertiaryContainer = e.texto,
        background = e.chasisBajo,
        onBackground = e.texto,
        surface = e.chasisBajo,
        onSurface = e.texto,
        // Distinto de `panel`: si coincidieran, Material daría a su texto el color de rótulo.
        surfaceVariant = lerp(e.panel, e.borde, 0.25f),
        onSurfaceVariant = e.rotulo,
        surfaceTint = Color.Transparent,
        surfaceBright = e.panel,
        surfaceDim = e.chasisBajo,
        surfaceContainerLowest = e.campo,
        surfaceContainerLow = e.panel,
        surfaceContainer = e.panel,
        surfaceContainerHigh = e.panel,
        surfaceContainerHighest = e.teclaBaja,
        inverseSurface = e.lcdFondo,
        inverseOnSurface = e.lcdOn,
        inversePrimary = e.lcdOn,
        outline = e.borde,
        outlineVariant = e.borde,
        error = e.error,
        onError = if (e.oscuro) Color(0xFF3A120A) else Color.White,
        errorContainer = lerp(e.panel, e.error, 0.2f),
        onErrorContainer = e.texto,
    )
}

private val Formas = Shapes(
    extraSmall = RoundedCornerShape(4.dp),
    small = RoundedCornerShape(6.dp),
    medium = RoundedCornerShape(8.dp),
    large = RoundedCornerShape(12.dp),
    extraLarge = RoundedCornerShape(16.dp),
)

private fun tipografiaDe(fuente: FontFamily): Typography {
    val b = Typography()
    fun TextStyle.con(peso: FontWeight = FontWeight.Normal) = copy(fontFamily = fuente, fontWeight = peso, letterSpacing = 0.sp)
    val destacado = FontWeight.SemiBold
    return Typography(
        displayLarge = b.displayLarge.con(), displayMedium = b.displayMedium.con(), displaySmall = b.displaySmall.con(),
        headlineLarge = b.headlineLarge.con(destacado), headlineMedium = b.headlineMedium.con(destacado), headlineSmall = b.headlineSmall.con(destacado),
        titleLarge = b.titleLarge.con(destacado), titleMedium = b.titleMedium.con(destacado), titleSmall = b.titleSmall.con(destacado),
        bodyLarge = b.bodyLarge.con(), bodyMedium = b.bodyMedium.con(), bodySmall = b.bodySmall.con(),
        labelLarge = b.labelLarge.con(destacado), labelMedium = b.labelMedium.con(FontWeight.Medium), labelSmall = b.labelSmall.con(FontWeight.Medium),
    )
}

/** Frecuencias y totales: fuente estrecha del tema con cifras de ancho fijo. */
@Composable
@ReadOnlyComposable
fun estiloCifras(tamano: Int, peso: FontWeight = FontWeight.SemiBold) = TextStyle(
    fontFamily = MaterialTheme.escaner.fuenteCifras,
    fontWeight = peso,
    fontSize = tamano.sp,
    lineHeight = (tamano * 1.2f).sp,
    fontFeatureSettings = "tnum",
)

@Composable
fun RadioescuchaTheme(tema: Tema = Tema.POR_DEFECTO, contenido: @Composable () -> Unit) {
    val vista = LocalView.current
    val escaner = escanerDe(tema)
    if (!vista.isInEditMode) {
        SideEffect {
            val ventana = (vista.context as Activity).window
            WindowCompat.getInsetsController(ventana, vista).apply {
                isAppearanceLightStatusBars = !escaner.oscuro
                isAppearanceLightNavigationBars = !escaner.oscuro
            }
        }
    }
    TokensDeTema(escaner, contenido)
}

/** Aplica un tema a una parte de la pantalla (p. ej. las muestras del perfil). */
@Composable
fun TokensDeTema(escaner: Escaner, contenido: @Composable () -> Unit) {
    val esquema = remember(escaner) { esquemaDe(escaner) }
    val tipografia = remember(escaner) { tipografiaDe(escaner.fuente) }
    CompositionLocalProvider(LocalEscaner provides escaner) {
        MaterialTheme(colorScheme = esquema, typography = tipografia, shapes = Formas, content = contenido)
    }
}
