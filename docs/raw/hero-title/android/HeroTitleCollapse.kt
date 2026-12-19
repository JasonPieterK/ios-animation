package com.example.ios.herotitle // REPLACE_ME

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

object HeroTitleCollapseSpec {
    const val barHeightDp = 103f            // status area + toolbar
    const val collapseDistanceDp = 146f     // scroll distance of the whole collapse
    const val titleFontSp = 48f
    const val titleStartLeftDp = 27f
    const val titleStartCenterYDp = 134f    // vertical centre of the big title at scroll 0
    const val titleEndScale = 0.37f
    const val titleEndCenterXFraction = 0.52f // measured; use 0.5 for a true centre
    const val titleEndCenterYDp = 77f       // centre of the toolbar buttons
    const val subtitleCenterYDp = 176f
    const val heroTopDp = 193f
    const val heroHeightDp = 226f
    const val heroInsetDp = 17f
    const val heroCornerDp = 25f
}

/**
 * Hero page with a title that collapses into the top bar. Scroll-linked, no spring.
 * One progress value: t = scroll / 146 dp, s = smoothstep(t). Title scale, x and y are functions of s.
 * Hero and list scroll 1:1 under a translucent bar (add a blur library such as Haze for a frosted look).
 */
@Composable
fun HeroTitleCollapse(
    title: String,
    subtitle: String,
    modifier: Modifier = Modifier,
    scrollState: ScrollState = rememberScrollState(),
    pageColor: Color = Color(0xFFF2F0EC),
    barColor: Color = Color(0xCCF2F0EC),    // about 80% tint
    titleColor: Color = Color(0xFF222222),
    navigationIcon: @Composable () -> Unit = {},
    actionIcon: @Composable () -> Unit = {},
    hero: @Composable () -> Unit,
    content: @Composable ColumnScope.() -> Unit,
) {
    val s = HeroTitleCollapseSpec
    val density = LocalDensity.current
    var titleSize by remember { mutableStateOf(IntSize.Zero) }
    var widthPx by remember { mutableFloatStateOf(0f) }

    Box(modifier.fillMaxSize().background(pageColor).onSizeChanged { widthPx = it.width.toFloat() }) {
        // Scrolling content: subtitle, hero, list. Everything is plain scroll, no parallax.
        Column(Modifier.fillMaxSize().verticalScroll(scrollState)) {
            Spacer(Modifier.height((s.subtitleCenterYDp - 8).dp))
            Text(subtitle, Modifier.padding(start = s.titleStartLeftDp.dp), color = titleColor.copy(alpha = 0.5f), fontSize = 12.sp)
            Spacer(Modifier.height((s.heroTopDp - s.subtitleCenterYDp - 8 + 8).dp))
            Box(
                Modifier.padding(horizontal = s.heroInsetDp.dp).fillMaxWidth().height(s.heroHeightDp.dp)
                    .clip(RoundedCornerShape(s.heroCornerDp.dp))
            ) { hero() }
            Spacer(Modifier.height(17.dp))
            Column(Modifier.padding(horizontal = s.heroInsetDp.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) { content() }
            Spacer(Modifier.height(120.dp))
        }

        // Frosted top bar, fixed. Content is covered as it slides under.
        Box(Modifier.fillMaxWidth().height(s.barHeightDp.dp).background(barColor))
        Row(
            Modifier.fillMaxWidth().padding(top = (s.titleEndCenterYDp - 19).dp, start = 17.dp, end = 17.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
        ) { navigationIcon(); actionIcon() }

        // Big title: overlay driven by the scroll offset only.
        Text(
            title,
            color = titleColor,
            fontSize = s.titleFontSp.sp,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
            modifier = Modifier
                .onSizeChanged { titleSize = it }
                .graphicsLayer {
                    val scroll = scrollState.value.toFloat()
                    val d = density.density
                    val t = (scroll / (s.collapseDistanceDp * d)).coerceIn(0f, 1f)
                    val k = t * t * (3f - 2f * t) // smoothstep
                    val startCx = s.titleStartLeftDp * d + titleSize.width / 2f
                    val startCy = s.titleStartCenterYDp * d
                    val cx = startCx + (s.titleEndCenterXFraction * widthPx - startCx) * k
                    val cy = (startCy - scroll) * (1f - k) + s.titleEndCenterYDp * d * k
                    transformOrigin = TransformOrigin.Center
                    // Place the layout box at (startLeft, startCy - h/2), then move its centre to (cx, cy).
                    translationX = cx - startCx
                    translationY = cy - startCy
                    val sc = 1f + (s.titleEndScale - 1f) * k
                    scaleX = sc; scaleY = sc
                }
                .offset(x = s.titleStartLeftDp.dp, y = with(density) { (s.titleStartCenterYDp.dp.toPx() - titleSize.height / 2f).toDp() }),
        )
    }
}
