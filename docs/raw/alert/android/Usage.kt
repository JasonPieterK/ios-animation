// Example wiring
var show by remember { mutableStateOf(false) }
AlertDialogHost(visible = show, title = "Delete chat?", message = "This cannot be undone.", buttons = listOf(AlertButton("Cancel") { show = false }, AlertButton("Delete", destructive = true) { show = false; vm.delete() }), onDismissRequest = { show = false })