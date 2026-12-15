# ANIM-14 notes

Sources:
- https://gist.github.com/originell/6961057 : rubber band formula, constant 0.55
- https://medium.com/@esskeetit/scrolling-mechanics-of-uiscrollview-142adee1142c : deceleration mechanics
- https://www.holko.pl/2014/07/06/inertia-bouncing-rubber-banding-uikit-dynamics/ : inertia and bounce write-up

Estimated values: stopVelocityDpPerSec, spring

Gaps:
- 0.55 comes from community reverse engineering; two algebraic forms exist and are equivalent.
- Spring-back values estimated; the system uses its own critically-damped-like curve.
- 0.998/0.99 per-millisecond rates were not re-verified on a page this session.
