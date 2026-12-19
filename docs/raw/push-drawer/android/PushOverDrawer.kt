package com.example.ios.pushover // REPLACE_ME

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.LinearOutSlowInEasing
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

object PushOverDrawerSpec {
    const val cardTranslateFraction = 0.566f // card centre moves this much of the width
    const val cardLeftFraction = 0.67f       // left edge of the card at rest (drag travel = this x width)
    const val cardScale = 0.87f
    const val cardRotateYDeg = 17.5f         // right edge nearer the viewer than the left edge
    const val cameraDistanceDp = 1125f
    const val cardCornerDp = 50f
    const val shadowDp = 24f                 // elevation shadow (Compose shadows are weaker than the measured blur)
    const val damping = 1f                // visible overshoot of about 9%
    const val stiffness = 90f
    const val closeDamping = 1f            // closing swings past rest: a visible wiggle
    const val closeStiffness = 120f
    const val itemDamping = 1f
    const val itemStiffness = 500f
    const val itemSlideDp = 40f
    const val headerDelayMs = 145L           // item(0) = header
    const val itemStartDelayMs = 200L        // item(1) = first row
    const val itemStaggerMs = 53L
    const val closeItemFadeMs = 120          // assumed
    const val edgeOpenZoneDp = 24f           // assumed: drag right from the left edge to open
    const val dismissFraction = 0.5f         // assumed
    const val dismissVelocityDpPerSec = 1200f // assumed
    const val maxItems = 12
}

/**
 * Push-over drawer. One progress value p: 0 = page full screen, 1 = page pushed right and turned away.
 * The page card springs with a visible overshoot (p reaches about 1.09 once).
 * Drawer items use a separate time-based stagger started when the drawer opens.
 *
 * drawer = { item -> ... } : call item(0) for the header, item(1..n) for the rows, and apply the result
 * to each element's Modifier, e.g. MenuRow(text, Modifier.then(item(1))).
 */
@Composable
fun PushOverDrawer(
    open: Boolean,
    onOpenChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    drawerColor: Color = Color(0xFF26222C),
    pageColor: Color = Color(0xFFF7F6F3),
    drawer: @Composable ColumnScope.(item: (Int) -> Modifier) -> Unit,
    content: @Composable () -> Unit,
) {
    val s = PushOverDrawerSpec
    val p = remember { Animatable(0f) }
    val items = remember { List(s.maxItems) { Animatable(0f) } }
    val scope = rememberCoroutineScope()
    val releaseVelocity = remember { floatArrayOf(0f) } // progress per second handed from a drag release to the spring
    val density = LocalDensity.current
    val pageSpring = spring<Float>(dampingRatio = s.damping, stiffness = s.stiffness)
    val closeSpring = spring<Float>(dampingRatio = s.closeDamping, stiffness = s.closeStiffness)
    val itemSpring = spring<Float>(dampingRatio = s.itemDamping, stiffness = s.itemStiffness)

    // Interruptible: a new target continues from the current value and velocity.
    LaunchedEffect(open) {
        coroutineScope {
            launch { p.animateTo(if (open) 1f else 0f, if (open) pageSpring else closeSpring, initialVelocity = releaseVelocity[0]); releaseVelocity[0] = 0f }
            items.forEachIndexed { i, a ->
                launch {
                    if (open) {
                        delay(if (i == 0) s.headerDelayMs else s.itemStartDelayMs + s.itemStaggerMs * (i - 1))
                        a.animateTo(1f, itemSpring)
                    } else a.animateTo(0f, tween(s.closeItemFadeMs, easing = LinearOutSlowInEasing))
                }
            }
        }
    }
    BackHandler(enabled = open) { onOpenChange(false) }

    BoxWithConstraints(modifier.fillMaxSize().background(drawerColor)) {
        val w = constraints.maxWidth.toFloat()
        val travel = s.cardLeftFraction * w

        val itemModifier: (Int) -> Modifier = { i ->
            Modifier.graphicsLayer {
                val v = items[i.coerceIn(0, s.maxItems - 1)].value
                alpha = v.coerceIn(0f, 1f)
                translationX = -s.itemSlideDp.dp.toPx() * (1f - v)
            }
        }
        Column(Modifier.fillMaxSize().statusBarsPadding().padding(start = 30.dp, top = 24.dp)) { drawer(itemModifier) }

        fun settle(velocityPxPerSec: Float) {
            val flingDp = s.dismissVelocityDpPerSec * density.density
            val close = velocityPxPerSec < -flingDp || (p.value < s.dismissFraction && velocityPxPerSec < flingDp)
            val v = velocityPxPerSec / travel
            if (close == open) { releaseVelocity[0] = v; onOpenChange(!close) } // state flips: the effect above plays the spring
            else scope.launch { p.animateTo(if (close) 0f else 1f, if (close) closeSpring else pageSpring, initialVelocity = v) } // snap back to the same state
        }
        val drag = rememberDraggableState { dx -> scope.launch { p.snapTo((p.value + dx / travel).coerceIn(0f, 1.1f)) } }

        // The page card. Rotation and scale about its centre, then translation. Only graphicsLayer changes per frame.
        Box(
            Modifier
                .fillMaxSize()
                .graphicsLayer {
                    val q = p.value
                    translationX = s.cardTranslateFraction * w * q
                    scaleX = 1f + (s.cardScale - 1f) * q
                    scaleY = scaleX
                    // Compose rotationY > 0 turns the LEFT edge away from the viewer. The measured card has a smaller
                    // left edge, so the value is positive. If your right edge looks smaller, flip the sign.
                    rotationY = s.cardRotateYDeg * q
                    cameraDistance = s.cameraDistanceDp * density.density
                    shadowElevation = s.shadowDp.dp.toPx() * q.coerceIn(0f, 1f)
                    shape = RoundedCornerShape((s.cardCornerDp * q.coerceIn(0f, 1.1f)).dp)
                    clip = true
                }
                .background(pageColor)
                .draggable(
                    enabled = open,
                    orientation = Orientation.Horizontal,
                    state = drag,
                    onDragStarted = { scope.launch { p.stop() } },
                    onDragStopped = { v -> settle(v) },
                )
        ) {
            content()
            // While open, the page is only a close target.
            if (open) Box(
                Modifier.fillMaxSize().clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { onOpenChange(false) }
            )
        }

        // Edge strip: drag right from the left edge to open (assumed, not in the clip).
        if (!open) Box(
            Modifier
                .align(Alignment.CenterStart)
                .fillMaxHeight()
                .width(s.edgeOpenZoneDp.dp)
                .draggable(
                    orientation = Orientation.Horizontal,
                    state = drag,
                    onDragStarted = { scope.launch { p.stop() } },
                    onDragStopped = { v -> settle(v) },
                )
        )
    }
}
