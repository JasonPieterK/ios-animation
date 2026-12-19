package com.example.ios.contextmenu // REPLACE_ME

import androidx.compose.animation.core.LinearOutSlowInEasing
import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.util.lerp

/**
 * Menu that grows out of its anchor button (top-right) and shrinks back into it.
 * Place inside a Box that fills the screen:
 *   MorphMenu(visible, onDismiss, Modifier.align(Alignment.TopEnd).padding(top = 56.dp, end = 16.dp)) { MenuItem(...) }
 */
@Composable
fun MorphMenu(
    visible: Boolean,
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable ColumnScope.() -> Unit,
) {
    val p = remember { Animatable(0f) }
    LaunchedEffect(visible) {
        if (visible) p.animateTo(1f, spring(dampingRatio = 1f, stiffness = 520f))
        else p.animateTo(0f, tween(180, easing = LinearOutSlowInEasing))
    }
    if (p.value <= 0.001f && !visible) return

    // Invisible full-screen layer: tap outside = dismiss.
    Box(Modifier.fillMaxSize().pointerInput(Unit) { detectTapGestures { onDismiss() } })

    val shape = RoundedCornerShape(20.dp)
    Column(
        modifier
            .graphicsLayer {
                val s = lerp(0.25f, 1f, p.value)
                scaleX = s; scaleY = s
                alpha = (p.value * 2.5f).coerceIn(0f, 1f)
                transformOrigin = TransformOrigin(1f, 0f) // top-right = anchor
            }
            .shadow(16.dp, shape)
            .background(Color(0xF2FFFFFF), shape)
            .width(240.dp)
            .padding(vertical = 6.dp)
    ) {
        // Content starts oversized + blurred, settles to 1.0 + sharp (blur needs API 31+, else ignored).
        Column(
            Modifier
                .blur(((1f - p.value.coerceIn(0f, 1f)) * 14f).dp)
                .graphicsLayer {
                    val c = lerp(1.5f, 1f, p.value)
                    scaleX = c; scaleY = c
                    transformOrigin = TransformOrigin(1f, 0f)
                },
            content = content,
        )
    }
}

@Composable
fun MenuItem(label: String, icon: ImageVector, onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().height(45.dp).clickable(onClick = onClick).padding(horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Icon(icon, null, Modifier.size(20.dp))
        Text(label, fontSize = 16.sp)
    }
}

@Composable
fun MenuDivider() {
    Box(Modifier.fillMaxWidth().padding(vertical = 4.dp).height(1.dp).background(Color(0x14000000)))
}
