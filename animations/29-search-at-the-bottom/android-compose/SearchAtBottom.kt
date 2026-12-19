package com.example.ios.search // REPLACE_ME

import android.os.Build
import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.LinearOutSlowInEasing
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.BlurEffect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

object SearchAtBottomSpec {
    const val fieldHeightDp = 58
    const val sideInsetDp = 18
    const val restBottomInsetDp = 24
    const val gapAboveKeyboardDp = 2
    const val keyboardHeightDp = 309     // used only to turn the live IME height into 0..1 progress
    const val blurDp = 16f               // estimated
    const val scrimAlpha = 0.45f
    const val resultRowDp = 70
    const val resultGapDp = 11
    const val resultToFieldDp = 25
    const val resultSideInsetDp = 22
    const val resultCornerDp = 18
    const val maxResults = 3
    const val rowRiseDp = 20
    const val rowFadeMs = 70
    const val rowRiseMs = 130
    const val rowStaggerMs = 90
}

data class SearchResult(val id: String, val title: String, val detail: String? = null)

/**
 * Search field near the thumb. It rests above the bottom edge, rides on top of the keyboard, and result rows stack upward from it.
 * The keyboard motion is the system's: this follows WindowInsets.ime. Needs edge-to-edge or adjustResize so the IME inset is reported
 * (enableEdgeToEdge() and android:windowSoftInputMode="adjustResize" are fine). [content] is the page, blurred and dimmed with the keyboard.
 * [results] is best match first; the best match is drawn nearest the field.
 */
@Composable
fun SearchAtBottom(
    query: String,
    onQueryChange: (String) -> Unit,
    results: List<SearchResult>,
    onResult: (SearchResult) -> Unit,
    modifier: Modifier = Modifier,
    fieldColor: Color = Color.White,
    rowColor: Color = Color.White,
    placeholder: String = "Search",
    content: @Composable BoxScope.() -> Unit,
) {
    val s = SearchAtBottomSpec
    val density = LocalDensity.current
    val focus = LocalFocusManager.current
    val requester = remember { FocusRequester() }
    var focused by remember { mutableStateOf(false) }
    val imePx = WindowInsets.ime.getBottom(density)
    val kbPx = with(density) { s.keyboardHeightDp.dp.toPx() }
    // progress 0..1 straight from the live keyboard height; blur and scrim ride on it
    val progress = (imePx / kbPx).coerceIn(0f, 1f)

    BackHandler(enabled = focused) { focus.clearFocus() }

    Box(modifier.fillMaxSize()) {
        // 1) page, blurred
        Box(
            Modifier
                .fillMaxSize()
                .graphicsLayer {
                    val r = progress * s.blurDp * density.density
                    renderEffect = if (r > 0.5f && Build.VERSION.SDK_INT >= 31) BlurEffect(r, r, TileMode.Decal) else null
                },
            content = content,
        )
        // 2) scrim: tap to dismiss
        if (progress > 0.001f) {
            Box(
                Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = s.scrimAlpha * progress))
                    .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { focus.clearFocus() },
            )
        }
        // 3) results + field, bottom aligned. Bottom inset = max(rest inset, keyboard + 2 dp).
        val restPx = with(density) { s.restBottomInsetDp.dp.toPx() }
        val bottomPx = maxOf(restPx, imePx + with(density) { s.gapAboveKeyboardDp.dp.toPx() })
        Column(
            Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .offset(y = with(density) { -(bottomPx).toDp() }),
            verticalArrangement = Arrangement.spacedBy(s.resultToFieldDp.dp),
        ) {
            val shown = if (focused) results.take(s.maxResults) else emptyList()
            // best match nearest the field = last item in the column
            if (shown.isNotEmpty()) Column(Modifier.padding(horizontal = s.resultSideInsetDp.dp), verticalArrangement = Arrangement.spacedBy(s.resultGapDp.dp)) {
                shown.asReversed().forEachIndexed { rev, r ->
                    val fromBottom = shown.size - 1 - rev          // 0 = nearest the field
                    key(r.id) {
                        ResultRow(r, fromBottom, rowColor) { onResult(r) }
                    }
                }
            }
            Box(
                Modifier
                    .padding(horizontal = s.sideInsetDp.dp)
                    .fillMaxWidth()
                    .height(s.fieldHeightDp.dp)
                    .clip(RoundedCornerShape((s.fieldHeightDp / 2).dp))
                    .background(fieldColor)
                    .padding(horizontal = 20.dp),
                contentAlignment = Alignment.CenterStart,
            ) {
                BasicTextField(
                    value = query,
                    onValueChange = onQueryChange,
                    singleLine = true,
                    textStyle = TextStyle(fontSize = 16.sp, color = Color(0xFF222222)),
                    modifier = Modifier.fillMaxWidth().focusRequester(requester).onFocusChanged { focused = it.isFocused },
                    decorationBox = { inner ->
                        if (query.isEmpty()) Text(placeholder, style = TextStyle(fontSize = 16.sp, color = Color(0xFF999999)))
                        inner()
                    },
                )
            }
        }
    }
}

/** One result row. Fades in (70 ms) while rising 20 dp (130 ms ease-out). Rows added in the same batch are staggered 90 ms. */
@Composable
private fun ResultRow(r: SearchResult, orderFromField: Int, color: Color, onClick: () -> Unit) {
    val s = SearchAtBottomSpec
    val alpha = remember { Animatable(0f) }
    val rise = remember { Animatable(1f) }       // 1 = 20 dp low, 0 = in place
    LaunchedEffect(Unit) {
        delay(orderFromField.toLong() * s.rowStaggerMs)
        launch { alpha.animateTo(1f, tween(s.rowFadeMs, easing = LinearOutSlowInEasing)) }
        rise.animateTo(0f, tween(s.rowRiseMs, easing = CubicBezierEasing(0f, 0f, 0.2f, 1f)))
    }
    val density = LocalDensity.current
    Column(
        Modifier
            .fillMaxWidth()
            .height(s.resultRowDp.dp)
            .graphicsLayer {
                this.alpha = alpha.value
                translationY = rise.value * s.rowRiseDp * density.density
            }
            .clip(RoundedCornerShape(s.resultCornerDp.dp))
            .background(color)
            .clickable { onClick() }
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.Center,
    ) {
        Text(r.title, style = TextStyle(fontSize = 15.sp, color = Color(0xFF222222)))
        r.detail?.let { Text(it, style = TextStyle(fontSize = 12.sp, color = Color(0xFF888888))) }
    }
}
