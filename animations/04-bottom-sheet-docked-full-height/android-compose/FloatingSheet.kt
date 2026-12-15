package com.example.floatingsheet.ui // REPLACE_ME

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.util.lerp
import kotlinx.coroutines.launch

/**
 * One style = one look. Mirror of sheet-motion.json.
 * - Scaled: page behind shrinks + rounds (Settings look).
 * - Inset:  page stays put, only dims; shorter card, keyboard hides (Usage look).
 */
data class SheetStyle(
    val sideInset: Dp,
    val bottomInset: Dp,
    val corner: Dp,
    val heightFraction: Float,
    val backgroundScale: Float,
    val backgroundCorner: Dp,
    val scrimAlpha: Float,
    val dampingRatio: Float,
    val stiffness: Float,
    val hideKeyboard: Boolean,
    val dismissFraction: Float = 0.4f,
    val dismissVelocityDp: Float = 700f,
    val behindColor: Color = Color.Black,
    val sheetColor: Color = Color(0xFFF6F5F3),
) {
    companion object {
        val Scaled = SheetStyle(8.dp, 8.dp, 36.dp, 0.88f, 0.92f, 36.dp, 0.35f, 0.86f, 380f, false)
        val Inset = SheetStyle(8.dp, 4.dp, 36.dp, 0.50f, 1f, 0.dp, 0.25f, 0.88f, 420f, true)
        /** Edge-to-edge sheet: touches left, right, bottom. Only top corners round. */
        val Docked = SheetStyle(0.dp, 0.dp, 40.dp, 0.92f, 1f, 0.dp, 0.25f, 0.90f, 450f, false)
    }
}

/** hidden: 1f = off-screen, 0f = fully open. */
@Stable
class FloatingSheetState(internal val style: SheetStyle) {
    internal val hidden = Animatable(1f)
    var target by mutableStateOf(false); private set
    val isShown: Boolean get() = hidden.value < 1f

    private fun spec() = spring<Float>(style.dampingRatio, style.stiffness, 0.001f)
    suspend fun show(velocity: Float = 0f) { target = true; hidden.animateTo(0f, spec(), velocity) }
    suspend fun hide(velocity: Float = 0f) { target = false; hidden.animateTo(1f, spec(), velocity) }
}

@Composable
fun rememberFloatingSheetState(style: SheetStyle = SheetStyle.Scaled) =
    remember(style) { FloatingSheetState(style) }

/** Wrap your screen. [content] = page behind. [sheet] = card content. */
@Composable
fun FloatingSheetHost(
    state: FloatingSheetState,
    sheet: @Composable ColumnScope.() -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    val st = state.style
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    val keyboard = LocalSoftwareKeyboardController.current
    var sheetHeightPx by remember { mutableIntStateOf(0) }
    var keyboardHiddenByUs by remember { mutableStateOf(false) }
    val docked = st.sideInset == 0.dp && st.bottomInset == 0.dp
    val sheetShape = if (docked) RoundedCornerShape(topStart = st.corner, topEnd = st.corner) else RoundedCornerShape(st.corner)
    val travel = (sheetHeightPx + with(density) { st.bottomInset.toPx() }).coerceAtLeast(1f)
    val p = 1f - state.hidden.value

    BackHandler(enabled = state.target) { scope.launch { state.hide() } }

    // Keyboard: hide when sheet opens, bring back when it closes.
    LaunchedEffect(state.target) {
        if (!st.hideKeyboard) return@LaunchedEffect
        if (state.target) { keyboard?.hide(); keyboardHiddenByUs = true }
        else if (keyboardHiddenByUs) { keyboard?.show(); keyboardHiddenByUs = false }
    }

    Box(modifier.fillMaxSize().background(st.behindColor)) {
        Box(
            Modifier.fillMaxSize().graphicsLayer {
                val s = lerp(1f, st.backgroundScale, p)
                scaleX = s; scaleY = s
                if (st.backgroundCorner > 0.dp) {
                    shape = RoundedCornerShape(st.backgroundCorner.toPx() * p); clip = true
                }
            }
        ) {
            content()
            if (state.isShown) {
                Box(
                    Modifier.fillMaxSize()
                        .background(Color.Black.copy(alpha = st.scrimAlpha * p))
                        .pointerInput(Unit) { detectTapGestures { scope.launch { state.hide() } } }
                )
            }
        }

        if (state.isShown) {
            Column(
                Modifier
                    .align(Alignment.BottomCenter)
                    .padding(horizontal = st.sideInset)
                    .padding(bottom = st.bottomInset)
                    .fillMaxWidth()
                    .fillMaxHeight(st.heightFraction)
                    .onSizeChanged { sheetHeightPx = it.height }
                    .graphicsLayer { translationY = state.hidden.value * travel }
                    .shadow(if (docked) 0.dp else 24.dp, sheetShape, clip = false)
                    .background(st.sheetColor, sheetShape)
                    .draggable(
                        orientation = Orientation.Vertical,
                        state = rememberDraggableState { dy ->
                            scope.launch { state.hidden.snapTo((state.hidden.value + dy / travel).coerceIn(0f, 1f)) }
                        },
                        onDragStopped = { v ->
                            val vDp = v / density.density
                            if (vDp > st.dismissVelocityDp || (state.hidden.value > st.dismissFraction && vDp > -st.dismissVelocityDp))
                                state.hide(v / travel) else state.show(v / travel)
                        },
                    ),
                content = {
                    Box(
                        Modifier.align(Alignment.CenterHorizontally).padding(top = 8.dp)
                            .size(36.dp, 5.dp).background(Color(0x33000000), RoundedCornerShape(50))
                    )
                    sheet()
                },
            )
        }
    }
}

/** Header row: round close button left, centered title, [trailing] actions right. */
@Composable
fun SheetHeader(
    title: String,
    onClose: () -> Unit,
    modifier: Modifier = Modifier,
    trailing: @Composable RowScope.() -> Unit = {},
) {
    Box(modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp).height(44.dp)) {
        Box(
            Modifier.align(Alignment.CenterStart).size(36.dp)
                .background(Color.White, RoundedCornerShape(50)).clickable(onClick = onClose),
            contentAlignment = Alignment.Center,
        ) { Icon(Icons.Default.Close, "Close", Modifier.size(18.dp)) }
        Text(title, Modifier.align(Alignment.Center), fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
        Row(Modifier.align(Alignment.CenterEnd), horizontalArrangement = Arrangement.spacedBy(8.dp), content = trailing)
    }
}

/** White rounded group, like the cards inside both sheets. */
@Composable
fun SheetCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp)
            .background(Color.White, RoundedCornerShape(20.dp)).padding(16.dp),
        content = content,
    )
}
