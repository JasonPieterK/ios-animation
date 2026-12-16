// Example wiring
var idx by remember { mutableIntStateOf(8) }
WheelPicker(items = (0..23).map { "%02d".format(it) }, selectedIndex = idx, onSelected = { idx = it })