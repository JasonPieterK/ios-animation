// Example wiring
val state = rememberFloatingSheetState(SheetStyle.Page)
FloatingSheetHost(state, sheet = {
    SheetHeader("Subscriptions", onClose = { scope.launch { state.hide() } })
    SheetCard { Text("WhatsApp Plus") }
}) {
    SettingsScreen(onSubscriptionsClick = { scope.launch { state.show() } })
}