// Example wiring
var refreshing by remember { mutableStateOf(false) }
PullToRefreshBox(refreshing, onRefresh = { scope.launch { refreshing = true; reload(); refreshing = false } }) {
    LazyColumn { items(rows) { RowItem(it) } }
}