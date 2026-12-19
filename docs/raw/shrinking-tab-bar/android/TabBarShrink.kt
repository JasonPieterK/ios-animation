package com.example.ios.tabbar // REPLACE_ME

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.abs

object TabBarShrinkSpec {
    const val barHeightDp = 68        // pill height = circle diameter
    const val searchCircleDp = 68     // separate action circle, never moves
    const val sideInsetDp = 16
    const val gapDp = 10
    const val bottomInsetDp = 24      // above the system gesture area
    const val iconDp = 22
    const val labelFadeEndFraction = 0.35f    // labels gone at 35% of progress
    const val othersFadeEndFraction = 0.45f   // unselected tabs gone at 45%
    const val collapseDistanceDp = 24 // scroll down this far -> collapse (estimated)
    const val expandDistanceDp = 12   // scroll up this far -> expand (estimated)
    const val damping = 1.0f
    const val stiffness = 500f
}

/** One progress value: 0 = full pill, 1 = single circle with the selected tab. Time-based spring, not scroll-linked. */
@Stable
class TabBarShrinkState {
    val progress = Animatable(0f)
    var collapsed by mutableStateOf(false); private set
    private var acc = 0f   // signed scroll accumulated in the current direction (px)

    suspend fun setCollapsed(value: Boolean) {
        if (collapsed == value && progress.targetValue == if (value) 1f else 0f) return
        collapsed = value
        progress.animateTo(if (value) 1f else 0f, spring(TabBarShrinkSpec.damping, TabBarShrinkSpec.stiffness))
    }

    /** Feed with scroll deltas (finger direction: negative y = content moves up = scrolling down). Returns the wanted state or null. */
    fun onScrollDelta(dy: Float, density: Float, atTop: Boolean): Boolean? {
        if (atTop) { acc = 0f; return false }
        if (dy == 0f) return null
        if (acc != 0f && (dy < 0) != (acc < 0)) acc = 0f      // direction change resets
        acc += dy
        return when {
            acc <= -TabBarShrinkSpec.collapseDistanceDp * density -> true
            acc >= TabBarShrinkSpec.expandDistanceDp * density -> false
            else -> null
        }
    }
}

@Composable
fun rememberTabBarShrinkState() = remember { TabBarShrinkState() }

/** Attach to the scrolling list: Modifier.nestedScroll(rememberTabBarShrinkScroll(state)). */
@Composable
fun rememberTabBarShrinkScroll(state: TabBarShrinkState, isAtTop: () -> Boolean = { false }): NestedScrollConnection {
    val density = LocalDensity.current.density
    var want by remember { mutableStateOf<Boolean?>(null) }
    LaunchedEffect(want) { want?.let { state.setCollapsed(it) } }
    return remember(state) {
        object : NestedScrollConnection {
            override fun onPostScroll(consumed: Offset, available: Offset, source: NestedScrollSource): Offset {
                state.onScrollDelta(consumed.y, density, isAtTop())?.let { want = it }
                return Offset.Zero
            }
        }
    }
}

/**
 * Bottom floating bar: a pill with tabs on the left, a round action button on the right.
 * Collapsing keeps the pill's left edge fixed and shrinks it to a circle holding only the selected tab.
 * Place it bottom-aligned inside a Box over the list.
 */
@Composable
fun TabBarShrink(
    labels: List<String>,
    selected: Int,
    onSelect: (Int) -> Unit,
    state: TabBarShrinkState,
    modifier: Modifier = Modifier,
    barColor: Color = Color(0xE6FFFFFF),
    selectedTint: Color = Color(0x22D9552B),
    collapsedTint: Color = Color(0xFFCDEBF5),
    actionContent: @Composable () -> Unit = {},
    onAction: () -> Unit = {},
) {
    val s = TabBarShrinkSpec
    val p = state.progress
    BoxWithConstraints(
        modifier
            .fillMaxWidth()
            .padding(start = s.sideInsetDp.dp, end = s.sideInsetDp.dp, bottom = s.bottomInsetDp.dp)
            .height(s.barHeightDp.dp)
    ) {
        val pillFull = maxWidth - s.searchCircleDp.dp - s.gapDp.dp
        val cell = s.barHeightDp.dp
        Row(Modifier.fillMaxSize(), horizontalArrangement = Arrangement.spacedBy(s.gapDp.dp)) {
            // Pill: fixed layout width, drawn narrower. Only the draw phase changes per frame.
            Row(
                Modifier
                    .width(pillFull)
                    .fillMaxHeight()
                    .drawBehind {
                        val w = size.width + (size.height - size.width) * p.value.coerceIn(0f, 1.2f)
                        val r = size.height / 2
                        drawRoundRect(barColor, size = Size(w, size.height), cornerRadius = CornerRadius(r, r))
                        drawRoundRect(collapsedTint.copy(alpha = collapsedTint.alpha * p.value.coerceIn(0f, 1f)), size = Size(w, size.height), cornerRadius = CornerRadius(r, r))
                    }
                    .drawWithContent {
                        val w = size.width + (size.height - size.width) * p.value.coerceIn(0f, 1.2f)
                        clipRect(right = w) { this@drawWithContent.drawContent() }
                    },
                verticalAlignment = Alignment.CenterVertically,
            ) {
                labels.forEachIndexed { i, label ->
                    val isSel = i == selected
                    Column(
                        Modifier
                            .weight(1f)
                            .fillMaxHeight()
                            .pointerInput(i) { detectTapGestures(onTap = { onSelect(i) }) }
                            .graphicsLayer {
                                // Selected tab slides to the left cell (circle centre); the others fade out.
                                val tabW = size.width
                                val target = cell.toPx() / 2f
                                translationX = if (isSel) (target - (i + 0.5f) * tabW) * p.value else 0f
                                translationY = if (isSel) 7.dp.toPx() * p.value else 0f   // icon re-centres when the label is gone
                                alpha = if (isSel) 1f else (1f - p.value / s.othersFadeEndFraction).coerceIn(0f, 1f)
                            },
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center,
                    ) {
                        // Placeholder icon: replace with the app's own icon.
                        Box(Modifier.size(s.iconDp.dp).background(Color(0xFF333333), androidx.compose.foundation.shape.RoundedCornerShape(6.dp)))
                        Text(
                            label,
                            style = TextStyle(fontSize = 11.sp, color = Color(0xFF333333)),
                            modifier = Modifier.graphicsLayer { alpha = (1f - p.value / s.labelFadeEndFraction).coerceIn(0f, 1f) },
                        )
                    }
                }
            }
            Box(
                Modifier
                    .size(s.searchCircleDp.dp)
                    .pointerInput(Unit) { detectTapGestures(onTap = { onAction() }) },
                contentAlignment = Alignment.Center,
            ) { actionContent() }
        }
    }
}
