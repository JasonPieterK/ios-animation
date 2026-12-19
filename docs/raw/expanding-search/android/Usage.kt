// Example wiring
var expanded by remember { mutableStateOf(false) }
var query by remember { mutableStateOf("") }
Column(Modifier.fillMaxSize()) {
    SessionsList(query, Modifier.weight(1f))
    ExpandingSearchBar(expanded, { expanded = it }, query, { query = it }) {
        Button(onClick = { /* new session */ }) { Text("New session") }
    }
}