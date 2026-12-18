package com.example.ios.swipeback // REPLACE_ME

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.positionChange
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import kotlin.math.abs
import kotlinx.coroutines.launch

/**
 * Swipe back from ANYWHERE on the top screen.
 * One progress value: 0 = root visible, 1 = detail visible. Finger moves detail 1:1.
 * Underlay starts 27% of the width to the left and dims 25%.
 * Vertical drags are left to scrolling content (intent lock after 8 dp).
 * Keep fixed UI such as a bottom tab bar OUTSIDE this composable so it does not move.
 */
@Composable
fun SwipeBackAnywhere(
    open: Boolean,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    detailColor: Color = Color.White,
    root: @Composable () -> Unit,
    detail: @Composable () -> Unit,
) {
    val p = remember { Animatable(if (open) 1f else 0f) }
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    val spec = spring<Float>(dampingRatio = 1f, stiffness = 400f)

    LaunchedEffect(open) { p.animateTo(if (open) 1f else 0f, spec) } // interruptible
    BackHandler(enabled = open) { onBack() }

    BoxWithConstraints(modifier.fillMaxSize()) {
        val w = constraints.maxWidth.toFloat()
        val slop = with(density) { 8.dp.toPx() }
        val flingPx = with(density) { 800.dp.toPx() }

        // Underlay
        Box(Modifier.fillMaxSize().graphicsLayer { translationX = -0.27f * w * p.value }) {
            root()
            Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.25f * p.value)))
        }

        if (p.value > 0.001f) {
            val moving = p.value < 0.999f
            Box(
                Modifier.fillMaxSize()
                    .graphicsLayer { translationX = (1f - p.value) * w }
                    .then(if (moving) Modifier.shadow(24.dp, clip = false) else Modifier)
                    .background(detailColor)
                    .pointerInput(open) {
                        if (!open) return@pointerInput
                        awaitEachGesture {
                            val down = awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial)
                            val tracker = VelocityTracker().apply { addPosition(down.uptimeMillis, down.position) }
                            var dx = 0f; var dy = 0f; var locked = false
                            while (true) {
                                val ev = awaitPointerEvent(PointerEventPass.Initial)
                                val c = ev.changes.firstOrNull { it.id == down.id } ?: break
                                if (!c.pressed) break
                                tracker.addPosition(c.uptimeMillis, c.position)
                                val d = c.positionChange(); dx += d.x; dy += d.y
                                if (!locked) {
                                    if (abs(dx) + abs(dy) < slop) continue
                                    // Intent lock: only a clear right drag becomes swipe-back.
                                    if (dx > 0f && dx > 1.5f * abs(dy)) locked = true else return@awaitEachGesture
                                    scope.launch { p.stop() }
                                }
                                c.consume() // children (lists) stop scrolling
                                scope.launch { p.snapTo((p.value - d.x / w).coerceIn(0f, 1f)) }
                            }
                            if (locked) {
                                val vx = tracker.calculateVelocity().x // px/s, right = +
                                if (p.value < 0.5f || vx > flingPx) {
                                    onBack() // LaunchedEffect animates to 0 with the same spring
                                    scope.launch { p.animateTo(0f, spec, initialVelocity = -vx / w) }
                                } else scope.launch { p.animateTo(1f, spec, initialVelocity = -vx / w) }
                            }
                        }
                    }
            ) { detail() }
        }
    }
}
