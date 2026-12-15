package com.example.ios.swipeactions // REPLACE_ME

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

object SwipeSpec {
    const val actionWidthDp = 76
    const val actionCount = 2
    const val openOffsetDp = 152
    const val snapFraction = 0.5f
    const val fullSwipeFraction = 0.6f
    const val flingVelocityDpPerSec = 800
    const val fullSwipeCollapseMs = 250
    const val rowHeightDp = 64
    const val damping = 0.9f
    const val stiffness = 500f
}

class SwipeAction(val label: String, val color: Color, val onTrigger: () -> Unit)

@Composable
fun SwipeActionRow(
    actions: List<SwipeAction>,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    val density = LocalDensity.current
    val scope = rememberCoroutineScope()
    val offset = remember { Animatable(0f) } // px, 0 closed, negative = open
    var widthPx by remember { mutableStateOf(1f) }
    val openPx = with(density) { (SwipeSpec.actionWidthDp * actions.size).dp.toPx() }
    val flingPx = with(density) { SwipeSpec.flingVelocityDpPerSec.dp.toPx() }
    val spec = spring<Float>(SwipeSpec.damping, SwipeSpec.stiffness)
    var committed by remember { mutableStateOf(false) }

    val drag = rememberDraggableState { dx ->
        scope.launch { offset.snapTo((offset.value + dx).coerceIn(-widthPx, 0f)) }
    }

    Box(modifier.fillMaxWidth().height(SwipeSpec.rowHeightDp.dp).onSizeChanged { widthPx = it.width.toFloat() }) {
        // actions: right aligned, share the revealed width equally; first action grows past open width
        Row(Modifier.matchParentSize()) {
            Spacer(Modifier.weight(1f))
            val revealed = -offset.value
            val extra = (revealed - openPx).coerceAtLeast(0f)
            actions.forEachIndexed { i, a ->
                val w = with(density) {
                    if (i == 0) (SwipeSpec.actionWidthDp.dp.toPx() + extra).toDp()
                    else (revealed.coerceAtMost(openPx) / actions.size).toDp()
                }
                Box(
                    Modifier.width(w).fillMaxHeight().background(a.color).clickable {
                        a.onTrigger(); scope.launch { offset.animateTo(0f, spec) }
                    },
                    contentAlignment = Alignment.Center,
                ) { if (w > 40.dp) Text(a.label, color = Color.White) }
            }
        }
        Box(
            Modifier.matchParentSize()
                .graphicsLayer { translationX = offset.value }
                .background(Color.White)
                .clickable(enabled = offset.value < -1f) { scope.launch { offset.animateTo(0f, spec) } }
                .draggable(
                    state = drag, orientation = Orientation.Horizontal,
                    onDragStopped = { v ->
                        scope.launch {
                            val x = -offset.value
                            when {
                                x >= widthPx * SwipeSpec.fullSwipeFraction -> {
                                    committed = true
                                    offset.animateTo(-widthPx, spec)
                                    actions.firstOrNull()?.onTrigger?.invoke()
                                }
                                v < -flingPx -> offset.animateTo(-openPx, spec, v)
                                v > flingPx -> offset.animateTo(0f, spec, v)
                                x > openPx * SwipeSpec.snapFraction -> offset.animateTo(-openPx, spec, v)
                                else -> offset.animateTo(0f, spec, v)
                            }
                        }
                    },
                ),
        ) { content() }
    }
}
