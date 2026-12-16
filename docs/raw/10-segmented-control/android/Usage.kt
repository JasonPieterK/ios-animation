// Example wiring
var sel by remember { mutableIntStateOf(0) }
SegmentedControl(listOf("All", "Unread", "Starred"), sel, onSelect = { sel = it })