// Example wiring
var open by remember { mutableStateOf(false) }
SwipeBackAnywhere(open, onBack = { open = false },
    root = { LessonList(onItemClick = { open = true }) },
    detail = { LessonDetail() })