package com.example.ios.banner // REPLACE_ME

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

object BannerSpec {
    const val heightDp = 68
    const val sideMarginDp = 8
    const val topMarginDp = 8
    const val cornerDp = 22
    const val autoDismissMs = 4000L
    const val swipeDismissDp = 24
    const val swipeFlingDpPerSec = 500f
    const val pullDownResistance = 0.2f
    const val damping = 0.75f
    const val stiffness = 300f
    const val exitDamping = 1f
    const val exitStiffness = 500f
}

data class BannerData(val title: String, val body: String, val time: String = "now", val onClick: () -> Unit = {})

@Stable
class BannerState {
    internal val p = Animatable(0f)           // 0 hidden above screen, 1 resting
    internal var data by mutableStateOf<BannerData?>(null)
    internal var dragging by mutableStateOf(false)
    internal var token by mutableStateOf(0)    // restarts the auto-dismiss timer
    suspend fun show(d: BannerData) {
        data = d; token++
        p.animateTo(1f, spring(BannerSpec.damping, BannerSpec.stiffness))
    }
    suspend fun hide(v: Float = 0f) {
        p.animateTo(0f, spring(BannerSpec.exitDamping, BannerSpec.exitStiffness), v)
        data = null
    }
}

@Composable fun rememberBannerState() = remember { BannerState() }

@Composable
fun BannerHost(state: BannerState, content: @Composable () -> Unit) {
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    val travelPx = with(density) { (BannerSpec.heightDp + BannerSpec.topMarginDp + 48).dp.toPx() }

    // auto-dismiss; paused while the finger is down
    LaunchedEffect(state.token, state.dragging, state.data) {
        if (state.data != null && !state.dragging) {
            delay(BannerSpec.autoDismissMs)
            state.hide()
        }
    }

    Box(Modifier.fillMaxSize()) {
        content()
        val d = state.data
        if (d != null) {
            Row(
                Modifier
                    .align(Alignment.TopCenter)
                    .statusBarsPadding()
                    .padding(horizontal = BannerSpec.sideMarginDp.dp, vertical = BannerSpec.topMarginDp.dp)
                    .fillMaxWidth()
                    .height(BannerSpec.heightDp.dp)
                    .graphicsLayer {
                        translationY = -(1f - state.p.value) * travelPx
                        alpha = (state.p.value / 0.4f).coerceIn(0f, 1f)
                    }
                    .shadow(12.dp, RoundedCornerShape(BannerSpec.cornerDp.dp))
                    .background(Color(0xFFF2F2F2), RoundedCornerShape(BannerSpec.cornerDp.dp))
                    .draggable(
                        orientation = Orientation.Vertical,
                        state = rememberDraggableState { delta ->
                            // up = negative delta lowers progress; pulling down is resisted
                            val dp = delta / travelPx
                            val eff = if (state.p.value >= 1f && delta > 0) dp * BannerSpec.pullDownResistance else dp
                            scope.launch { state.p.snapTo((state.p.value + eff).coerceAtLeast(0f)) }
                        },
                        onDragStarted = { state.dragging = true },
                        onDragStopped = { v ->
                            state.dragging = false
                            val thr = with(density) { BannerSpec.swipeDismissDp.dp.toPx() }
                            val fling = with(density) { BannerSpec.swipeFlingDpPerSec.dp.toPx() }
                            val movedPx = (1f - state.p.value) * travelPx
                            if (movedPx > thr || v < -fling) scope.launch { state.hide(v / travelPx) }
                            else scope.launch { state.p.animateTo(1f, spring(BannerSpec.damping, BannerSpec.stiffness)) }
                        },
                    )
                    .clickable { d.onClick(); scope.launch { state.hide() } }
                    .padding(horizontal = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(Modifier.size(36.dp).background(Color(0xFFD0D0D0), RoundedCornerShape(9.dp)))
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(d.title, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF111111), maxLines = 1)
                    Text(d.body, fontSize = 14.sp, color = Color(0xFF444444), maxLines = 2)
                }
                Text(d.time, fontSize = 12.sp, color = Color(0xFF888888))
            }
        }
    }
}
