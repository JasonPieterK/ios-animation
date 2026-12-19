// Example wiring
val pager = rememberPagerState { 4 }
TabBarSwipeTabs(
    labels = listOf("Beans", "Brew", "Cafes", "Bag"),
    state = pager,
) { index -> ScreenFor(index) }