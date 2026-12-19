package com.example.ios.tabbar // REPLACE_ME

import android.os.Build
import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.LinearOutSlowInEasing
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlurEffect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.clipPath
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

object TabBarGrowsIntoMenuSpec {
    const val barHeightDp = 62
    const val barInsetDp = 28
    const val bottomInsetDp = 25
    const val panelInsetDp = 16
    const val panelHeightDp = 420
    const val cornerDp = 30            // same radius for bar and panel
    const val fabDp = 45
    const val fabScaleOpen = 1.1f
    const val fabInsetClosedDp = 9     // estimated
    const val fabInsetOpenDp = 6       // estimated
    const val fabRotateDeg = 45f
    const val tabsFadeDelayMs = 30
    const val tabsFadeMs = 100
    const val scrimAlpha = 0.285f
    const val backdropBlurDp = 6       // estimated
    const val itemsStartMs = 250L
    const val itemStaggerMs = 67L
    const val itemFadeMs = 70
    const val damping = 1f
    const val stiffness = 86f
}

/** One progress value: 0 = bar, 1 = full menu (overshoots to about 1.09). Time-based spring. Rows fade on timers after it. */
@Stable
class TabBarGrowsIntoMenuState(private val rows: Int = 4) {
    val progress = Animatable(0f)
    val items = List(rows) { Animatable(0f) }
    var isOpen by mutableStateOf(false); private set

    suspend fun open() { coroutineScope {
        if (isOpen) return@coroutineScope
        isOpen = true
        val s = TabBarGrowsIntoMenuSpec
        items.forEachIndexed { i, a ->
            launch { delay(s.itemsStartMs + i * s.itemStaggerMs); if (isOpen) a.animateTo(1f, tween(s.itemFadeMs, easing = LinearOutSlowInEasing)) }
        }
        progress.animateTo(1f, spring(s.damping, s.stiffness))
    } }

    suspend fun close() { coroutineScope {
        if (!isOpen) return@coroutineScope
        isOpen = false
        items.forEach { a -> launch { a.animateTo(0f, tween(60, easing = LinearOutSlowInEasing)) } }   // close timing not in the clip: rows leave fast
        progress.animateTo(0f, spring(TabBarGrowsIntoMenuSpec.damping, TabBarGrowsIntoMenuSpec.stiffness))
    } }
}

@Composable
fun rememberTabBarGrowsIntoMenuState(rows: Int = 4) = remember { TabBarGrowsIntoMenuState(rows) }

/** Put on the page behind the bar: it blurs (Android 12+) while the menu opens. The dim is drawn by the component. */
fun Modifier.menuBackdrop(state: TabBarGrowsIntoMenuState): Modifier = graphicsLayer {
    val r = TabBarGrowsIntoMenuSpec.backdropBlurDp.dp.toPx() * state.progress.value.coerceIn(0f, 1f)
    if (Build.VERSION.SDK_INT >= 31 && r > 0.5f) renderEffect = BlurEffect(r, r, TileMode.Clamp)
}

/**
 * Bar that grows into a menu. Place it in a Box that fills the screen (it fills the screen itself to catch outside taps).
 * Panel size is only drawn (drawBehind + clip), nothing is measured per frame; content is moved with graphicsLayer.
 */
@Composable
fun TabBarGrowsIntoMenu(
    state: TabBarGrowsIntoMenuState,
    tabCount: Int,
    tabs: @Composable (Int) -> Unit,
    items: List<String>,
    onItem: (Int) -> Unit,
    modifier: Modifier = Modifier,
    surfaceColor: Color = Color(0xFF1E4C36),
    fabColor: Color = Color(0xFFE5583B),
    contentColor: Color = Color.White,
    sectionLabel: String = "CREATE",
    onFabTap: (() -> Unit)? = null,
) {
    val s = TabBarGrowsIntoMenuSpec
    val scope = rememberCoroutineScope()
    val p = state.progress
    BackHandler(enabled = state.isOpen) { scope.launch { state.close() } }

    BoxWithConstraints(modifier.fillMaxSize()) {
        // scrim: dim follows progress; catches taps outside while open
        Box(
            Modifier
                .fillMaxSize()
                .drawBehind { drawRect(Color.Black.copy(alpha = s.scrimAlpha * p.value.coerceIn(0f, 1f))) }
                .then(
                    if (state.isOpen) Modifier.clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { scope.launch { state.close() } }
                    else Modifier
                )
        )
        val barW = maxWidth - (s.barInsetDp * 2).dp
        val panelW = maxWidth - (s.panelInsetDp * 2).dp
        // Container is the final panel size; the visible surface is a rect that grows from the bar rect.
        Box(
            Modifier
                .align(Alignment.BottomCenter)
                .padding(bottom = s.bottomInsetDp.dp)
                .width(panelW)
                .height(s.panelHeightDp.dp)
                .drawWithContent {
                    val t = p.value
                    val barWpx = barW.toPx()
                    val wNow = barWpx + (size.width - barWpx) * t
                    val hNow = s.barHeightDp.dp.toPx() + (size.height - s.barHeightDp.dp.toPx()) * t
                    val left = (size.width - wNow) / 2f
                    val top = size.height - hNow
                    val r = s.cornerDp.dp.toPx().coerceAtMost(minOf(wNow, hNow) / 2f)
                    val path = Path().apply { addRoundRect(RoundRect(left, top, left + wNow, size.height, CornerRadius(r, r))) }
                    drawPath(path, surfaceColor)
                    clipPath(path) { this@drawWithContent.drawContent() }
                }
        ) {
            // Menu rows: anchored to the panel top, so they ride with the top edge (including the overshoot).
            Column(
                Modifier
                    .fillMaxWidth()
                    .padding(top = 18.dp, start = 20.dp, end = 20.dp)
                    .graphicsLayer {
                        translationY = (p.value - 1f) * (s.panelHeightDp - s.barHeightDp).dp.toPx() * -1f
                    }
            ) {
                Text(
                    sectionLabel,
                    style = TextStyle(fontSize = 10.sp, color = contentColor.copy(alpha = 0.5f), letterSpacing = 1.5.sp),
                    modifier = Modifier.graphicsLayer { alpha = ((p.value - 0.6f) / 0.3f).coerceIn(0f, 1f) },
                )
                Spacer(Modifier.height(10.dp))
                items.forEachIndexed { i, label ->
                    val a = state.items.getOrNull(i)
                    Row(
                        Modifier
                            .fillMaxWidth()
                            .height(69.dp)
                            .graphicsLayer {
                                val v = a?.value ?: 0f
                                alpha = v
                                if (Build.VERSION.SDK_INT >= 31 && v < 0.99f) {
                                    val b = s.backdropBlurDp.dp.toPx() * 0.67f * (1f - v)
                                    if (b > 0.5f) renderEffect = BlurEffect(b, b, TileMode.Decal)
                                }
                            }
                            .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null, enabled = state.isOpen) { onItem(i) },
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                    ) {
                        Box(Modifier.size(36.dp).background(contentColor.copy(alpha = 0.12f), RoundedCornerShape(10.dp)))
                        Text(label, style = TextStyle(fontSize = 15.sp, color = contentColor))
                    }
                }
            }
            // Tabs: fade out first, laid out where the bar is.
            Row(
                Modifier
                    .align(Alignment.BottomCenter)
                    .width(barW)
                    .height(s.barHeightDp.dp)
                    .padding(end = (s.fabDp + s.fabInsetClosedDp).dp)
                    .graphicsLayer {
                        // tabs are gone by about 130 ms (progress about 0.25)
                        alpha = (1f - ((p.value - 0.03f) / 0.2f)).coerceIn(0f, 1f)
                    },
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically,
            ) { repeat(tabCount) { tabs(it) } }
            // Action button: stays in the bottom-right corner of the growing surface.
            Box(
                Modifier
                    .align(Alignment.BottomEnd)
                    .graphicsLayer {
                        val t = p.value.coerceIn(0f, 1f)
                        val barInset = (panelW - barW) / 2
                        val inset = s.fabInsetClosedDp + (s.fabInsetOpenDp - s.fabInsetClosedDp) * t
                        // closed: right edge sits fabInset inside the bar (bar is narrower than the container by barInset on each side)
                        translationX = -((barInset.toPx()) * (1f - p.value)) - inset.dp.toPx()
                        translationY = -inset.dp.toPx()
                        val sc = 1f + (s.fabScaleOpen - 1f) * t
                        scaleX = sc; scaleY = sc
                    }
                    .size(s.fabDp.dp)
                    .background(fabColor, CircleShape)
                    .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) {
                        onFabTap?.invoke() ?: run { scope.launch { if (state.isOpen) state.close() else state.open() } }
                    },
                contentAlignment = Alignment.Center,
            ) {
                // Placeholder plus glyph: replace with the app's icon. Rotates 45 deg late in the opening (plus becomes cross).
                Box(
                    Modifier
                        .size(18.dp)
                        .graphicsLayer { rotationZ = s.fabRotateDeg * ((p.value - 0.55f) / 0.4f).coerceIn(0f, 1f) }
                        .drawBehind {
                            val w = 2.dp.toPx()
                            drawRect(Color.White, Offset(0f, size.height / 2 - w / 2), Size(size.width, w))
                            drawRect(Color.White, Offset(size.width / 2 - w / 2, 0f), Size(w, size.height))
                        }
                )
            }
        }
    }
}
