package com.example.ios.segmented // REPLACE_ME

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

object SegmentSpec {
    const val heightDp = 32f
    const val trackCornerDp = 9f
    const val pillInsetDp = 2f
    const val pillCornerDp = 7f
    const val pillPressedScale = 0.95f
    const val labelSp = 13f
    const val damping = 0.85f
    const val stiffness = 450f
    const val pressDamping = 0.8f
    const val pressStiffness = 900f
    val trackColor = Color(0xFFEDEDED)
    val pillColor = Color.White
}

@Composable
fun SegmentedControl(
    labels: List<String>,
    selected: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val scope = rememberCoroutineScope()
    val pos = remember { Animatable(selected.toFloat()) } // fractional segment index
    val press = remember { Animatable(1f) }                // pill scale
    var widthPx by remember { mutableIntStateOf(0) }

    LaunchedEffect(selected) {
        pos.animateTo(selected.toFloat(), spring(SegmentSpec.damping, SegmentSpec.stiffness))
    }

    val shape = RoundedCornerShape(SegmentSpec.trackCornerDp.dp)
    Box(
        modifier
            .fillMaxWidth()
            .height(SegmentSpec.heightDp.dp)
            .background(SegmentSpec.trackColor, shape)
            .onSizeChangedCompat { widthPx = it }
            .pointerInput(labels.size, selected) {
                detectTapGestures(
                    onPress = {
                        scope.launch { press.animateTo(SegmentSpec.pillPressedScale, spring(SegmentSpec.pressDamping, SegmentSpec.pressStiffness)) }
                        tryAwaitRelease()
                        scope.launch { press.animateTo(1f, spring(SegmentSpec.pressDamping, SegmentSpec.pressStiffness)) }
                    },
                    onTap = { o ->
                        val i = (o.x / (size.width / labels.size)).toInt().coerceIn(0, labels.lastIndex)
                        if (i != selected) onSelect(i)
                    },
                )
            }
            .pointerInput(labels.size, selected) {
                detectHorizontalDragGestures(
                    onDragEnd = {
                        val i = pos.value.roundToInt().coerceIn(0, labels.lastIndex)
                        if (i != selected) onSelect(i)
                        else scope.launch { pos.animateTo(selected.toFloat(), spring(SegmentSpec.damping, SegmentSpec.stiffness)) }
                    },
                ) { change, dx ->
                    change.consume()
                    val segW = size.width.toFloat() / labels.size
                    scope.launch { pos.snapTo((pos.value + dx / segW).coerceIn(0f, labels.lastIndex.toFloat())) }
                }
            },
    ) {
        if (widthPx > 0) {
            val segW = widthPx.toFloat() / labels.size
            val inset = SegmentSpec.pillInsetDp
            // Pill
            Box(
                Modifier
                    .offset { IntOffset((pos.value * segW).roundToInt(), 0) }
                    .width(with(androidx.compose.ui.platform.LocalDensity.current) { segW.toDp() })
                    .fillMaxHeight()
                    .padding(inset.dp)
                    .graphicsLayer { scaleX = press.value; scaleY = press.value }
                    .shadow(2.dp, RoundedCornerShape(SegmentSpec.pillCornerDp.dp))
                    .background(SegmentSpec.pillColor, RoundedCornerShape(SegmentSpec.pillCornerDp.dp))
            )
        }
        Row(Modifier.fillMaxSize()) {
            labels.forEachIndexed { i, t ->
                val near = (1f - kotlin.math.abs(pos.value - i)).coerceIn(0f, 1f)
                Box(Modifier.weight(1f).fillMaxHeight(), contentAlignment = Alignment.Center) {
                    Text(
                        t,
                        fontSize = SegmentSpec.labelSp.sp,
                        fontWeight = if (near > 0.5f) FontWeight.SemiBold else FontWeight.Normal,
                        color = androidx.compose.ui.graphics.lerp(Color(0xFF777777), Color(0xFF111111), near),
                    )
                }
            }
        }
    }
}

private fun Modifier.onSizeChangedCompat(onSize: (Int) -> Unit): Modifier =
    this.then(Modifier.onSizeChanged { onSize(it.width) })
