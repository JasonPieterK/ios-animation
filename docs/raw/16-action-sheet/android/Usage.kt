// Example wiring
var show by remember { mutableStateOf(false) }
ActionSheetHost(visible = show, actions = listOf(SheetAction("Photos") { pick() }, SheetAction("Delete", destructive = true) { del() }), onDismissRequest = { show = false })