# Design Guidelines - Music Finder App

This document outlines the platform-specific design decisions for iOS and Android.

## Design Philosophy

### iOS (Human Interface Guidelines)
- **Minimalism**: Clean, uncluttered interface
- **Typography**: iOS system font (SF Pro), large titles
- **Colors**: System colors, semantic naming
- **Depth**: Subtle shadows, minimal elevation
- **Interactions**: Haptic feedback, smooth animations

### Android (Material Design)
- **Bold & Graphic**: Colorful, visual hierarchy
- **Typography**: Roboto, clear hierarchy
- **Colors**: Primary/accent colors, material palette
- **Depth**: Elevation with shadows
- **Interactions**: Touch ripples, vibration feedback

---

## Component Breakdown

### 1. Header / Navigation Bar

#### iOS
```
- Large title (34pt, bold)
- White background
- Thin bottom border (0.5px)
- Search bar: light gray (#f2f2f7)
- Rounded corners (12px)
```

#### Android
```
- Colored header (#4facfe gradient)
- White title on color (28pt)
- Rounded bottom corners (28px)
- Search bar: white on colored bg
- Elevation: 8dp
```

### 2. Tabs

#### iOS
```
- Flat design
- Active: 2px bottom border (#007AFF)
- Icon + text horizontal
- Subtle gray inactive (#999)
```

#### Android
```
- Material tabs
- Active: 3px bottom border (#4facfe)
- Slight elevation on background
- Bolder inactive state
```

### 3. Genre Pills

#### iOS
```
- Light gray background (#f2f2f7)
- 1px border (#e5e5ea)
- Active: solid blue (#007AFF)
- Rounded (18px)
- Spacing: 10px
```

#### Android
```
- Solid gray background (#f0f0f0)
- Active: primary blue (#4facfe)
- Elevation on active (3dp)
- Rounded (20px)
- Spacing: 10px
```

### 4. Track Cards

#### iOS
```
- White background
- Soft shadow (opacity 0.1)
- 1px border (#f0f0f0)
- Rounded corners (16px)
- Artwork rounded (12px)
- Favorite btn: light gray bg
```

#### Android
```
- White background
- Material elevation (3dp)
- Rounded corners (12px)
- Artwork rounded (8px)
- Play button elevation (2dp)
```

### 5. Buttons & Controls

#### iOS
```
- Play button: solid blue, rounded (12px)
- Soft shadow on button
- Heart outline when inactive
- SF Symbols icons
```

#### Android
```
- Play button: solid blue, rounded (20px)
- Material elevation
- Heart outline when inactive
- Material icons
```

---

## Typography Scale

### iOS
```
- Large Title: 34pt, Bold (-0.5 letter-spacing)
- Title: 17pt, Semibold (-0.3 letter-spacing)
- Body: 17pt, Regular
- Subhead: 15pt, Regular
- Caption: 13pt, Regular
```

### Android
```
- Headline: 28pt, Bold (0.5 letter-spacing)
- Title: 16pt, Bold
- Body: 16pt, Regular
- Subhead: 14pt, Regular
- Caption: 13pt, Regular
```

---

## Color Palette

### iOS
```
Primary: #007AFF (iOS Blue)
Background: #f2f2f7 (System Background)
Card: #ffffff
Border: #d1d1d6
Text Primary: #000000
Text Secondary: #666666
Text Tertiary: #999999
Favorite: #ff4d4f
```

### Android
```
Primary: #4facfe (Material Blue)
Background: #fafafa
Card: #ffffff
Border: #e0e0e0
Text Primary: #111111
Text Secondary: #555555
Text Tertiary: #888888
Favorite: #ff4d4f
```

---

## Spacing System

### iOS
```
xs: 4px
sm: 8px
md: 12px
lg: 16px
xl: 20px
xxl: 24px
```

### Android
```
xs: 4px
sm: 8px
md: 12px
lg: 16px (baseline grid)
xl: 20px
xxl: 24px
```

---

## Interaction Patterns

### iOS
- **Haptic Feedback**: Light impact on button tap, medium on favorite, success on play
- **Animations**: Spring animations (0.3s)
- **Gestures**: Standard iOS swipe patterns

### Android
- **Vibration**: 20ms on tap, 50ms on error, pattern on success
- **Ripple Effects**: Material ripple on touchable elements
- **Animations**: Material motion (250ms ease-in-out)

---

## Accessibility

### Both Platforms
- Dynamic type support
- Color contrast ratios (WCAG AA)
- Touch target sizes (44x44 iOS, 48x48 Android)
- Screen reader labels
- Focus indicators

---

## Implementation Notes

All platform-specific styles use `Platform.select()` and `Platform.OS` checks. Key files:
- `App.js` — Main platform branching
- `components/TrackCard.js` — Card styling
- `utils/haptics.js` — Feedback utilities

The design ensures each platform feels native while maintaining brand consistency.
