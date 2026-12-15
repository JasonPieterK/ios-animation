package com.example.ios.alertdialog // REPLACE_ME

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties

object AlertSpec {
    const val widthDp = 270
    const val cornerDp = 14
    const val scaleFrom = 1.1f
    const val dimAlpha = 0.4f
    const val buttonHeightDp = 44
    const val pressedFillAlpha = 0.1f
    const val paddingDp = 20
    const val damping = 0.9f
    const val stiffness = 500f
}

data class AlertButton(val label: String, val destructive: Boolean = false, val onClick: () -> Unit)

@Composable
fun AlertDialogHost(
    visible: Boolean,
    title: String,
    message: String,
    buttons: List<AlertButton>,
    onDismissRequest: () -> Unit,
) {
    val p = remember { Animatable(0f) } // 0 hidden, 1 shown
    var present by remember { mutableStateOf(false) }
    LaunchedEffect(visible) {
        if (visible) {
            present = true
            p.animateTo(1f, spring(AlertSpec.damping, AlertSpec.stiffness))
        } else {
            p.animateTo(0f, spring(1f, 700f))
            present = false
        }
    }
    if (!present) return
    // Dialog window gives us a scrim-free full-screen layer; we draw our own dim.
    Dialog(
        onDismissRequest = {},
        properties = DialogProperties(dismissOnClickOutside = false, dismissOnBackPress = false, usePlatformDefaultWidth = false),
    ) {
        BackHandler { onDismissRequest() }
        Box(
            Modifier.fillMaxSize()
                .graphicsLayer { alpha = 1f } // keep window opaque; dim drawn below
                .background(Color.Black.copy(alpha = AlertSpec.dimAlpha * p.value)),
            contentAlignment = Alignment.Center,
        ) {
            Column(
                Modifier
                    .width(AlertSpec.widthDp.dp)
                    .graphicsLayer {
                        val s = AlertSpec.scaleFrom + (1f - AlertSpec.scaleFrom) * p.value
                        scaleX = s; scaleY = s
                        alpha = p.value.coerceIn(0f, 1f)
                    }
                    .clip(RoundedCornerShape(AlertSpec.cornerDp.dp))
                    .background(Color(0xFFF2F2F2)),
            ) {
                Column(Modifier.padding(AlertSpec.paddingDp.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(title, fontSize = 17.sp, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center, color = Color(0xFF111111))
                    Spacer(Modifier.height(4.dp))
                    Text(message, fontSize = 13.sp, textAlign = TextAlign.Center, color = Color(0xFF333333))
                }
                Divider0()
                if (buttons.size == 2) {
                    Row(Modifier.height(AlertSpec.buttonHeightDp.dp)) {
                        AlertBtn(buttons[0], Modifier.weight(1f).fillMaxHeight())
                        Box(Modifier.width(0.5.dp).fillMaxHeight().background(Color(0x33000000)))
                        AlertBtn(buttons[1], Modifier.weight(1f).fillMaxHeight())
                    }
                } else {
                    buttons.forEachIndexed { i, b ->
                        if (i > 0) Divider0()
                        AlertBtn(b, Modifier.fillMaxWidth().height(AlertSpec.buttonHeightDp.dp))
                    }
                }
            }
        }
    }
}

@Composable private fun Divider0() = Box(Modifier.fillMaxWidth().height(0.5.dp).background(Color(0x33000000)))

@Composable
private fun AlertBtn(b: AlertButton, modifier: Modifier) {
    val src = remember { MutableInteractionSource() }
    val pressed by src.collectIsPressedAsState()
    Box(
        modifier
            .background(if (pressed) Color.Black.copy(alpha = AlertSpec.pressedFillAlpha) else Color.Transparent)
            .clickable(interactionSource = src, indication = null) { b.onClick() },
        contentAlignment = Alignment.Center,
    ) {
        Text(b.label, fontSize = 17.sp, color = if (b.destructive) Color(0xFFD0342C) else Color(0xFF2B6CB0))
    }
}
