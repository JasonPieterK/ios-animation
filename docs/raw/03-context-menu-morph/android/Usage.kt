// Example wiring
var open by remember { mutableStateOf(false) }
Box(Modifier.fillMaxSize()) {
    ChatScreen(onMoreClick = { open = true })
    MorphMenu(open, { open = false }, Modifier.align(Alignment.TopEnd).padding(top = 56.dp, end = 16.dp)) {
        MenuItem("Pin", Icons.Default.Add) { open = false }
        MenuItem("Rename", Icons.Default.Edit) { open = false }
        MenuDivider()
        MenuItem("Archive", Icons.Default.Delete) { open = false }
    }
}