package com.example.ios.detentsheet // REPLACE_ME

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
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
import kotlinx.coroutines.launch

object DetentSpec {
    const val mediumFraction = 0.5f
    const val largeTopGapDp = 54
    const val grabberWidthDp = 36
    const val grabberHeightDp = 5
    const val grabberTopDp = 5
    const val sheetCornerDp = 38
    const val backgroundScale = 0.92f
    const val backgroundCornerDp = 12
    const val scrimAlpha = 0.2f
    const val flingVelocityDpPerSec = 800f
    const val projectionMs = 150f
    const val damping = 1f
    const val stiffness = 400f
}

enum class Detent { Medium, Large }

/** Page behind, sheet on top. Progress p: 0 = medium, 1 = large. */
@Composable
fun DetentSheet(
    page: @Composable () -> Unit,
    sheet: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    initialDetent: Detent = Detent.Medium,
) {
    val scope = rememberCoroutineScope()
    val p = remember { Animatable(if (initialDetent == Detent.Large) 1f else 0f) }
    val density = LocalDensity.current

    BoxWithConstraints(modifier.fillMaxSize().background(Color.Black)) {
        val totalPx = with(density) { maxHeight.toPx() }
        val largeH = totalPx - with(density) { DetentSpec.largeTopGapDp.dp.toPx() }
        val mediumH = totalPx * DetentSpec.mediumFraction
        val travelPx = largeH - mediumH
        val flingPx = with(density) { DetentSpec.flingVelocityDpPerSec.dp.toPx() }

        // Presenting page: only reacts above medium.
        Box(
            Modifier.fillMaxSize().graphicsLayer {
                val s = 1f + (DetentSpec.backgroundScale - 1f) * p.value
                scaleX = s; scaleY = s
                shape = RoundedCornerShape((DetentSpec.backgroundCornerDp * p.value).dp)
                clip = true
            }
        ) {
            page()
            Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = DetentSpec.scrimAlpha * p.value)))
        }

        val dragState = rememberDraggableState { dy ->
            // dragging up (negative dy) increases progress; 1:1 with finger, rubber-band not modeled
            scope.launch { p.snapTo((p.value - dy / travelPx).coerceIn(0f, 1f)) }
        }

        Column(
            Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .height(with(density) { largeH.toDp() })
                .graphicsLayer { translationY = (1f - p.value) * travelPx }
                .clip(RoundedCornerShape(topStart = DetentSpec.sheetCornerDp.dp, topEnd = DetentSpec.sheetCornerDp.dp))
                .background(Color(0xFFF6F5F3))
                .draggable(
                    state = dragState,
                    orientation = Orientation.Vertical,
                    onDragStopped = { v ->
                        // v: px/s, negative = upward
                        val projected = p.value - (v * DetentSpec.projectionMs / 1000f) / travelPx
                        val target = when {
                            v < -flingPx -> 1f
                            v > flingPx -> 0f
                            projected > 0.5f -> 1f
                            else -> 0f
                        }
                        scope.launch {
                            p.animateTo(target, spring(DetentSpec.damping, DetentSpec.stiffness), initialVelocity = -v / travelPx)
                        }
                    },
                ),
        ) {
            Box(
                Modifier
                    .padding(top = DetentSpec.grabberTopDp.dp)
                    .align(Alignment.CenterHorizontally)
                    .size(DetentSpec.grabberWidthDp.dp, DetentSpec.grabberHeightDp.dp)
                    .clip(RoundedCornerShape(50))
                    .background(Color(0x33000000))
                    .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) {
                        scope.launch { p.animateTo(if (p.value > 0.5f) 0f else 1f, spring(DetentSpec.damping, DetentSpec.stiffness)) }
                    }
            )
            // Keep content visible at medium: bottom padding equals hidden part.
            Box(Modifier.fillMaxSize().padding(bottom = with(density) { (travelPx * (1f - p.value)).toDp() })) { sheet() }
        }
    }
}
