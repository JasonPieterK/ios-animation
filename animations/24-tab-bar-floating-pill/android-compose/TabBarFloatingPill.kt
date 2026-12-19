package com.example.ios.tabbar // REPLACE_ME

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

object TabBarFloatingPillSpec {
    const val barHeightDp = 70        // pill height
    const val sideInsetDp = 41        // pill inset left and right (390 dp screen -> 308 dp pill)
    const val bottomInsetDp = 30      // above the system gesture area
    const val cellPaddingDp = 4       // inside the pill, left and right (estimated)
    const val lensDp = 53             // lens height = lens width at rest (circle)
    const val iconDp = 22             // estimated
    const val trailDelayMs = 100L     // trailing edge starts this long after the leading edge
    // Leading edge (the edge on the destination side): overshoots about 14% of the travel.
    const val damping = 0.55f
    const val stiffness = 215f
    // Trailing edge: almost no overshoot.
    const val trailDamping = 0.8f
    const val trailStiffness = 250f
}

/**
 * Floating pill with a stretching selection lens.
 * Two independent edge values (left, right) move to the new cell. The edge toward the destination
 * is the leading edge (softer spring, overshoots); the other edge starts 100 ms later.
 * The lens is only drawn (drawBehind), so nothing recomposes or relayouts per frame.
 * Place it bottom-aligned inside a Box over the content.
 */
@Composable
fun TabBarFloatingPill(
    labels: List<String>,
    selected: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    barColor: Color = Color(0xE61C1C1E),
    lensColor: Color = Color(0x40FFFFFF),
    contentColor: Color = Color(0xFFB8B8BC),
    selectedColor: Color = Color(0xFFE6B450),
) {
    val s = TabBarFloatingPillSpec
    val density = LocalDensity.current
    BoxWithConstraints(
        modifier
            .fillMaxWidth()
            .padding(start = s.sideInsetDp.dp, end = s.sideInsetDp.dp, bottom = s.bottomInsetDp.dp)
            .height(s.barHeightDp.dp)
    ) {
        val n = labels.size
        val padPx = with(density) { s.cellPaddingDp.dp.toPx() }
        val cellPx = with(density) { maxWidth.toPx() - 2 * padPx } / n
        val lensPx = with(density) { s.lensDp.dp.toPx() }
        fun lensLeft(i: Int) = padPx + i * cellPx + (cellPx - lensPx) / 2f
        val left = remember { Animatable(lensLeft(selected)) }
        val right = remember { Animatable(lensLeft(selected) + lensPx) }

        LaunchedEffect(selected, cellPx) {
            val tl = lensLeft(selected)
            val tr = tl + lensPx
            val movingRight = tr > right.targetValue || (tr == right.targetValue && tl > left.targetValue)
            val lead = spring<Float>(s.damping, s.stiffness)
            val trail = spring<Float>(s.trailDamping, s.trailStiffness)
            launch { if (movingRight) right.animateTo(tr, lead) else left.animateTo(tl, lead) }
            launch {
                delay(s.trailDelayMs)
                if (movingRight) left.animateTo(tl, trail) else right.animateTo(tr, trail)
            }
        }

        Box(
            Modifier
                .fillMaxSize()
                .background(barColor, RoundedCornerShape(50))
                .drawBehind {
                    val l = left.value
                    val r = right.value.coerceAtLeast(l + lensPx * 0.6f)   // never thinner than 60% of the circle
                    val h = lensPx
                    drawRoundRect(
                        lensColor,
                        topLeft = Offset(l, (size.height - h) / 2f),
                        size = Size(r - l, h),
                        cornerRadius = CornerRadius(h / 2f, h / 2f),
                    )
                }
        ) {
            Row(Modifier.fillMaxSize().padding(horizontal = s.cellPaddingDp.dp)) {
                labels.forEachIndexed { i, label ->
                    val tint by animateColorAsState(if (i == selected) selectedColor else contentColor, tween(150), label = "tint")
                    Column(
                        Modifier
                            .weight(1f)
                            .fillMaxHeight()
                            .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { onSelect(i) },
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center,
                    ) {
                        // Placeholder icon: replace with the app's own icon, tinted with `tint`.
                        Box(Modifier.size(s.iconDp.dp).background(tint, RoundedCornerShape(6.dp)))
                        Text(label, style = TextStyle(fontSize = 11.sp, color = tint))
                    }
                }
            }
        }
    }
}
