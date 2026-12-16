// Example wiring
var pushed by remember { mutableStateOf(false) }
PushNavigation(pushed, onBack = { pushed = false },
    root = { SessionsList(onItemClick = { pushed = true }) },
    detail = { SessionDetail(onBack = { pushed = false }) })