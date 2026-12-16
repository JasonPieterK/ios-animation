// Example wiring
val state = rememberFloatingSheetState(SheetStyle.Inset)
FloatingSheetHost(state, sheet = {
    SheetHeader("Usage", onClose = { scope.launch { state.hide() } })
    SheetCard { Text("41% used") }
}) {
    HomeScreen(onUsageClick = { scope.launch { state.show() } })
}