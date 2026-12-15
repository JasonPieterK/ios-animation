# Where to use each animation

Tell your agent the **code**. Example: *"Build ANIM-03 on the chat top bar."* Agents read `animations/<folder>/SPEC.md`.

| Code | Name | Folder | Good for |
|---|---|---|---|
| `ANIM-01` | Floating Sheet · Scaled Page | `01-floating-sheet-scaled` | Settings: tap 'Settings' in the profile menu or tab bar. |
| `ANIM-02` | Floating Sheet · Inset | `02-floating-sheet-inset` | Usage or quota details from a header button. |
| `ANIM-03` | Context Menu · Morph | `03-context-menu-morph` | Chat or session screen: the '...' button in the top bar (Pin, Rename, Share, Archive). |
| `ANIM-04` | Docked Sheet · Full Height | `04-docked-sheet-full-height` | Activity or history list opened from a header button. |
| `ANIM-05` | Push Navigation · Slide | `05-push-navigation-slide` | List to detail (a session, a task, a message). |
| `ANIM-06` | Sidebar · Reveal | `06-sidebar-reveal` | Main navigation: Projects, Code, Artifacts, Recents. |
| `ANIM-07` | Search Bar · Expand | `07-search-bar-expand` | Sessions or chat list: search plus 'New session' pill at the bottom. |
| `ANIM-08` | Sidebar · Scaled Card | `08-sidebar-scaled-card` | Workspace or channel switcher (Everything, channels, folders, New channel). |

## ANIM-01 · Floating Sheet · Scaled Page

**Where to put it**
- Settings: tap 'Settings' in the profile menu or tab bar.
- Account switcher: tap the avatar in the top bar.
- Share or export options after tapping a Share button.
- Any secondary screen that should keep the main page visible behind it.

**Prompt to copy**
> Build ANIM-01 (Floating Sheet · Scaled Page) for the Settings screen. Open it when the user taps the Settings row in the profile menu.

**Wiring**
```kotlin
val state = rememberFloatingSheetState(SheetStyle.Scaled)
val scope = rememberCoroutineScope()
FloatingSheetHost(state, sheet = {
    SheetHeader("Settings", onClose = { scope.launch { state.hide() } })
    SheetCard { Text("Accounts") }
}) {
    ProfileScreen(onSettingsClick = { scope.launch { state.show() } })
}
```

## ANIM-02 · Floating Sheet · Inset

**Where to put it**
- Usage or quota details from a header button.
- Quick filters or sort options on a list screen.
- Short info panels (status, details) that need half the screen.
- Anywhere a small floating panel is enough and the page must stay still.

**Prompt to copy**
> Build ANIM-02 (Floating Sheet · Inset) as the Usage panel. Open it from the 'Usage' button in the top bar.

**Wiring**
```kotlin
val state = rememberFloatingSheetState(SheetStyle.Inset)
FloatingSheetHost(state, sheet = {
    SheetHeader("Usage", onClose = { scope.launch { state.hide() } })
    SheetCard { Text("41% used") }
}) {
    HomeScreen(onUsageClick = { scope.launch { state.show() } })
}
```

## ANIM-03 · Context Menu · Morph

**Where to put it**
- Chat or session screen: the '...' button in the top bar (Pin, Rename, Share, Archive).
- List row overflow: the '...' on a card.
- Any toolbar button that opens 4 to 8 quick actions.

**Prompt to copy**
> Build ANIM-03 (Context Menu · Morph) on the '...' button in the chat screen top bar with items Pin, Rename, Share, Archive, Send feedback.

**Wiring**
```kotlin
var open by remember { mutableStateOf(false) }
Box(Modifier.fillMaxSize()) {
    ChatScreen(onMoreClick = { open = true })
    MorphMenu(open, { open = false }, Modifier.align(Alignment.TopEnd).padding(top = 56.dp, end = 16.dp)) {
        MenuItem("Pin", Icons.Default.Add) { open = false }
        MenuItem("Rename", Icons.Default.Edit) { open = false }
        MenuDivider()
        MenuItem("Archive", Icons.Default.Delete) { open = false }
    }
}
```

## ANIM-04 · Docked Sheet · Full Height

**Where to put it**
- Activity or history list opened from a header button.
- Long forms or pickers that need nearly the full screen.
- Content that should feel like a second screen but keeps the page visible at the top.

**Prompt to copy**
> Build ANIM-04 (Docked Sheet · Full Height) for the Activity screen. Open it from the clock button in the header.

**Wiring**
```kotlin
val state = rememberFloatingSheetState(SheetStyle.Docked)
FloatingSheetHost(state, sheet = {
    SheetHeader("Activity", onClose = { scope.launch { state.hide() } })
    SheetCard { Text("Environment") }
}) {
    HomeScreen(onActivityClick = { scope.launch { state.show() } })
}
```

## ANIM-05 · Push Navigation · Slide

**Where to put it**
- List to detail (a session, a task, a message).
- Home to Scheduled tasks or another full screen.
- Any drill-down inside the main navigation.

**Prompt to copy**
> Build ANIM-05 (Push Navigation · Slide) for going from the Sessions list to the Session detail screen, with edge-swipe back.

**Wiring**
```kotlin
var pushed by remember { mutableStateOf(false) }
PushNavigation(pushed, onBack = { pushed = false },
    root = { SessionsList(onItemClick = { pushed = true }) },
    detail = { SessionDetail(onBack = { pushed = false }) })
```

## ANIM-06 · Sidebar · Reveal

**Where to put it**
- Main navigation: Projects, Code, Artifacts, Recents.
- Account or workspace switcher.
- Any top-level menu that replaces a bottom tab bar.

**Prompt to copy**
> Build ANIM-06 (Sidebar · Reveal) as the main navigation. Open it from the hamburger icon in the home top bar.

**Wiring**
```kotlin
val state = rememberSidebarState()
SidebarHost(state, sidebar = { MainNavigation(onItemClick = { scope.launch { state.close() } }) }) {
    HomeScreen(onMenuClick = { scope.launch { state.open() } })
}
```

## ANIM-07 · Search Bar · Expand

**Where to put it**
- Sessions or chat list: search plus 'New session' pill at the bottom.
- Any list screen with a bottom action bar.
- Filter fields that should sit just above the keyboard.

**Prompt to copy**
> Build ANIM-07 (Search Bar · Expand) at the bottom of the Sessions list, with a 'New session' pill as the action.

**Wiring**
```kotlin
var expanded by remember { mutableStateOf(false) }
var query by remember { mutableStateOf("") }
Column(Modifier.fillMaxSize()) {
    SessionsList(query, Modifier.weight(1f))
    ExpandingSearchBar(expanded, { expanded = it }, query, { query = it }) {
        Button(onClick = { /* new session */ }) { Text("New session") }
    }
}
```

## ANIM-08 · Sidebar · Scaled Card

**Where to put it**
- Workspace or channel switcher (Everything, channels, folders, New channel).
- Main navigation on dark-themed apps where a flat slide would look heavy.
- Any sidebar where the page should feel like a card lifted off the background.

**Prompt to copy**
> Build ANIM-08 (Sidebar · Scaled Card) as the channel sidebar. Open it from the menu icon in the chat top bar; keep the 'Claude Duet' title fixed and fade in the channel list.

**Wiring**
```kotlin
val state = rememberSidebarCardState()
SidebarCardHost(
    state,
    sidebarHeader = { WorkspaceTitle() },
    sidebarContent = { ChannelList(onChannelClick = { scope.launch { state.close() } }) },
) {
    ChatScreen(onMenuClick = { scope.launch { state.open() } })
}
```

## Combining
- Main screen = ANIM-06 sidebar around a list; row tap = ANIM-05 push; header `...` = ANIM-03 menu; header buttons = ANIM-01/02/04 sheets; bottom bar = ANIM-07.
- Do not stack two sheets. Close one before opening another.
