package com.example.ios.push // REPLACE_ME

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

/** iOS push: detail slides in from right; root moves left 30% and dims. Edge-swipe or back = pop. */
@Composable
fun PushNavigation(
    pushed: Boolean,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    root: @Composable () -> Unit,
    detail: @Composable () -> Unit,
) {
    val p = remember { Animatable(0f) } // 0 = root, 1 = detail
    val scope = rememberCoroutineScope()
    LaunchedEffect(pushed) { p.animateTo(if (pushed) 1f else 0f, spring(dampingRatio = 1f, stiffness = 380f)) }
    BackHandler(enabled = pushed) { onBack() }

    BoxWithConstraints(modifier.fillMaxSize().background(Color.Black)) {
        val w = constraints.maxWidth.toFloat()
        Box(Modifier.fillMaxSize().graphicsLayer { translationX = -0.30f * w * p.value }) {
            root()
            Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.12f * p.value)))
        }
        if (p.value > 0.001f) {
            val moving = p.value < 0.999f
            val shape = if (moving) RoundedCornerShape(topStart = 40.dp, bottomStart = 40.dp) else RoundedCornerShape(0.dp)
            Box(
                Modifier.fillMaxSize()
                    .graphicsLayer { translationX = (1f - p.value) * w }
                    .then(if (moving) Modifier.shadow(12.dp, shape) else Modifier)
                    .background(Color(0xFFFBFAF8), shape)
            ) { detail() }
            // Left-edge swipe-back strip
            Box(
                Modifier.align(Alignment.CenterStart).fillMaxHeight().width(20.dp).draggable(
                    orientation = Orientation.Horizontal,
                    state = rememberDraggableState { dx -> scope.launch { p.snapTo((p.value - dx / w).coerceIn(0f, 1f)) } },
                    onDragStopped = { v ->
                        if (p.value < 0.5f || v > 1500f) onBack()
                        else scope.launch { p.animateTo(1f, spring(1f, 380f)) }
                    },
                )
            )
        }
    }
}
