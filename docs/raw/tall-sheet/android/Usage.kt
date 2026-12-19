// Example wiring
val state = rememberFloatingSheetState(SheetStyle.Docked)
FloatingSheetHost(state, sheet = {
    SheetHeader("Activity", onClose = { scope.launch { state.hide() } })
    SheetCard { Text("Environment") }
}) {
    HomeScreen(onActivityClick = { scope.launch { state.show() } })
}