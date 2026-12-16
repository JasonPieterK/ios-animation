package com.example.ios.rubberband // REPLACE_ME

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.exponentialDecay
import androidx.compose.animation.core.spring
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.unit.Constraints
import kotlin.math.abs
import kotlin.math.ln
import kotlin.math.pow
import kotlinx.coroutines.launch

object RubberSpec {
    const val rubberCoefficient = 0.55f
    const val decelerationNormal = 0.998f      // per millisecond
    const val decelerationFast = 0.99f
    const val maxOverscrollFractionOfView = 1.0f
    const val stopVelocityDpPerSec = 10
    const val damping = 0.9f
    const val stiffness = 250f
}

/** Distance x dragged past the edge -> displayed offset. d is the view length. */
fun rubberBand(x: Float, d: Float, c: Float = RubberSpec.rubberCoefficient): Float {
    if (x <= 0f || d <= 0f) return 0f
    return (1f - 1f / (x * c / d + 1f)) * d
}

/** Inverse of rubberBand, so a finger can resume from a displayed offset. */
fun rubberBandInverse(b: Float, d: Float, c: Float = RubberSpec.rubberCoefficient): Float {
    val r = (b / d).coerceIn(0f, 0.999f)
    return d * (1f / (1f - r) - 1f) / c
}

/**
 * Content column with manual scroll plus rubber band at both ends.
 * Scroll position `pos` (px) is 0..max. Outside that range the displayed overshoot uses rubberBand.
 */
@Composable
fun RubberBandScroll(
    modifier: Modifier = Modifier,
    fast: Boolean = false,
    content: @Composable () -> Unit,
) {
    val scope = rememberCoroutineScope()
    var viewH by remember { mutableStateOf(1) }
    var contentH by remember { mutableStateOf(1) }
    val maxScroll = (contentH - viewH).coerceAtLeast(0).toFloat()
    // raw: unclamped finger-driven position. <0 or >max means past an edge.
    val raw = remember { Animatable(0f) }
    val rate = if (fast) RubberSpec.decelerationFast else RubberSpec.decelerationNormal
    // exponentialDecay frictionMultiplier: velocity decays as rate^t(ms). friction = -ln(rate)*1000 per second.
    val friction = (-ln(rate.toDouble()) * 1000.0).toFloat()
    val decay = remember(friction) { exponentialDecay<Float>(frictionMultiplier = friction / 4.2f) }

    fun displayed(r: Float, d: Float): Float = when {
        r < 0f -> rubberBand(-r, d)                // pulled down past top: content moves down (+)
        r > maxScroll -> -rubberBand(r - maxScroll, d)
        else -> -r + 0f
    }

    val dragState = rememberDraggableState { dy ->
        scope.launch {
            // finger moves down (dy>0) -> scroll position decreases
            val cur = raw.value
            val over = when { cur < 0f -> -cur; cur > maxScroll -> cur - maxScroll; else -> 0f }
            val resist = if (over > 0f) {
                // movement in overscroll is the derivative of the rubber curve
                val d = viewH.toFloat(); val c = RubberSpec.rubberCoefficient
                val k = 1f / (1f + over * c / d).pow(2)   // slope of curve at this point
                k
            } else 1f
            val inward = (cur < 0f && dy < 0f) || (cur > maxScroll && dy > 0f)
            raw.snapTo(cur - dy * if (inward) 1f else resist)
        }
    }

    Box(
        modifier.fillMaxSize()
            .onSizeChanged { viewH = it.height }
            .draggable(
                dragState, Orientation.Vertical,
                onDragStopped = { v ->
                    scope.launch {
                        val vel = -v
                        raw.updateBounds(null, null)
                        if (raw.value < 0f || raw.value > maxScroll) {
                            val target = raw.value.coerceIn(0f, maxScroll)
                            raw.animateTo(target, spring(RubberSpec.damping, RubberSpec.stiffness), vel)
                        } else {
                            // inertial scroll; if it passes an edge, spring back from the edge with leftover velocity
                            val res = raw.animateDecay(vel, decay) {
                                if ((value < 0f && velocity < 0f) || (value > maxScroll && velocity > 0f)) { /* continue into overshoot */ }
                            }
                            val target = raw.value.coerceIn(0f, maxScroll)
                            if (raw.value != target) raw.animateTo(target, spring(RubberSpec.damping, RubberSpec.stiffness), res.endState.velocity)
                        }
                    }
                },
            ),
    ) {
        Layout(
            content = content,
            modifier = Modifier.fillMaxWidth().graphicsLayer {
                translationY = displayed(raw.value, viewH.toFloat())
            },
        ) { measurables, c ->
            val ps = measurables.map { it.measure(Constraints(c.minWidth, c.maxWidth, 0, Constraints.Infinity)) }
            val h = ps.sumOf { it.height }
            contentH = h
            layout(c.maxWidth, h) { var y = 0; ps.forEach { it.placeRelative(0, y); y += it.height } }
        }
    }
}
