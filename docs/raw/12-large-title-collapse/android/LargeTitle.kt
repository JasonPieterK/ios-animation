package com.example.ios.largetitle // REPLACE_ME

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.unit.Velocity

object LargeTitleSpec {
    const val largeTitleSp = 34
    const val inlineTitleSp = 17
    const val navBarDp = 44
    const val largeAreaDp = 52
    const val collapseDistanceDp = 52
    const val largeFadeEndFraction = 0.6f
    const val inlineFadeStartFraction = 0.6f
    const val blurRampDp = 12
    const val hairlineDp = 0.5f
    const val stretchMaxScale = 1.12f
    const val stretchPerDp = 0.0012f
    const val snapThreshold = 0.5f
    const val damping = 1f
    const val stiffness = 400f
}

private fun segment(x: Float, a: Float, b: Float) = ((x - a) / (b - a)).coerceIn(0f, 1f)

/** Header collapse driven by a nested scroll connection; the header consumes scroll first. */
@Stable
class LargeTitleState(private val collapsePx: Float) {
    var collapsed by mutableStateOf(0f) // 0..collapsePx
    var stretch by mutableStateOf(0f)   // px pulled past top
    val progress get() = (collapsed / collapsePx).coerceIn(0f, 1f)

    val connection = object : NestedScrollConnection {
        override fun onPreScroll(available: Offset, source: NestedScrollSource): Offset {
            val dy = available.y
            if (dy < 0f && collapsed < collapsePx) { // scrolling up: collapse first
                val use = maxOf(dy, collapsed - collapsePx)
                collapsed -= use
                return Offset(0f, use)
            }
            if (dy < 0f && stretch > 0f) { val use = maxOf(dy, -stretch); stretch += use; return Offset(0f, use) }
            return Offset.Zero
        }
        override fun onPostScroll(consumed: Offset, available: Offset, source: NestedScrollSource): Offset {
            val dy = available.y
            if (dy > 0f) { // list at top and still pulling down: expand, then stretch
                val room = collapsed
                val use = minOf(dy, room)
                collapsed -= use
                val left = dy - use
                if (left > 0f && source == NestedScrollSource.UserInput) stretch += left * 0.5f
                return Offset(0f, dy)
            }
            return Offset.Zero
        }
    }
    suspend fun snap(velocityPxPerSec: Float = 0f) {
        val target = if (progress > LargeTitleSpec.snapThreshold || velocityPxPerSec < -800f) collapsePx else 0f
        val a = Animatable(collapsed)
        a.animateTo(target, spring(LargeTitleSpec.damping, LargeTitleSpec.stiffness)) { collapsed = value }
        val s = Animatable(stretch)
        s.animateTo(0f, spring(LargeTitleSpec.damping, LargeTitleSpec.stiffness)) { stretch = value }
    }
}

@Composable
fun LargeTitleScaffold(
    title: String,
    modifier: Modifier = Modifier,
    content: @Composable (LazyListState) -> Unit,
) {
    val density = androidx.compose.ui.platform.LocalDensity.current
    val collapsePx = with(density) { LargeTitleSpec.collapseDistanceDp.dp.toPx() }
    val state = remember { LargeTitleState(collapsePx) }
    val listState = rememberLazyListState()
    val scope = rememberCoroutineScope()
    val p = state.progress
    val barH = LargeTitleSpec.navBarDp.dp
    val largeH = LargeTitleSpec.largeAreaDp.dp

    // snap when the list stops moving
    LaunchedEffect(listState.isScrollInProgress) {
        if (!listState.isScrollInProgress && state.progress in 0.001f..0.999f) state.snap()
        else if (!listState.isScrollInProgress && state.stretch > 0f) state.snap()
    }

    Box(modifier.fillMaxSize().nestedScroll(state.connection)) {
        // list sits below the bar and moves up as the large area collapses
        Box(Modifier.fillMaxSize().padding(top = barH).graphicsLayer {
            translationY = largeH.toPx() - state.collapsed + state.stretch * 0.4f
        }) { content(listState) }

        // bar: blur + hairline
        val blur = segment(state.collapsed - collapsePx + LargeTitleSpec.blurRampDp * density.density, 0f, LargeTitleSpec.blurRampDp * density.density)
        Box(Modifier.fillMaxWidth().height(barH).background(Color.White.copy(alpha = 0.85f * blur))) {
            Text(
                title, fontSize = LargeTitleSpec.inlineTitleSp.sp, fontWeight = FontWeight.SemiBold,
                modifier = Modifier.align(Alignment.Center).graphicsLayer {
                    alpha = segment(p, LargeTitleSpec.inlineFadeStartFraction, 1f)
                },
            )
            Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(LargeTitleSpec.hairlineDp.dp)
                .background(Color.Black.copy(alpha = 0.18f * blur)))
        }

        // large title
        Text(
            title, fontSize = LargeTitleSpec.largeTitleSp.sp, fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(start = 16.dp, top = barH).graphicsLayer {
                translationY = -state.collapsed + state.stretch * 0.4f
                alpha = 1f - segment(p, 0f, LargeTitleSpec.largeFadeEndFraction)
                val s = (1f + state.stretch / density.density * LargeTitleSpec.stretchPerDp).coerceAtMost(LargeTitleSpec.stretchMaxScale)
                scaleX = s; scaleY = s
                transformOrigin = TransformOrigin(0f, 1f)
            },
        )
    }
}
