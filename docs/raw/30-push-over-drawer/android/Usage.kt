// Example wiring
var open by remember { mutableStateOf(false) }
PushOverDrawer(open, onOpenChange = { open = it },
    drawer = { item ->
        ProfileHeader(Modifier.then(item(0)))
        listOf("Home", "Library", "Downloads").forEachIndexed { i, t -> MenuRow(t, Modifier.then(item(i + 1))) }
    }) {
    HomeScreen(onMenuClick = { open = true })
}