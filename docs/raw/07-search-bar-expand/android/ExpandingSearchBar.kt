package com.example.ios.search // REPLACE_ME

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.lerp
import androidx.compose.ui.unit.sp

/**
 * Bottom bar. Collapsed: round search button (left) + [action] pill (right).
 * Expanded: field grows to full width, X button appears, pill slides out, bar rides on top of the keyboard.
 * Needs enableEdgeToEdge() + adjustResize so imePadding() follows the keyboard.
 */
@Composable
fun ExpandingSearchBar(
    expanded: Boolean,
    onExpandedChange: (Boolean) -> Unit,
    query: String,
    onQueryChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    placeholder: String = "Filter sessions",
    action: @Composable () -> Unit,
) {
    val p by animateFloatAsState(if (expanded) 1f else 0f, spring(dampingRatio = 0.9f, stiffness = 420f), label = "search")
    val focus = LocalFocusManager.current
    val keyboard = LocalSoftwareKeyboardController.current
    val requester = remember { FocusRequester() }
    LaunchedEffect(expanded) {
        if (expanded) { requester.requestFocus(); keyboard?.show() } else { focus.clearFocus(); keyboard?.hide() }
    }

    val circle = 44.dp
    val gap = 8.dp
    BoxWithConstraints(modifier.fillMaxWidth().imePadding().padding(horizontal = 16.dp, vertical = 12.dp).height(circle)) {
        val fieldW = lerp(circle, maxWidth - circle - gap, p)
        val contentAlpha = ((p - 0.3f) / 0.7f).coerceIn(0f, 1f)   // field text fades in late
        val pillAlpha = ((1f - p - 0.3f) / 0.7f).coerceIn(0f, 1f) // pill fades in late on collapse

        Row(
            Modifier.align(Alignment.CenterStart).width(fieldW).height(circle)
                .background(Color.White, CircleShape).clickable(enabled = !expanded) { onExpandedChange(true) },
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(Icons.Default.Search, null, Modifier.padding(start = 13.dp).size(18.dp))
            BasicTextField(
                value = query, onValueChange = onQueryChange, enabled = expanded, singleLine = true,
                modifier = Modifier.weight(1f).padding(horizontal = 8.dp).focusRequester(requester)
                    .graphicsLayer { alpha = contentAlpha },
                decorationBox = { inner ->
                    Box { if (query.isEmpty()) Text(placeholder, fontSize = 15.sp, color = Color(0x80000000)); inner() }
                },
            )
        }
        Box(
            Modifier.align(Alignment.CenterEnd).size(circle)
                .graphicsLayer { alpha = p; val s = 0.6f + 0.4f * p; scaleX = s; scaleY = s }
                .background(Color.White, CircleShape)
                .clickable(enabled = expanded) { onQueryChange(""); onExpandedChange(false) },
            contentAlignment = Alignment.Center,
        ) { Icon(Icons.Default.Close, "Close search", Modifier.size(18.dp)) }
        Box(Modifier.align(Alignment.CenterEnd).graphicsLayer { alpha = pillAlpha; translationX = 24.dp.toPx() * p }) { action() }
    }
}
