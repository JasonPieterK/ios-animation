package com.example.ios.tabbar // REPLACE_ME

import androidx.compose.animation.core.spring
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.PagerDefaults
import androidx.compose.foundation.pager.PagerState
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import kotlin.math.abs

object TabBarSwipeTabsSpec {
    const val barHeightDp = 64          // floating pill
    const val barInsetDp = 24           // left and right
    const val barBottomDp = 25
    const val capsuleHeightDp = 56      // selected indicator, 4 dp inside the pill
    const val capsuleWidthDp = 72       // one tab cell is about 86 dp wide; capsule is 7 dp narrower each side
    const val pageInsetDp = 20          // page content padding
    const val damping = 1.0f            // release spring (critically damped)
    const val stiffness = 400f
}

/** Position of the pager as a float: 0 = first page, 1 = second page ... Scroll-linked: follows the finger 1:1, then the release spring. */
@OptIn(ExperimentalFoundationApi::class)
fun PagerState.position(): Float = currentPage + currentPageOffsetFraction

/**
 * Swipe between tabs: horizontal pager (pages move 1:1 with the finger, no parallax, no scale, no fade),
 * and a floating tab bar whose dark capsule is slid by the SAME position value, so it follows the swipe frame by frame.
 * The label under the capsule turns light, the label leaving it turns dark again, in step with the overlap.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
fun TabBarSwipeTabs(
    labels: List<String>,
    modifier: Modifier = Modifier,
    state: PagerState = rememberPagerState { labels.size },
    barColor: Color = Color(0xF2FFFFFF),
    capsuleColor: Color = Color(0xFF2A1F18),
    labelColor: Color = Color(0xFF2A1F18),
    labelOnCapsule: Color = Color.White,
    icon: @Composable (index: Int, tint: Color) -> Unit = { _, tint ->
        // Placeholder icon: replace with the app's own icon.
        Box(Modifier.size(20.dp).background(tint, RoundedCornerShape(6.dp)))
    },
    page: @Composable (index: Int) -> Unit,
) {
    val s = TabBarSwipeTabsSpec
    val scope = rememberCoroutineScope()
    Box(modifier.fillMaxSize()) {
        HorizontalPager(
            state = state,
            modifier = Modifier.fillMaxSize(),
            flingBehavior = PagerDefaults.flingBehavior(state, snapAnimationSpec = spring(s.damping, s.stiffness)),
        ) { i -> Box(Modifier.fillMaxSize().padding(horizontal = s.pageInsetDp.dp)) { page(i) } }

        BoxWithConstraints(
            Modifier
                .align(Alignment.BottomCenter)
                .padding(start = s.barInsetDp.dp, end = s.barInsetDp.dp, bottom = s.barBottomDp.dp)
                .fillMaxWidth()
                .height(s.barHeightDp.dp)
                .background(barColor, RoundedCornerShape(50)),
        ) {
            val cell = maxWidth / labels.size
            val cellPx = with(LocalDensity.current) { cell.toPx() }
            // One value drives everything: the capsule x and every label colour.
            Box(
                Modifier
                    .offset(x = (cell - s.capsuleWidthDp.dp) / 2, y = (s.barHeightDp.dp - s.capsuleHeightDp.dp) / 2)
                    .size(s.capsuleWidthDp.dp, s.capsuleHeightDp.dp)
                    .graphicsLayer { translationX = state.position() * cellPx }
                    .background(capsuleColor, RoundedCornerShape(50)),
            )
            Row(Modifier.fillMaxSize()) {
                labels.forEachIndexed { i, label ->
                    Row(
                        Modifier
                            .weight(1f)
                            .fillMaxHeight()
                            .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) {
                                scope.launch { state.animateScrollToPage(i, animationSpec = spring(s.damping, s.stiffness)) }
                            },
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        // 1 when the capsule is exactly under this tab, 0 when one cell away
                        val on = (1f - abs(state.position() - i)).coerceIn(0f, 1f)
                        val tint = lerp(labelColor, labelOnCapsule, on)
                        icon(i, tint)
                        Spacer(Modifier.width(5.dp))
                        Text(label, style = TextStyle(fontSize = 12.sp, color = tint))
                    }
                }
            }
        }
    }
}
