package com.example.ios.toggle // REPLACE_ME

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

object ToggleSpec {
    const val trackWidthDp = 51f
    const val trackHeightDp = 31f
    const val thumbDp = 27f
    const val thumbInsetDp = 2f
    const val thumbPressedWidthDp = 34f
    const val commitFraction = 0.5f
    val trackOff = Color(0xFFE3E3E3)
    val trackOn = Color(0xFF34B058)
    const val damping = 0.75f
    const val stiffness = 500f
    const val pressDamping = 0.8f
    const val pressStiffness = 900f
}

/** Thumb slides, track color follows, thumb stretches while pressed. p: 0 = off, 1 = on. */
@Composable
fun ToggleSwitch(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
) {
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    val p = remember { Animatable(if (checked) 1f else 0f) }
    val press = remember { Animatable(0f) } // 0 resting, 1 pressed
    val travelDp = ToggleSpec.trackWidthDp - ToggleSpec.thumbDp - 2 * ToggleSpec.thumbInsetDp

    // External state change (e.g. restored value) drives the spring.
    LaunchedEffect(checked) {
        p.animateTo(if (checked) 1f else 0f, spring(ToggleSpec.damping, ToggleSpec.stiffness))
    }

    Box(
        modifier
            .size(ToggleSpec.trackWidthDp.dp, ToggleSpec.trackHeightDp.dp)
            .background(lerp(ToggleSpec.trackOff, ToggleSpec.trackOn, p.value.coerceIn(0f, 1f)), RoundedCornerShape(50))
            .pointerInput(checked) {
                awaitPointerEventScope {
                    while (true) {
                        awaitFirstDown()
                        scope.launch { press.animateTo(1f, spring(ToggleSpec.pressDamping, ToggleSpec.pressStiffness)) }
                        // Wait for release; drag handled below via a second detector.
                        do {
                            val ev = awaitPointerEvent()
                        } while (ev.changes.any { it.pressed })
                        scope.launch { press.animateTo(0f, spring(ToggleSpec.pressDamping, ToggleSpec.pressStiffness)) }
                    }
                }
            }
            .pointerInput(checked) {
                val travelPx = with(density) { travelDp.dp.toPx() }
                detectHorizontalDragGestures(
                    onDragEnd = {
                        val commit = p.value > ToggleSpec.commitFraction
                        if (commit != checked) onCheckedChange(commit)
                        else scope.launch { p.animateTo(if (checked) 1f else 0f, spring(ToggleSpec.damping, ToggleSpec.stiffness)) }
                    },
                    onDragCancel = { scope.launch { p.animateTo(if (checked) 1f else 0f) } },
                ) { change, dx ->
                    change.consume()
                    scope.launch { p.snapTo((p.value + dx / travelPx).coerceIn(0f, 1f)) }
                }
            }
            .pointerInput(checked) {
                androidx.compose.foundation.gestures.detectTapGestures { onCheckedChange(!checked) }
            },
    ) {
        val stretch = (ToggleSpec.thumbPressedWidthDp - ToggleSpec.thumbDp) * press.value
        // Thumb grows inward: when on (p=1) it keeps its right edge fixed, when off its left edge.
        val x = ToggleSpec.thumbInsetDp + travelDp * p.value - stretch * p.value
        Box(
            Modifier
                .offset(x.dp, ((ToggleSpec.trackHeightDp - ToggleSpec.thumbDp) / 2f).dp)
                .size((ToggleSpec.thumbDp + stretch).dp, ToggleSpec.thumbDp.dp)
                .shadow(3.dp, CircleShape)
                .background(Color.White, CircleShape)
        )
    }
}
