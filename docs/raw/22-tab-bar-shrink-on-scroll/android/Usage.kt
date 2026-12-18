// Example wiring
val state = rememberTabBarShrinkState()
val scroll = rememberTabBarShrinkScroll(state, isAtTop = { listState.firstVisibleItemIndex == 0 && listState.firstVisibleItemScrollOffset == 0 })
var sel by remember { mutableIntStateOf(0) }
Box(Modifier.fillMaxSize()) {
    LazyColumn(state = listState, modifier = Modifier.nestedScroll(scroll)) { /* items */ }
    TabBarShrink(
        labels = listOf("Explore", "Saved", "Trips", "You"),
        selected = sel, onSelect = { sel = it }, state = state,
        modifier = Modifier.align(Alignment.BottomCenter),
    )
}