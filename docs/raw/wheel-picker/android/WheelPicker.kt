package com.example.ios.wheelpicker // REPLACE_ME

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
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

object WheelSpec {
    const val rowHeightDp = 34
    const val visibleRows = 5
    const val rowAngleDeg = 24f
    const val alphaFalloffPerRow = 0.28f
    const val cameraDistanceDp = 560f
    const val selectionCornerDp = 8
    const val flingProjectionMs = 250f
    const val damping = 1f
    const val stiffness = 300f
}

@Composable
fun WheelPicker(
    items: List<String>,
    selectedIndex: Int,
    onSelected: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    val rowPx = with(density) { WheelSpec.rowHeightDp.dp.toPx() }
    val pos = remember { Animatable(selectedIndex.toFloat()) } // fractional row index
    val last = items.lastIndex

    fun settle(target: Int, velocityRows: Float) {
        val t = target.coerceIn(0, last)
        scope.launch {
            pos.animateTo(t.toFloat(), spring(WheelSpec.damping, WheelSpec.stiffness), initialVelocity = velocityRows)
            onSelected(t)
        }
    }

    Box(
        modifier
            .fillMaxWidth()
            .height((WheelSpec.rowHeightDp * WheelSpec.visibleRows).dp)
            .clipToBounds()
            .draggable(
                orientation = Orientation.Vertical,
                state = rememberDraggableState { dy ->
                    scope.launch { pos.snapTo((pos.value - dy / rowPx).coerceIn(0f, last.toFloat())) }
                },
                onDragStarted = { scope.launch { pos.stop() } },
                onDragStopped = { v -> // px/s, positive = down
                    val vRows = -v / rowPx
                    val projected = pos.value + vRows * WheelSpec.flingProjectionMs / 1000f
                    settle(projected.roundToInt(), vRows)
                },
            ),
        contentAlignment = Alignment.Center,
    ) {
        // Flat selection band
        Box(
            Modifier
                .fillMaxWidth()
                .height(WheelSpec.rowHeightDp.dp)
                .padding(horizontal = 8.dp)
                .background(Color(0x14000000), RoundedCornerShape(WheelSpec.selectionCornerDp.dp))
        )
        val half = WheelSpec.visibleRows / 2 + 1
        val center = pos.value.roundToInt()
        for (i in (center - half)..(center + half)) {
            if (i !in 0..last) continue
            val d = i - pos.value // signed distance in rows
            val angle = (d * WheelSpec.rowAngleDeg).coerceIn(-90f, 90f)
            val rad = Math.toRadians(angle.toDouble())
            // Cylinder radius so that adjacent rows at the center are rowHeight apart.
            val radius = rowPx / Math.toRadians(WheelSpec.rowAngleDeg.toDouble()).toFloat()
            Box(
                Modifier
                    .fillMaxWidth()
                    .height(WheelSpec.rowHeightDp.dp)
                    .graphicsLayer {
                        translationY = (radius * sin(rad)).toFloat()
                        rotationX = -angle
                        cameraDistance = WheelSpec.cameraDistanceDp * density.density
                        val s = cos(rad).toFloat().coerceAtLeast(0.2f)
                        scaleX = s; scaleY = s
                        alpha = (1f - WheelSpec.alphaFalloffPerRow * abs(d)).coerceIn(0f, 1f)
                    }
                    .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { settle(i, 0f) },
                contentAlignment = Alignment.Center,
            ) {
                Text(items[i], style = TextStyle(fontSize = 20.sp, color = Color(0xFF222222)))
            }
        }
    }
}
