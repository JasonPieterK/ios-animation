package com.example.ios.tabbar // REPLACE_ME

import android.os.Build
import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlurEffect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull

object TabBarHoldSpec {
    const val barHeightDp = 78
    const val barSideInsetDp = 17
    const val barBottomInsetDp = 25
    const val pressCircleDp = 52
    const val ringDp = 74
    const val ringStrokeDp = 4.5f
    const val ringStartMs = 30L          // press highlight shows first, ring starts 30 ms later
    const val ringFillMs = 200           // linear
    const val longPressMs = 390L         // finger down -> menu
    const val ringExitScale = 1.15f
    const val blurDp = 16f               // estimated
    const val scrimAlpha = 0.33f
    const val blurDimMs = 160
    const val menuWidthDp = 247
    const val menuHeightDp = 274
    const val menuCornerDp = 28
    const val menuRowDp = 62
    const val menuPadDp = 13
    const val menuGapAboveBarDp = 29
    const val menuShiftLeftOfTabDp = 21
    const val menuEdgeInsetDp = 16
    const val menuStartScale = 0.62f
    const val menuOriginBelowBottomDp = 126   // scale origin sits this far below the card's bottom edge
    const val rowFadeStartProgress = 0.55f    // row i fades in when spring progress passes 0.55 + 0.06 * i
    const val rowStaggerProgress = 0.06f
    const val rowFadeProgress = 0.25f
    const val closeTweenMs = 180                   // guessed, reverse not in the clip
    const val damping = 1f
    const val stiffness = 190f
}

data class ShortcutItem(val title: String, val subtitle: String? = null)

/**
 * Bottom tab bar with hold-for-shortcuts. [content] is the page: it is blurred and dimmed while the card is open,
 * the bar stays sharp on top. One spring progress (0..1, overshoots to about 1.1) drives the card; blur and dim use a short tween.
 */
@Composable
fun TabBarHoldShortcuts(
    tabs: List<String>,
    selected: Int,
    onSelect: (Int) -> Unit,
    shortcuts: (tab: Int) -> List<ShortcutItem>,
    onShortcut: (tab: Int, index: Int) -> Unit,
    modifier: Modifier = Modifier,
    barColor: Color = Color(0xF2FFFFFF),
    cardColor: Color = Color(0xF7FFFFFF),
    accent: Color = Color(0xFFC98A2B),
    tabIcon: @Composable (index: Int, selected: Boolean) -> Unit = { _, sel ->
        Box(Modifier.size(22.dp).clip(RoundedCornerShape(6.dp)).background(if (sel) Color(0xFF222222) else Color(0xFF999999)))
    },
    content: @Composable BoxScope.() -> Unit,
) {
    val s = TabBarHoldSpec
    var menuTab by remember { mutableStateOf<Int?>(null) }
    var pressedTab by remember { mutableStateOf<Int?>(null) }
    var shownTab by remember { mutableIntStateOf(0) }   // keeps the card content while it animates out
    val ring = remember { Animatable(0f) }
    val open = remember { Animatable(0f) }               // card progress (spring)
    val dim = remember { Animatable(0f) }                // blur + scrim (tween)
    val density = LocalDensity.current

    LaunchedEffect(pressedTab) {
        ring.snapTo(0f)
        if (pressedTab != null) {
            delay(s.ringStartMs)
            ring.animateTo(1f, tween(s.ringFillMs, easing = LinearOutSlowInEasing))
        }
    }
    LaunchedEffect(menuTab) {
        if (menuTab != null) {
            shownTab = menuTab!!
            launch { dim.animateTo(1f, tween(s.blurDimMs, easing = LinearOutSlowInEasing)) }
            open.animateTo(1f, spring(s.damping, s.stiffness))
        } else {
            launch { dim.animateTo(0f, tween(s.blurDimMs, easing = LinearOutSlowInEasing)) }
            open.animateTo(0f, tween(s.closeTweenMs, easing = LinearOutSlowInEasing))
        }
    }
    BackHandler(enabled = menuTab != null) { menuTab = null }

    BoxWithConstraints(modifier.fillMaxSize()) {
        val screenW = maxWidth
        // 1) page: blurred while the card is open
        Box(
            Modifier
                .fillMaxSize()
                .graphicsLayer {
                    val r = dim.value * s.blurDp * density.density
                    renderEffect = if (r > 0.5f && Build.VERSION.SDK_INT >= 31) BlurEffect(r, r, TileMode.Decal) else null
                },
            content = content,
        )
        // 2) scrim: also swallows touches while open
        if (dim.value > 0.001f || menuTab != null) {
            Box(
                Modifier
                    .fillMaxSize()
                    .graphicsLayer { alpha = dim.value }
                    .background(Color.Black.copy(alpha = s.scrimAlpha))
                    .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { menuTab = null },
            )
        }
        // 3) tab bar (stays sharp)
        val barW = screenW - (s.barSideInsetDp * 2).dp
        val cellW = barW / tabs.size
        Row(
            Modifier
                .align(Alignment.BottomStart)
                .padding(start = s.barSideInsetDp.dp, bottom = s.barBottomInsetDp.dp)
                .width(barW)
                .height(s.barHeightDp.dp)
                .clip(RoundedCornerShape((s.barHeightDp / 2).dp))
                .background(barColor),
        ) {
            tabs.forEachIndexed { i, label ->
                Box(
                    Modifier
                        .weight(1f)
                        .fillMaxHeight()
                        .pointerInput(i, menuTab) {
                            if (menuTab != null) return@pointerInput
                            awaitEachGesture {
                                awaitFirstDown()
                                pressedTab = i
                                var timedOut = true
                                val up = withTimeoutOrNull(s.longPressMs) {
                                    val u = waitForUpOrCancellation(); timedOut = false; u
                                }
                                if (timedOut) {
                                    pressedTab = null
                                    if (shortcuts(i).isNotEmpty()) menuTab = i else onSelect(i)
                                    waitForUpOrCancellation()          // finger stays down: the card stays open after release
                                } else {
                                    pressedTab = null
                                    if (up != null) onSelect(i)        // quick tap = normal select
                                }
                            }
                        },
                    contentAlignment = Alignment.Center,
                ) {
                    val active = pressedTab == i || menuTab == i
                    // press highlight + ring (ring grows and fades once the card opens)
                    if (active) {
                        val exit = if (menuTab == i) dim.value else 0f
                        Box(Modifier.size(s.pressCircleDp.dp).clip(RoundedCornerShape(50)).background(Color.White.copy(alpha = 0.9f)))
                        Canvas(
                            Modifier
                                .size(s.ringDp.dp)
                                .graphicsLayer {
                                    val sc = 1f + (s.ringExitScale - 1f) * exit
                                    scaleX = sc; scaleY = sc; alpha = 1f - exit
                                },
                        ) {
                            val stroke = s.ringStrokeDp * density.density
                            drawArc(
                                color = accent, startAngle = -90f, sweepAngle = 360f * (if (menuTab == i) 1f else ring.value), useCenter = false,
                                topLeft = Offset(stroke / 2, stroke / 2), size = Size(size.width - stroke, size.height - stroke),
                                style = Stroke(width = stroke),
                            )
                        }
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        tabIcon(i, i == selected)
                        Text(label, style = TextStyle(fontSize = 11.sp, color = if (i == selected) Color(0xFF222222) else Color(0xFF888888)))
                    }
                }
            }
        }
        // 4) shortcut card: scale about a point below its bottom edge, near the tab
        if (open.value > 0.001f) {
            val items = shortcuts(shownTab)
            val tabCenter = s.barSideInsetDp.dp + cellW * (shownTab + 0.5f)
            val cardW = s.menuWidthDp.dp
            val left = (tabCenter - s.menuShiftLeftOfTabDp.dp - cardW / 2)
                .coerceIn(s.menuEdgeInsetDp.dp, screenW - s.menuEdgeInsetDp.dp - cardW)
            val p = open.value
            Column(
                Modifier
                    .align(Alignment.BottomStart)
                    .padding(start = left, bottom = (s.barBottomInsetDp + s.barHeightDp + s.menuGapAboveBarDp).dp)
                    .width(cardW)
                    .height(s.menuHeightDp.dp)
                    .graphicsLayer {
                        val sc = s.menuStartScale + (1f - s.menuStartScale) * p
                        scaleX = sc; scaleY = sc
                        alpha = p.coerceIn(0f, 1f)
                        transformOrigin = TransformOrigin(0.5f, 1f + s.menuOriginBelowBottomDp.toFloat() / s.menuHeightDp)
                    }
                    .clip(RoundedCornerShape(s.menuCornerDp.dp))
                    .background(cardColor)
                    .padding(vertical = s.menuPadDp.dp),
            ) {
                items.take(4).forEachIndexed { idx, item ->
                    val a = ((p - (s.rowFadeStartProgress + s.rowStaggerProgress * idx)) / s.rowFadeProgress).coerceIn(0f, 1f)
                    Row(
                        Modifier
                            .fillMaxWidth()
                            .height(s.menuRowDp.dp)
                            .graphicsLayer { alpha = a }
                            .clickable { onShortcut(shownTab, idx); menuTab = null }
                            .padding(horizontal = 16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                    ) {
                        Box(Modifier.size(30.dp).clip(RoundedCornerShape(9.dp)).background(Color(0x22000000)))   // placeholder icon
                        Column {
                            Text(item.title, style = TextStyle(fontSize = 15.sp, color = Color(0xFF222222)))
                            item.subtitle?.let { Text(it, style = TextStyle(fontSize = 12.sp, color = Color(0xFF888888))) }
                        }
                    }
                }
            }
        }
    }
}
