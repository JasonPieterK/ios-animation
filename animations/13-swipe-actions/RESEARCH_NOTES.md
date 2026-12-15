# ANIM-13 notes

Sources:
- https://developer.apple.com/documentation/uikit/uiswipeactionsconfiguration : performsFirstActionWithFullSwipe flag
- https://developer.apple.com/documentation/uikit/uicontextualaction : contextual actions
- https://pub.dev/documentation/flutter_swipe_action_cell/3.1.5/core_cell/SwipeActionCell/fullSwipeFactor.html : third party default 0.75, only a reference point

Estimated values: actionWidthDp, actionCount, openOffsetDp, snapFraction, fullSwipeFraction, flingVelocityDpPerSec, directionLockDp, fullSwipeCollapseMs, rowHeightDp, spring

Gaps:
- No published number for button width or full-swipe threshold; all values estimated from typical devices (about 74-80 pt buttons).
- Whether the full-swipe action is allowed is an API flag (performsFirstActionWithFullSwipe, documented); the 0.6 trigger fraction is estimated.
