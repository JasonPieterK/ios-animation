// Example wiring
var sel by remember { mutableIntStateOf(0) }
TabBarAnimatedIcons(
    labels = listOf("Plants", "Water", "Schedule", "Profile"),
    selected = sel, onSelect = { sel = it },
    modifier = Modifier.align(Alignment.BottomCenter),
)