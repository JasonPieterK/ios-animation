// Example wiring
LargeTitleScaffold(title = "Settings") { listState ->
    LazyColumn(state = listState) { items(40) { Text("Row $it") } }
}