// Example wiring
var query by remember { mutableStateOf("") }
SearchAtBottom(
    query = query, onQueryChange = { query = it },
    results = places.filter { it.name.contains(query, true) }.take(3).map { SearchResult(it.id, it.name, it.detail) },
    onResult = { /* open it */ },
) {
    /* page content: blurred and dimmed while the keyboard is up */
}