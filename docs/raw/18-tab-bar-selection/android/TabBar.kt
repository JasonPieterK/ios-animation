package com.example.ios.tabbar // REPLACE_ME

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.material3.Text
import kotlinx.coroutines.launch

object TabBarSpec {
    const val barHeightDp = 49
    const val iconDp = 25
    const val indicatorWidthDp = 64
    const val indicatorHeightDp = 32
    const val unselectedAlpha = 0.45f
    const val pressScale = 0.90f
    const val bounceScale = 1.18f
    const val damping = 0.6f
    const val stiffness = 600f
    const val bounceDamping = 0.35f
    const val bounceStiffness = 500f
    const val pressDamping = 1.0f
    const val pressStiffness = 900f
}

/** Bottom bar. Indicator slides with a spring; selected icon bounces; pressed icon shrinks. */
@Composable
fun SelectionTabBar(
    labels: List<String>,
    selected: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val scope = rememberCoroutineScope()
    val pos = remember { Animatable(selected.toFloat()) }          // fractional tab index
    val bounce = remember(labels.size) { List(labels.size) { Animatable(1f) } }
    val press = remember(labels.size) { List(labels.size) { Animatable(1f) } }

    LaunchedEffect(selected) {
        launch { pos.animateTo(selected.toFloat(), spring(TabBarSpec.damping, TabBarSpec.stiffness)) }
        bounce[selected].snapTo(TabBarSpec.bounceScale)
        bounce[selected].animateTo(1f, spring(TabBarSpec.bounceDamping, TabBarSpec.bounceStiffness))
    }

    BoxWithConstraints(
        modifier
            .fillMaxWidth()
            .background(Color(0xFFF6F5F3))
            .navigationBarsPadding()
            .height(TabBarSpec.barHeightDp.dp)
    ) {
        val tabW = maxWidth / labels.size
        // Indicator pill
        Box(
            Modifier
                .offset(x = tabW * pos.value + (tabW - TabBarSpec.indicatorWidthDp.dp) / 2, y = 4.dp)
                .size(TabBarSpec.indicatorWidthDp.dp, TabBarSpec.indicatorHeightDp.dp)
                .background(Color(0x14000000), RoundedCornerShape(16.dp))
        )
        Row(Modifier.fillMaxSize()) {
            labels.forEachIndexed { i, label ->
                val emphasis = (1f - kotlin.math.abs(pos.value - i)).coerceIn(0f, 1f)
                val alpha = TabBarSpec.unselectedAlpha + (1f - TabBarSpec.unselectedAlpha) * emphasis
                Column(
                    Modifier
                        .weight(1f)
                        .fillMaxHeight()
                        .pointerInput(i) {
                            detectTapGestures(
                                onPress = {
                                    scope.launch { press[i].animateTo(TabBarSpec.pressScale, spring(TabBarSpec.pressDamping, TabBarSpec.pressStiffness)) }
                                    tryAwaitRelease()
                                    scope.launch { press[i].animateTo(1f, spring(TabBarSpec.pressDamping, TabBarSpec.pressStiffness)) }
                                },
                                onTap = { onSelect(i) },
                            )
                        },
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                ) {
                    // Neutral placeholder icon: replace with the app's own icon.
                    Box(
                        Modifier
                            .size(TabBarSpec.iconDp.dp)
                            .graphicsLayer {
                                val s = press[i].value * (bounce[i].value)
                                scaleX = s; scaleY = s; this.alpha = alpha
                            }
                            .background(Color(0xFF222222), RoundedCornerShape(7.dp))
                    )
                    Text(label, style = TextStyle(fontSize = 10.sp, color = Color(0xFF222222).copy(alpha = alpha)))
                }
            }
        }
    }
}
