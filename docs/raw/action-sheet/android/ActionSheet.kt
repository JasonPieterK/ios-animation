package com.example.ios.actionsheet // REPLACE_ME

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch

object SheetSpec {
    const val sideMarginDp = 8
    const val bottomMarginDp = 8
    const val cornerDp = 13
    const val groupGapDp = 8
    const val rowHeightDp = 57
    const val dimAlpha = 0.4f
    const val dividerDp = 0.5f
    const val damping = 1f
    const val stiffness = 400f
    const val dismissFlingDpPerSec = 800f
}

data class SheetAction(val label: String, val destructive: Boolean = false, val onClick: () -> Unit)

/** Place at the root of the screen (over content). Draws nothing while hidden. */
@Composable
fun ActionSheetHost(
    visible: Boolean,
    actions: List<SheetAction>,
    cancelLabel: String = "Cancel",
    onDismissRequest: () -> Unit,
) {
    val p = remember { Animatable(0f) } // 0 hidden, 1 shown
    val scope = rememberCoroutineScope()
    LaunchedEffect(visible) {
        p.animateTo(if (visible) 1f else 0f, spring(SheetSpec.damping, SheetSpec.stiffness))
    }
    if (!visible && p.value <= 0.001f) return
    if (visible) BackHandler { onDismissRequest() }
    val density = LocalDensity.current
    var sheetHeightPx by remember { mutableStateOf(1f) }

    Box(Modifier.fillMaxSize()) {
        // dim: tap outside dismisses
        Box(
            Modifier.fillMaxSize()
                .background(Color.Black.copy(alpha = SheetSpec.dimAlpha * p.value.coerceIn(0f, 1f)))
                .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { onDismissRequest() },
        )
        Column(
            Modifier
                .align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .padding(horizontal = SheetSpec.sideMarginDp.dp, vertical = SheetSpec.bottomMarginDp.dp)
                .onSizeChangedPx { sheetHeightPx = it.toFloat() }
                .graphicsLayer {
                    // 0 -> fully below the screen, 1 -> resting
                    translationY = (1f - p.value) * (sheetHeightPx + with(density) { (SheetSpec.bottomMarginDp * 2).dp.toPx() })
                }
                .draggable(
                    orientation = Orientation.Vertical,
                    state = rememberDraggableState { d -> scope.launch { p.snapTo((p.value - d / sheetHeightPx).coerceIn(0f, 1f)) } },
                    onDragStopped = { v ->
                        val fling = with(density) { SheetSpec.dismissFlingDpPerSec.dp.toPx() }
                        if (v > fling || p.value < 0.5f) onDismissRequest()
                        else scope.launch { p.animateTo(1f, spring(SheetSpec.damping, SheetSpec.stiffness), -v / sheetHeightPx) }
                    },
                ),
        ) {
            Column(Modifier.clip(RoundedCornerShape(SheetSpec.cornerDp.dp)).background(Color(0xFFF2F2F2))) {
                actions.forEachIndexed { i, a ->
                    if (i > 0) Box(Modifier.fillMaxWidth().height(SheetSpec.dividerDp.dp).background(Color(0x33000000)))
                    SheetRow(a.label, a.destructive, bold = false) { a.onClick(); onDismissRequest() }
                }
            }
            Spacer(Modifier.height(SheetSpec.groupGapDp.dp))
            Column(Modifier.clip(RoundedCornerShape(SheetSpec.cornerDp.dp)).background(Color(0xFFFFFFFF))) {
                SheetRow(cancelLabel, destructive = false, bold = true) { onDismissRequest() }
            }
        }
    }
}

@Composable
private fun SheetRow(label: String, destructive: Boolean, bold: Boolean, onClick: () -> Unit) {
    val src = remember { MutableInteractionSource() }
    val pressed by src.collectIsPressedAsState()
    Box(
        Modifier.fillMaxWidth().height(SheetSpec.rowHeightDp.dp)
            .background(if (pressed) Color(0x1A000000) else Color.Transparent)
            .clickable(interactionSource = src, indication = null, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Text(label, fontSize = 20.sp, fontWeight = if (bold) FontWeight.SemiBold else FontWeight.Normal,
            color = if (destructive) Color(0xFFD0342C) else Color(0xFF2B6CB0))
    }
}

private fun Modifier.onSizeChangedPx(block: (Int) -> Unit): Modifier =
    this.then(Modifier.onGloballyPositioned { block(it.size.height) })
