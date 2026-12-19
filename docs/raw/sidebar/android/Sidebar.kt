package com.example.ios.sidebar // REPLACE_ME

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

object SidebarSpec {
    const val pageOffsetFraction = 0.82f   // page rests at 82% of width when open
    const val sidebarParallax = 0.25f       // sidebar content starts 25% of width to the left
    const val sidebarDim = 0.20f            // dim on sidebar while closed-ish
    const val damping = 1f
    const val stiffness = 420f
}

@Stable
class SidebarState {
    internal val p = Animatable(0f) // 0 closed, 1 open
    val isOpen get() = p.value > 0.5f
    suspend fun open(v: Float = 0f) { p.animateTo(1f, spring(SidebarSpec.damping, SidebarSpec.stiffness), v) }
    suspend fun close(v: Float = 0f) { p.animateTo(0f, spring(SidebarSpec.damping, SidebarSpec.stiffness), v) }
}

@Composable fun rememberSidebarState() = remember { SidebarState() }

/** The page slides right and reveals the sidebar behind it. Tap page, drag, or back = close. */
@Composable
fun SidebarHost(
    state: SidebarState,
    sidebar: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    page: @Composable () -> Unit,
) {
    val scope = rememberCoroutineScope()
    BackHandler(enabled = state.p.value > 0.01f) { scope.launch { state.close() } }

    BoxWithConstraints(modifier.fillMaxSize().background(Color(0xFFF1F0ED))) {
        val w = constraints.maxWidth.toFloat()
        val travel = w * SidebarSpec.pageOffsetFraction
        val p = state.p.value

        // Sidebar: parallax in from the left, dimmed until fully revealed.
        Box(Modifier.fillMaxSize().graphicsLayer { translationX = -SidebarSpec.sidebarParallax * w * (1f - p) }) {
            sidebar()
            Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = SidebarSpec.sidebarDim * (1f - p))))
        }

        // Page on top.
        val shape = RoundedCornerShape(topStart = (40.dp * p.coerceIn(0f, 1f)), bottomStart = (40.dp * p.coerceIn(0f, 1f)))
        Box(
            Modifier.fillMaxSize()
                .graphicsLayer { translationX = p * travel }
                .then(if (p > 0.001f) Modifier.shadow(12.dp, shape) else Modifier)
                .background(Color(0xFFFBFAF8), shape)
                .draggable(
                    orientation = Orientation.Horizontal,
                    state = rememberDraggableState { dx -> scope.launch { state.p.snapTo((state.p.value + dx / travel).coerceIn(0f, 1f)) } },
                    onDragStopped = { v ->
                        if (v > 1200f || (state.p.value > 0.5f && v > -1200f)) state.open(v / travel) else state.close(v / travel)
                    },
                )
        ) {
            page()
            if (p > 0.5f) Box(Modifier.fillMaxSize().clickable(indication = null, interactionSource = remember { androidx.compose.foundation.interaction.MutableInteractionSource() }) { scope.launch { state.close() } })
        }
    }
}
