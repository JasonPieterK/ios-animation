// Example wiring
val state = rememberTabBarGrowsIntoMenuState()
Box(Modifier.fillMaxSize()) {
    Box(Modifier.fillMaxSize().menuBackdrop(state)) { /* page */ }
    TabBarGrowsIntoMenu(
        state = state,
        tabs = { i -> /* icon i */ }, tabCount = 4,
        items = listOf("New list", "Scan", "Add recipe", "Plan week"),
        onItem = { /* ... */ state.close() },
        modifier = Modifier.align(Alignment.BottomCenter),
    )
}