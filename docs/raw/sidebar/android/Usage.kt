// Example wiring
val state = rememberSidebarState()
SidebarHost(state, sidebar = { MainNavigation(onItemClick = { scope.launch { state.close() } }) }) {
    HomeScreen(onMenuClick = { scope.launch { state.open() } })
}