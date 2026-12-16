// Example wiring
var on by remember { mutableStateOf(false) }
ToggleSwitch(checked = on, onCheckedChange = { on = it })