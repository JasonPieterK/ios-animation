# Expo (React Native + Reanimated 4) version

Same motion as the Kotlin and HTML versions. **Motion only**: colours, text and icons come in through props.

## Single source
`catalog.json` → `python3 tools/build_expo.py` writes:
- `src/tokens.ts` (springs, corners, dismiss; from `tokens/motion-tokens.json`)
- `src/components/NN-name/values.ts` (per-animation numbers, colours removed)
- `src/index.ts`, `src/components.ts`, `example/animations.ts`

Do not hand-edit those. To tune: edit `catalog.json`, run `python3 tools/build.py` and `python3 tools/build_expo.py`. CI runs the build and `git diff --exit-code`.

## Springs
`springFromRatio(ratio, stiffness)` → `{ damping: 2 * ratio * sqrt(stiffness), stiffness, mass: 1 }`.
Tokens: `critical` 1.0 / 400, `snappy` 0.86 / 380, `gentle` 0.9 / 420.

## Layout
```
src/tokens.ts  src/springFromRatio.ts  src/reducedMotion.ts
src/components/NN-name/Name.tsx + values.ts   (one per ANIM-01 to ANIM-20)
example/   Expo Router app, one screen per animation
```

## Rules
- Hand-written: `Name.tsx` only. Springs, not tweens, unless the SPEC says tween.
- Interruptible, draggable where the SPEC says, back button closes overlays.
- Reduced motion: `useReducedMotion()` → `calmTiming` (short fade, no scale, bounce, parallax).
- **ANIM-09 to ANIM-20 are estimated values** (researched, not measured). Their `values.ts` carries `estimated = true`. Tune on device.

## Run the example
```
cd expo && npm install && npx expo start
npm run typecheck && npm test
```

## Use in an app (e.g. Pingr)
Consumers cannot `npm install` a sub-folder of a git repo. Copy the source instead:

```
# sync script: run from the app root; <path-to-ios-animation> = where you cloned this repo
rm -rf lib/ios && mkdir -p lib/ios && cp -R <path-to-ios-animation>/expo/src/. lib/ios/
```

Then `import { ToggleSwitch } from "@/lib/ios"` (or a relative path). Re-run after the repo changes; never edit `lib/ios/` by hand.
The app needs these peer deps: `react-native-reanimated` 4, `react-native-worklets`, `react-native-gesture-handler`, `expo-blur`, `react-native-svg`. Wrap the app in `GestureHandlerRootView`.
