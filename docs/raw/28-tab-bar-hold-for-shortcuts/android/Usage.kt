// Example wiring
var sel by remember { mutableIntStateOf(0) }
TabBarHoldShortcuts(
    tabs = listOf("Home", "Rooms", "Scenes", "Climate"),
    selected = sel, onSelect = { sel = it },
    shortcuts = { tab -> if (tab == 2) listOf(ShortcutItem("Good morning", "Blinds up"), ShortcutItem("Movie night", "Dim lights")) else emptyList() },
    onShortcut = { tab, index -> /* run it */ },
) {
    /* page content: blurred and dimmed while the card is open */
}