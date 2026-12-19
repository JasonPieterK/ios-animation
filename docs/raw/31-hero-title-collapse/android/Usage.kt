// Example wiring
HeroTitleCollapse(
    title = "Dolomites", subtitle = "ITALY · 24 TRAILS",
    navigationIcon = { BackButton() }, actionIcon = { ShareButton() },
    hero = { TrailHeroImage() },
) {
    trails.forEach { TrailCard(it) }
}