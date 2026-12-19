// Example wiring
val state = rememberFloatingSheetState(SheetStyle.Scaled)
val scope = rememberCoroutineScope()
FloatingSheetHost(state, sheet = {
    SheetHeader("Settings", onClose = { scope.launch { state.hide() } })
    SheetCard { Text("Accounts") }
}) {
    ProfileScreen(onSettingsClick = { scope.launch { state.show() } })
}