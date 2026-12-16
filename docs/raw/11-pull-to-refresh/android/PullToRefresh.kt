package com.example.ios.pulltorefresh // REPLACE_ME

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Velocity
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

object PullSpec {
    const val dragResistance = 0.5f
    const val thresholdDp = 80f
    const val holdOffsetDp = 60f
    const val maxPullDp = 160f
    const val spinnerDp = 20f
    const val spinnerStrokeDp = 2.5f
    const val spinnerPeriodMs = 1000
    const val damping = 1f
    const val stiffness = 300f
}

/** Rubber-band pull-to-refresh. Wrap any scrollable. refreshing is driven by the caller. */
@Composable
fun PullToRefreshBox(
    refreshing: Boolean,
    onRefresh: () -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    val thresholdPx = with(density) { PullSpec.thresholdDp.dp.toPx() }
    val holdPx = with(density) { PullSpec.holdOffsetDp.dp.toPx() }
    val maxPx = with(density) { PullSpec.maxPullDp.dp.toPx() }
    val offset = remember { Animatable(0f) } // px content has moved down
    val currentRefreshing by rememberUpdatedState(refreshing)
    val currentOnRefresh by rememberUpdatedState(onRefresh)
    val springSpec = spring<Float>(PullSpec.damping, PullSpec.stiffness)

    LaunchedEffect(refreshing) {
        if (refreshing) offset.animateTo(holdPx, springSpec) else offset.animateTo(0f, springSpec)
    }

    val connection = remember {
        object : NestedScrollConnection {
            override fun onPreScroll(available: Offset, source: NestedScrollSource): Offset {
                // Pulling back up while the content is pulled down consumes the scroll first.
                if (source == NestedScrollSource.UserInput && available.y < 0 && offset.value > 0f && !currentRefreshing) {
                    val newOff = (offset.value + available.y * PullSpec.dragResistance).coerceAtLeast(0f)
                    val consumed = (newOff - offset.value) / PullSpec.dragResistance
                    scope.launch { offset.snapTo(newOff) }
                    return Offset(0f, consumed)
                }
                return Offset.Zero
            }

            override fun onPostScroll(consumed: Offset, available: Offset, source: NestedScrollSource): Offset {
                // Leftover downward drag means the list is at the top: move the content.
                if (source == NestedScrollSource.UserInput && available.y > 0 && !currentRefreshing) {
                    val newOff = (offset.value + available.y * PullSpec.dragResistance).coerceAtMost(maxPx)
                    scope.launch { offset.snapTo(newOff) }
                    return Offset(0f, available.y)
                }
                return Offset.Zero
            }

            override suspend fun onPreFling(available: Velocity): Velocity {
                if (currentRefreshing) return Velocity.Zero
                if (offset.value >= thresholdPx) currentOnRefresh()
                else offset.animateTo(0f, springSpec, initialVelocity = 0f)
                return Velocity.Zero
            }
        }
    }

    Box(modifier.fillMaxSize().nestedScroll(connection)) {
        // Spinner sits in the gap revealed above the content.
        val progress = (offset.value / thresholdPx).coerceIn(0f, 1f)
        val spin = rememberInfiniteTransition(label = "spin")
        val angle by spin.animateFloat(
            0f, 360f,
            infiniteRepeatable(tween(PullSpec.spinnerPeriodMs, easing = LinearEasing), RepeatMode.Restart),
            label = "angle",
        )
        Box(
            Modifier
                .align(Alignment.TopCenter)
                .size(PullSpec.spinnerDp.dp)
                .graphicsLayer {
                    translationY = offset.value / 2f - size.height / 2f
                    alpha = if (refreshing) 1f else progress
                    rotationZ = if (refreshing) angle else 0f
                },
        ) {
            Canvas(Modifier.fillMaxSize()) {
                val sw = PullSpec.spinnerStrokeDp.dp.toPx()
                drawArc(
                    color = Color(0xFF666666),
                    startAngle = -90f,
                    sweepAngle = if (refreshing) 270f else 270f * progress,
                    useCenter = false,
                    topLeft = Offset(sw / 2, sw / 2),
                    size = Size(size.width - sw, size.height - sw),
                    style = Stroke(sw, cap = StrokeCap.Round),
                )
            }
        }
        Box(Modifier.fillMaxSize().graphicsLayer { translationY = offset.value }) { content() }
    }
}
