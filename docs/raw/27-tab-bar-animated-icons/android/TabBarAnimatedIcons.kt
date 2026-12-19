package com.example.ios.tabbar // REPLACE_ME

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

object TabBarAnimatedIconsSpec {
    const val barHeightDp = 82
    const val barInsetDp = 16
    const val barBottomDp = 27
    const val iconDp = 30
    const val labelFadeMs = 150
    // Style DROP (tab 2 in the clip): outline lifts, fills from the bottom, falls back, ring + dots burst
    const val liftDp = 24;          const val liftMs = 100
    const val fillStartMs = 80;     const val fillMs = 140
    const val fallStartMs = 180;    const val fallMs = 80
    const val ringStartMs = 210;    const val ringMs = 440
    const val ringStartRadiusDp = 14; const val ringEndRadiusDp = 68
    const val dotCount = 7;         const val dotsMs = 590
    const val dotStartRadiusDp = 24; const val dotEndRadiusDp = 60; const val dotSizeDp = 8
    // Style LEAF (tab 1 in the clip): pops bigger while turning solid and straightening, two specks float up
    const val leafFillMs = 150
    const val leafScalePeak = 1.25f; const val leafPopMs = 140; const val leafSettleMs = 160
    const val leafRotateDeg = 25f
    const val leafSpecks = 2;       const val leafSpeckRiseDp = 28; const val leafSpeckMs = 600
    const val totalMs = 800
}

enum class IconStyle { DROP, LEAF, POP }

/** What the icon should look like right now. The app draws its own icon from these numbers. */
data class IconAnim(
    val lift: Float = 0f,       // dp, negative = up
    val fill: Float = 0f,       // 0 outline .. 1 solid
    val scale: Float = 1f,
    val rotation: Float = 0f,   // degrees
)

private fun seg(ms: Float, start: Int, dur: Int) = ((ms - start) / dur).coerceIn(0f, 1f)
private fun easeOut(t: Float) = 1f - (1f - t) * (1f - t)
private fun easeIn(t: Float) = t * t

/** Pure function: time since the tap (ms) -> icon pose. One value (ms) drives everything. */
fun iconAnimAt(style: IconStyle, ms: Float): IconAnim {
    val s = TabBarAnimatedIconsSpec
    return when (style) {
        IconStyle.DROP -> {
            val up = easeOut(seg(ms, 0, s.liftMs))
            val down = easeIn(seg(ms, s.fallStartMs, s.fallMs))
            val fall = seg(ms, s.fallStartMs, s.fallMs)
            IconAnim(lift = -s.liftDp * (up - down), fill = seg(ms, s.fillStartMs, s.fillMs),
                scale = 1f + 0.12f * kotlin.math.sin(PI.toFloat() * fall))
        }
        IconStyle.LEAF -> {
            val pop = easeOut(seg(ms, 0, s.leafPopMs))
            val settle = easeOut(seg(ms, s.leafPopMs, s.leafSettleMs))
            IconAnim(fill = seg(ms, 0, s.leafFillMs),
                scale = 1f + (s.leafScalePeak - 1f) * (pop - settle),
                rotation = -s.leafRotateDeg * (1f - easeOut(seg(ms, 0, s.leafPopMs + s.leafSettleMs))))
        }
        IconStyle.POP -> { // not in the clip: simple pop, guessed
            val pop = easeOut(seg(ms, 0, 120)); val settle = easeOut(seg(ms, 120, 160))
            IconAnim(fill = 1f, scale = 1f + 0.2f * (pop - settle))
        }
    }
}

/**
 * Bottom tab bar. Tapping a tab selects it and plays that tab's icon animation once (time based, 0.8 s).
 * styles[i] picks the animation for tab i. Replace [icon] with the app's own vector.
 */
@Composable
fun TabBarAnimatedIcons(
    labels: List<String>,
    selected: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    styles: List<IconStyle> = labels.indices.map { IconStyle.entries[it % 3] },
    tints: List<Color> = listOf(Color(0xFF3F8F4F), Color(0xFF3E8ED0), Color(0xFF8A5CC0), Color(0xFFC0773E)),
    barColor: Color = Color(0xF2FFFFFF),
    idleColor: Color = Color(0xFF8A8A8A),
    icon: @Composable (index: Int, anim: IconAnim, tint: Color) -> Unit = { _, a, tint ->
        // Placeholder icon: a rounded square. Replace with the app's own icon.
        Box(
            Modifier.size(TabBarAnimatedIconsSpec.iconDp.dp - 8.dp).graphicsLayer {
                translationY = a.lift.dp.toPx(); scaleX = a.scale; scaleY = a.scale; rotationZ = a.rotation
            }.background(lerp(Color.Transparent, tint, a.fill), RoundedCornerShape(8.dp)),
        )
    },
) {
    val s = TabBarAnimatedIconsSpec
    val scope = rememberCoroutineScope()
    val clock = remember { Animatable(0f) }          // ms since the last tap
    var playing by remember { mutableIntStateOf(-1) }
    Row(
        modifier
            .padding(start = s.barInsetDp.dp, end = s.barInsetDp.dp, bottom = s.barBottomDp.dp)
            .fillMaxWidth().height(s.barHeightDp.dp)
            .background(barColor, RoundedCornerShape(50)),
    ) {
        labels.forEachIndexed { i, label ->
            val isSel = i == selected
            Box(
                Modifier.weight(1f).fillMaxHeight().clickable(remember { MutableInteractionSource() }, null) {
                    onSelect(i); playing = i
                    scope.launch { clock.snapTo(0f); clock.animateTo(s.totalMs.toFloat(), tween(s.totalMs, easing = LinearEasing)) }
                },
                contentAlignment = Alignment.Center,
            ) {
                val ms = if (playing == i) clock.value else if (isSel) s.totalMs.toFloat() else 0f
                val anim = if (isSel) iconAnimAt(styles[i], ms) else IconAnim()
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Box(Modifier.size(s.iconDp.dp), contentAlignment = Alignment.Center) {
                        icon(i, anim, tints[i % tints.size])
                        if (isSel && playing == i) BurstOverlay(styles[i], ms, tints[i % tints.size])
                    }
                    Spacer(Modifier.height(4.dp))
                    val labelT = if (isSel) (ms / s.labelFadeMs).coerceIn(0f, 1f) else 0f
                    Text(label, style = TextStyle(fontSize = 11.sp, fontWeight = if (isSel) FontWeight.SemiBold else FontWeight.Normal,
                        color = lerp(idleColor, tints[i % tints.size], if (isSel) labelT else 0f)))
                }
            }
        }
    }
}

@Composable
private fun BurstOverlay(style: IconStyle, ms: Float, tint: Color) {
    val s = TabBarAnimatedIconsSpec
    Canvas(Modifier.size(s.iconDp.dp)) {
        val c = center
        when (style) {
            IconStyle.DROP -> {
                val r = seg(ms, s.ringStartMs, s.ringMs)
                if (r in 0.0001f..0.9999f) drawCircle(tint.copy(alpha = 0.5f * (1f - r)), radius = (s.ringStartRadiusDp + (s.ringEndRadiusDp - s.ringStartRadiusDp) * easeOut(r)).dp.toPx(), center = c, style = Stroke(2.dp.toPx()))
                val d = seg(ms, s.ringStartMs, s.dotsMs)
                if (d in 0.0001f..0.9999f) for (k in 0 until s.dotCount) {
                    val a = (200.0 + k * (140.0 / (s.dotCount - 1))) * PI / 180.0   // fan across the top (200 deg .. 340 deg, y down)
                    val rad = (s.dotStartRadiusDp + (s.dotEndRadiusDp - s.dotStartRadiusDp) * easeOut(d)).dp.toPx()
                    drawCircle(tint.copy(alpha = 1f - easeIn(d)), radius = (s.dotSizeDp * (1f - 0.5f * d)).dp.toPx() / 2f, center = c + Offset((cos(a) * rad).toFloat(), (sin(a) * rad).toFloat()))
                }
            }
            IconStyle.LEAF -> {
                val d = seg(ms, s.leafFillMs, s.leafSpeckMs)
                if (d in 0.0001f..0.9999f) for (k in 0 until s.leafSpecks) {
                    val x = (-14 + k * 22).dp.toPx() - d * 6.dp.toPx() * (1 - k)
                    val y = -(12.dp.toPx() + s.leafSpeckRiseDp.dp.toPx() * easeOut(d))
                    drawCircle(tint.copy(alpha = 0.8f * (1f - d)), radius = 3.dp.toPx(), center = c + Offset(x, y))
                }
            }
            IconStyle.POP -> {}
        }
    }
}
