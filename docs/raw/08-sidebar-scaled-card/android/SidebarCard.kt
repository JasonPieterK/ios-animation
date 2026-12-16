package com.example.ios.sidebarcard // REPLACE_ME

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import androidx.compose.ui.util.lerp
import kotlinx.coroutines.launch

object SidebarCardSpec {
    const val pageOffsetFraction = 0.83f   // page left edge rests at 83% of width
    const val pageScale = 0.91f            // page shrinks to 91% (centered vertically, anchored left)
    val pageCorner = 32.dp
    val borderWidth = 1.dp
    val borderColor = Color(0x1FFFFFFF)    // hairline for dark themes; use a dark hairline on light themes
    const val contentFadeStart = 0.35f     // sidebar list fades in after 35% progress
    val contentSlide = 40.dp               // sidebar list drifts in from the left
    const val damping = 1f
    const val stiffness = 420f
    const val flingVelocityDp = 1200f
}

@Stable
class SidebarCardState {
    internal val p = Animatable(0f) // 0 closed, 1 open
    val isOpen get() = p.value > 0.5f
    suspend fun open(v: Float = 0f) { p.animateTo(1f, spring(SidebarCardSpec.damping, SidebarCardSpec.stiffness), v) }
    suspend fun close(v: Float = 0f) { p.animateTo(0f, spring(SidebarCardSpec.damping, SidebarCardSpec.stiffness), v) }
}

@Composable fun rememberSidebarCardState() = remember { SidebarCardState() }

/**
 * Page becomes a rounded, slightly smaller card and slides right, revealing the sidebar behind it.
 * [sidebarHeader] stays put (logo/title). [sidebarContent] fades and drifts in.
 * Tap the card, drag it, or press back to close.
 */
@Composable
fun SidebarCardHost(
    state: SidebarCardState,
    sidebarHeader: @Composable () -> Unit,
    sidebarContent: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    sidebarColor: Color = Color.Black,
    pageColor: Color = Color(0xFF111111),
    page: @Composable () -> Unit,
) {
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current.density
    BackHandler(enabled = state.p.value > 0.01f) { scope.launch { state.close() } }

    BoxWithConstraints(modifier.fillMaxSize().background(sidebarColor)) {
        val w = constraints.maxWidth.toFloat()
        val travel = w * SidebarCardSpec.pageOffsetFraction
        val p = state.p.value.coerceIn(0f, 1f)

        // Sidebar
        Box(Modifier.fillMaxSize()) {
            sidebarHeader()
            Box(
                Modifier.fillMaxSize().graphicsLayer {
                    alpha = ((p - SidebarCardSpec.contentFadeStart) / (1f - SidebarCardSpec.contentFadeStart)).coerceIn(0f, 1f)
                    translationX = -SidebarCardSpec.contentSlide.toPx() * (1f - p)
                }
            ) { sidebarContent() }
        }

        // Page card
        val shape = RoundedCornerShape(SidebarCardSpec.pageCorner * p)
        Box(
            Modifier.fillMaxSize()
                .graphicsLayer {
                    translationX = p * travel
                    val s = lerp(1f, SidebarCardSpec.pageScale, p)
                    scaleX = s; scaleY = s
                    transformOrigin = TransformOrigin(0f, 0.5f)
                    this.shape = shape; clip = true
                }
                .background(pageColor, shape)
                .then(if (p > 0.001f) Modifier.border(SidebarCardSpec.borderWidth, SidebarCardSpec.borderColor, shape) else Modifier)
                .draggable(
                    orientation = Orientation.Horizontal,
                    state = rememberDraggableState { dx -> scope.launch { state.p.snapTo((state.p.value + dx / travel).coerceIn(0f, 1f)) } },
                    onDragStopped = { v ->
                        if (v > SidebarCardSpec.flingVelocityDp * density || (state.p.value > 0.5f && v > -SidebarCardSpec.flingVelocityDp * density)) state.open(v / travel) else state.close(v / travel)
                    },
                )
        ) {
            page()
            if (p > 0.5f) Box(Modifier.fillMaxSize().clickable(indication = null, interactionSource = remember { MutableInteractionSource() }) { scope.launch { state.close() } })
        }
    }
}
