// Example wiring
var sel by remember { mutableIntStateOf(0) }
SelectionTabBar(
    labels = listOf("Home", "Search", "Library", "Profile"),
    selected = sel,
    onSelect = { sel = it },
)