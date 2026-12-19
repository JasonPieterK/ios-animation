// Example wiring
SwipeActionRow(
    actions = listOf(SwipeAction("Mute", Color.Gray) { }, SwipeAction("Delete", Color.Red) { onDelete() }),
) { Text("Row") }