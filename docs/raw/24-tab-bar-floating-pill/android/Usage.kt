// Example wiring
var sel by remember { mutableIntStateOf(0) }
Box(Modifier.fillMaxSize()) {
    LazyColumn(Modifier.fillMaxSize()) { /* items */ }
    TabBarFloatingPill(
        labels = listOf("Home", "Search", "Library", "Radio"),
        selected = sel, onSelect = { sel = it },
        modifier = Modifier.align(Alignment.BottomCenter),
    )
}