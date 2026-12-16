// Example wiring
val state = rememberBannerState()
BannerHost(state) { AppNav() }
LaunchedEffect(event) { state.show(BannerData("Alex", "Lunch at 1?")) }