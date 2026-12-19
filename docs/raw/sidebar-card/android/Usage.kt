// Example wiring
val state = rememberSidebarCardState()
SidebarCardHost(
    state,
    sidebarHeader = { WorkspaceTitle() },
    sidebarContent = { ChannelList(onChannelClick = { scope.launch { state.close() } }) },
) {
    ChatScreen(onMenuClick = { scope.launch { state.open() } })
}