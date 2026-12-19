# Where to use each animation

Tell your agent the **code**. Example: *"Build OVL-01 on the chat top bar."* Agents read `animations/<folder>/SPEC.md`.

| Code | Name | Folder | Good for |
|---|---|---|---|
| `SHT-01` | Floating sheet | `01-floating-sheet-scaled` | Settings: tap 'Settings' in the profile menu or tab bar. |
| `SHT-03` | Tall sheet | `04-docked-sheet-full-height` | Activity or history list opened from a header button. |
| `SHT-04` | Resizable sheet | `19-sheet-detents` | Maps-style place card: peek at medium, expand to read details. |
| `NAV-01` | Push screen | `05-push-navigation-slide` | List to detail (a session, a task, a message). |
| `NAV-02` | Sidebar | `06-sidebar-reveal` | Main navigation: Projects, Code, Artifacts, Recents. |
| `NAV-03` | Sidebar card | `08-sidebar-scaled-card` | Workspace or channel switcher (Everything, channels, folders, New channel). |
| `NAV-04` | Big title | `12-large-title-collapse` | Inbox or mail list screen. |
| `NAV-05` | Tab highlight | `18-tab-bar-selection` | Main app shell: Home, Search, Library, Profile. |
| `NAV-06` | Swipe back anywhere | `23-swipe-back-anywhere` | Any pushed detail screen: list to detail, feed to post, settings sub-pages. |
| `NAV-07` | Push drawer | `30-push-over-drawer` | Main navigation of a media, notes or mail app where the profile sits at the top of the menu. |
| `NAV-08` | Hero title | `31-hero-title-collapse` | Place, trail or destination detail pages with a hero photo. |
| `TAB-01` | Shrinking tab bar | `22-tab-bar-shrink-on-scroll` | Travel or listing app: Explore, Saved, Trips, You with a search button. |
| `TAB-03` | Tab bar with menu | `25-tab-bar-grows-into-menu` | Recipe, notes or finance app: a create menu that comes out of the bottom bar. |
| `TAB-04` | Swipe between tabs | `26-tab-bar-swipe-between-tabs` | Coffee, plants or shop app: 4 sections, each a full page of cards. |
| `TAB-05` | Animated tab icons | `27-tab-bar-animated-icons` | Plant, habit or weather app: each tab icon reacts in its own way (leaf grows, drop falls). |
| `TAB-06` | Hold for shortcuts | `28-tab-bar-hold-for-shortcuts` | Smart-home or settings app: hold Scenes to pick a scene. |
| `OVL-01` | Pop-up menu | `03-context-menu-morph` | Chat or session screen: the '...' button in the top bar (Pin, Rename, Share, Archive). |
| `OVL-02` | Alert | `15-alert-dialog` | Confirm delete of a chat or project. |
| `OVL-03` | Action sheet | `16-action-sheet` | Message long-press options (Copy, Share, Delete). |
| `OVL-04` | Top banner | `17-banner-notification` | New message while in another screen. |
| `SRC-01` | Expanding search | `07-search-bar-expand` | Sessions or chat list: search plus 'New session' pill at the bottom. |
| `SRC-02` | Bottom search | `29-search-at-the-bottom` | Travel or stays app: search bar at the bottom of the home feed. |
| `CTL-01` | Toggle | `09-toggle-switch` | Settings rows: notifications, sync, dark mode. |
| `CTL-02` | Segmented control | `10-segmented-control` | Filter row above a list: All / Unread / Starred. |
| `CTL-03` | Wheel picker | `20-picker-wheel` | Time or duration picker in a reminder sheet. |
| `LST-01` | Pull to refresh | `11-pull-to-refresh` | Chat or session list: refresh recents. |
| `LST-02` | Swipe row | `13-swipe-actions` | Mail-style inbox: archive and delete. |

## SHT-01 · Floating sheet

**Where to put it**
- Settings: tap 'Settings' in the profile menu or tab bar.
- Account switcher: tap the avatar in the top bar.
- Share or export options after tapping a Share button.
- Any secondary screen that should keep the main page visible behind it.

**Prompt to copy**
> Build the "Floating sheet" motion for the Settings screen. Open it when the user taps the Settings row in the profile menu.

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

## SHT-03 · Tall sheet

**Where to put it**
- Activity or history list opened from a header button.
- Long forms or pickers that need nearly the full screen.
- Content that should feel like a second screen but keeps the page visible at the top.

**Prompt to copy**
> Build the "Tall sheet" motion for the Activity screen. Open it from the clock button in the header.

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

## SHT-04 · Resizable sheet

**Where to put it**
- Maps-style place card: peek at medium, expand to read details.
- Filter or share panel that can grow to full content.
- Playlist or order details over a content page.
- Comment thread sheet over a feed.

**Prompt to copy**
> Build the "Resizable sheet" motion for the order details panel, opening at medium and expandable to large.

**Wiring**
```kotlin
DetentSheet(
    page = { Feed() },
    sheet = { OrderDetails() },
    initialDetent = Detent.Medium,
)
```

## NAV-01 · Push screen

**Where to put it**
- List to detail (a session, a task, a message).
- Home to Scheduled tasks or another full screen.
- Any drill-down inside the main navigation.

**Prompt to copy**
> Build the "Push screen" motion for going from the Sessions list to the Session detail screen, with edge-swipe back.

**Wiring**
```kotlin
var pushed by remember { mutableStateOf(false) }
PushNavigation(pushed, onBack = { pushed = false },
    root = { SessionsList(onItemClick = { pushed = true }) },
    detail = { SessionDetail(onBack = { pushed = false }) })
```

## NAV-02 · Sidebar

**Where to put it**
- Main navigation: Projects, Code, Artifacts, Recents.
- Account or workspace switcher.
- Any top-level menu that replaces a bottom tab bar.

**Prompt to copy**
> Build the "Sidebar" motion as the main navigation. Open it from the hamburger icon in the home top bar.

**Wiring**
```kotlin
val state = rememberSidebarState()
SidebarHost(state, sidebar = { MainNavigation(onItemClick = { scope.launch { state.close() } }) }) {
    HomeScreen(onMenuClick = { scope.launch { state.open() } })
}
```

## NAV-03 · Sidebar card

**Where to put it**
- Workspace or channel switcher (Everything, channels, folders, New channel).
- Main navigation on dark-themed apps where a flat slide would look heavy.
- Any sidebar where the page should feel like a card lifted off the background.

**Prompt to copy**
> Build the "Sidebar card" motion as the channel sidebar. Open it from the menu icon in the chat top bar; keep the 'Claude Duet' title fixed and fade in the channel list.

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

## NAV-04 · Big title

**Where to put it**
- Inbox or mail list screen.
- Settings root screen.
- Files or documents library.
- Search results with a long list.

**Prompt to copy**
> Build the "Big title" motion on the Settings screen so the big title shrinks into the top bar as the list scrolls.

**Wiring**
```kotlin
LargeTitleScaffold(title = "Settings") { listState ->
    LazyColumn(state = listState) { items(40) { Text("Row $it") } }
}
```

## NAV-05 · Tab highlight

**Where to put it**
- Main app shell: Home, Search, Library, Profile.
- Chat app: Chats, Projects, Code, Settings.
- Shop app: Browse, Cart, Orders, Account.

**Prompt to copy**
> Build the "Tab highlight" motion as the bottom navigation of the app with four tabs.

**Wiring**
```kotlin
var sel by remember { mutableIntStateOf(0) }
SelectionTabBar(
    labels = listOf("Home", "Search", "Library", "Profile"),
    selected = sel,
    onSelect = { sel = it },
)
```

## NAV-06 · Swipe back anywhere

**Where to put it**
- Any pushed detail screen: list to detail, feed to post, settings sub-pages.
- Full-screen stacks where an edge strip is too small to hit one-handed.
- Screens with a fixed bottom tab bar that stays put during the swipe.

**Prompt to copy**
> Build the "Swipe back anywhere" motion for the Lessons list to Lesson detail screen. A right drag anywhere on the detail goes back, vertical scrolling still works.

**Wiring**
```kotlin
var open by remember { mutableStateOf(false) }
SwipeBackAnywhere(open, onBack = { open = false },
    root = { LessonList(onItemClick = { open = true }) },
    detail = { LessonDetail() })
```

## NAV-07 · Push drawer

**Where to put it**
- Main navigation of a media, notes or mail app where the profile sits at the top of the menu.
- Account or workspace switcher that keeps a peek of the current screen.
- Any hamburger menu that should feel like pushing the page away, not sliding over it.

**Prompt to copy**
> Build the "Push drawer" motion as the main menu of the Home screen. The hamburger button opens it, the visible strip of the page closes it.

**Wiring**
```kotlin
var open by remember { mutableStateOf(false) }
PushOverDrawer(open, onOpenChange = { open = it },
    drawer = { item ->
        ProfileHeader(Modifier.then(item(0)))
        listOf("Home", "Library", "Downloads").forEachIndexed { i, t -> MenuRow(t, Modifier.then(item(i + 1))) }
    }) {
    HomeScreen(onMenuClick = { open = true })
}
```

## NAV-08 · Hero title

**Where to put it**
- Place, trail or destination detail pages with a hero photo.
- Playlist, album or profile pages with a cover block above a list.
- Product category pages with a banner above the items.

**Prompt to copy**
> Build the "Hero title" motion for the Trail Region screen: big title and subtitle over a hero image, list below. The title shrinks into the top bar while the list scrolls.

**Wiring**
```kotlin
HeroTitleCollapse(
    title = "Dolomites", subtitle = "ITALY · 24 TRAILS",
    navigationIcon = { BackButton() }, actionIcon = { ShareButton() },
    hero = { TrailHeroImage() },
) {
    trails.forEach { TrailCard(it) }
}
```

## TAB-01 · Shrinking tab bar

**Where to put it**
- Travel or listing app: Explore, Saved, Trips, You with a search button.
- Feed or photo list where the bar should get out of the way while reading.
- Music or media app: Home, Search, Library, Radio over a long track list.
- Any main list with a floating bottom bar.

**Prompt to copy**
> Build the "Shrinking tab bar" motion as the floating bottom bar of the Explore list. It shrinks to one circle when the user scrolls down and expands when they scroll up.

**Wiring**
```kotlin
val state = rememberTabBarShrinkState()
val scroll = rememberTabBarShrinkScroll(state, isAtTop = { listState.firstVisibleItemIndex == 0 && listState.firstVisibleItemScrollOffset == 0 })
var sel by remember { mutableIntStateOf(0) }
Box(Modifier.fillMaxSize()) {
    LazyColumn(state = listState, modifier = Modifier.nestedScroll(scroll)) { /* items */ }
    TabBarShrink(
        labels = listOf("Explore", "Saved", "Trips", "You"),
        selected = sel, onSelect = { sel = it }, state = state,
        modifier = Modifier.align(Alignment.BottomCenter),
    )
}
```

## TAB-03 · Tab bar with menu

**Where to put it**
- Recipe, notes or finance app: a create menu that comes out of the bottom bar.
- Any app whose bottom bar has one primary add button.
- Quick-actions menu that should feel attached to the bar.

**Prompt to copy**
> Build the "Tab bar with menu" motion on the bottom bar. Tapping the round add button makes the bar grow upward into a menu panel with a springy overshoot; tabs fade out, the page blurs and dims, menu rows fade in one by one.

**Wiring**
```kotlin
val state = rememberTabBarGrowsIntoMenuState()
Box(Modifier.fillMaxSize()) {
    Box(Modifier.fillMaxSize().menuBackdrop(state)) { /* page */ }
    TabBarGrowsIntoMenu(
        state = state,
        tabs = { i -> /* icon i */ }, tabCount = 4,
        items = listOf("New list", "Scan", "Add recipe", "Plan week"),
        onItem = { /* ... */ state.close() },
        modifier = Modifier.align(Alignment.BottomCenter),
    )
}
```

## TAB-04 · Swipe between tabs

**Where to put it**
- Coffee, plants or shop app: 4 sections, each a full page of cards.
- Media app: Songs, Albums, Artists, Playlists.
- Any app with 3-5 peer sections where swiping feels natural.

**Prompt to copy**
> Build the "Swipe between tabs" motion as the main screen. Pages swipe sideways and the floating bar's capsule follows the swipe.

**Wiring**
```kotlin
val pager = rememberPagerState { 4 }
TabBarSwipeTabs(
    labels = listOf("Beans", "Brew", "Cafes", "Bag"),
    state = pager,
) { index -> ScreenFor(index) }
```

## TAB-05 · Animated tab icons

**Where to put it**
- Plant, habit or weather app: each tab icon reacts in its own way (leaf grows, drop falls).
- Playful consumer app with 4-5 tabs.
- Any bottom bar where the tap needs a small reward.

**Prompt to copy**
> Build the "Animated tab icons" motion as the bottom bar. Each tab icon plays a short one-shot animation when tapped.

**Wiring**
```kotlin
var sel by remember { mutableIntStateOf(0) }
TabBarAnimatedIcons(
    labels = listOf("Plants", "Water", "Schedule", "Profile"),
    selected = sel, onSelect = { sel = it },
    modifier = Modifier.align(Alignment.BottomCenter),
)
```

## TAB-06 · Hold for shortcuts

**Where to put it**
- Smart-home or settings app: hold Scenes to pick a scene.
- Social or media app: hold Compose or Library for new post, upload, playlist shortcuts.
- Shopping app: hold Orders or Cart for recent orders, track, reorder.
- Any bottom tab bar where a tab has 3-5 quick actions.

**Prompt to copy**
> Build the "Hold for shortcuts" motion on the main bottom tab bar. Long-pressing the Scenes tab fills a ring, blurs and dims the page and pops a shortcut card above the tab.

**Wiring**
```kotlin
var sel by remember { mutableIntStateOf(0) }
TabBarHoldShortcuts(
    tabs = listOf("Home", "Rooms", "Scenes", "Climate"),
    selected = sel, onSelect = { sel = it },
    shortcuts = { tab -> if (tab == 2) listOf(ShortcutItem("Good morning", "Blinds up"), ShortcutItem("Movie night", "Dim lights")) else emptyList() },
    onShortcut = { tab, index -> /* run it */ },
) {
    /* page content: blurred and dimmed while the card is open */
}
```

## OVL-01 · Pop-up menu

**Where to put it**
- Chat or session screen: the '...' button in the top bar (Pin, Rename, Share, Archive).
- List row overflow: the '...' on a card.
- Any toolbar button that opens 4 to 8 quick actions.

**Prompt to copy**
> Build the "Pop-up menu" motion on the '...' button in the chat screen top bar with items Pin, Rename, Share, Archive, Send feedback.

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

## OVL-02 · Alert

**Where to put it**
- Confirm delete of a chat or project.
- Sign out confirmation.
- Discard unsaved draft.
- Permission rationale before a system prompt.

**Prompt to copy**
> Build the "Alert" motion as the delete-chat confirmation, shown from the chat menu Delete item.

**Wiring**
```kotlin
var show by remember { mutableStateOf(false) }
AlertDialogHost(visible = show, title = "Delete chat?", message = "This cannot be undone.", buttons = listOf(AlertButton("Cancel") { show = false }, AlertButton("Delete", destructive = true) { show = false; vm.delete() }), onDismissRequest = { show = false })
```

## OVL-03 · Action sheet

**Where to put it**
- Message long-press options (Copy, Share, Delete).
- Attach menu (Camera, Photos, File).
- Profile photo change.
- Share/export choices from a document.

**Prompt to copy**
> Build the "Action sheet" motion for the attach button in the chat composer with Photos, Camera, File and a Cancel group.

**Wiring**
```kotlin
var show by remember { mutableStateOf(false) }
ActionSheetHost(visible = show, actions = listOf(SheetAction("Photos") { pick() }, SheetAction("Delete", destructive = true) { del() }), onDismissRequest = { show = false })
```

## OVL-04 · Top banner

**Where to put it**
- New message while in another screen.
- Background upload finished.
- Offline/online status change.
- Timer or reminder fired.

**Prompt to copy**
> Build the "Top banner" motion to show an in-app message-received banner over any screen.

**Wiring**
```kotlin
val state = rememberBannerState()
BannerHost(state) { AppNav() }
LaunchedEffect(event) { state.show(BannerData("Alex", "Lunch at 1?")) }
```

## SRC-01 · Expanding search

**Where to put it**
- Sessions or chat list: search plus 'New session' pill at the bottom.
- Any list screen with a bottom action bar.
- Filter fields that should sit just above the keyboard.

**Prompt to copy**
> Build the "Expanding search" motion at the bottom of the Sessions list, with a 'New session' pill as the action.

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

## SRC-02 · Bottom search

**Where to put it**
- Travel or stays app: search bar at the bottom of the home feed.
- Maps or places app: place search within thumb reach.
- Music or podcast app: quick find above the keyboard.
- Any large-phone app where the top search bar is hard to reach.

**Prompt to copy**
> Build the "Bottom search" motion as the home screen's search. The field floats near the bottom, rides on the keyboard, blurs the page, and shows up to three result rows above it as the user types.

**Wiring**
```kotlin
var query by remember { mutableStateOf("") }
SearchAtBottom(
    query = query, onQueryChange = { query = it },
    results = places.filter { it.name.contains(query, true) }.take(3).map { SearchResult(it.id, it.name, it.detail) },
    onResult = { /* open it */ },
) {
    /* page content: blurred and dimmed while the keyboard is up */
}
```

## CTL-01 · Toggle

**Where to put it**
- Settings rows: notifications, sync, dark mode.
- Form option inside a bottom sheet.
- Permission toggles in onboarding.
- Per-item enable switch in a list.

**Prompt to copy**
> Build the "Toggle" motion as the notifications toggle in the settings list, with thumb stretch on press.

**Wiring**
```kotlin
var on by remember { mutableStateOf(false) }
ToggleSwitch(checked = on, onCheckedChange = { on = it })
```

## CTL-02 · Segmented control

**Where to put it**
- Filter row above a list: All / Unread / Starred.
- Day / Week / Month switcher in a calendar header.
- Chat settings: Model A / Model B / Model C.
- Map/list view mode switch.

**Prompt to copy**
> Build the "Segmented control" motion as the All/Unread/Starred filter above the inbox list.

**Wiring**
```kotlin
var sel by remember { mutableIntStateOf(0) }
SegmentedControl(listOf("All", "Unread", "Starred"), sel, onSelect = { sel = it })
```

## CTL-03 · Wheel picker

**Where to put it**
- Time or duration picker in a reminder sheet.
- Date picker in a scheduling form.
- Single-choice list such as unit or country code.
- Sort or filter option inside a SHT-04 detent sheet.

**Prompt to copy**
> Build the "Wheel picker" motion for choosing the reminder hour in the schedule form.

**Wiring**
```kotlin
var idx by remember { mutableIntStateOf(8) }
WheelPicker(items = (0..23).map { "%02d".format(it) }, selectedIndex = idx, onSelected = { idx = it })
```

## LST-01 · Pull to refresh

**Where to put it**
- Chat or session list: refresh recents.
- Feed or inbox list.
- Orders / history screen.
- Any LazyColumn that mirrors server state.

**Prompt to copy**
> Build the "Pull to refresh" motion on the sessions list, calling reload() when released past the threshold.

**Wiring**
```kotlin
var refreshing by remember { mutableStateOf(false) }
PullToRefreshBox(refreshing, onRefresh = { scope.launch { refreshing = true; reload(); refreshing = false } }) {
    LazyColumn { items(rows) { RowItem(it) } }
}
```

## LST-02 · Swipe row

**Where to put it**
- Mail-style inbox: archive and delete.
- Task list: complete and flag.
- Chat list: mute and delete.
- Notes list: pin and delete.

**Prompt to copy**
> Build the "Swipe row" motion on the chat list with Mute and Delete, full swipe deletes.

**Wiring**
```kotlin
SwipeActionRow(
    actions = listOf(SwipeAction("Mute", Color.Gray) { }, SwipeAction("Delete", Color.Red) { onDelete() }),
) { Text("Row") }
```

## Combining
- Main screen = NAV-02 sidebar around a list; row tap = NAV-01 push; header `...` = OVL-01 menu; header buttons = SHT-01/02/03 sheets; bottom bar = SRC-01.
- Do not stack two sheets. Close one before opening another.
