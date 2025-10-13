# Music Finder (Expo)

A feature-rich Music Finder app with **platform-specific design** for iOS and Android, using the iTunes Search API with audio preview, favorites, and genre filters.

## Features

✨ **Core Features**
- 🔍 Search songs by artist or track name
- 🎵 In-app audio preview playback (play/pause)
- ❤️ Save favorite tracks (persisted with AsyncStorage)
- 🎸 Genre filters (Pop, Rock, Hip Hop, Jazz, Electronic)
- 📱 Dual tabs: Search & Favorites
- 🎨 Clean UI with album artwork

🎯 **Platform-Specific Design**
- **iOS**: Flat design, iOS-style navigation, SF Pro typography, haptic feedback
- **Android**: Material Design, elevation/shadows, Roboto typography, vibration feedback
- Adaptive colors, spacing, and interaction patterns for each platform

## How to run

1. Install dependencies:

```powershell
npm install
```

2. Start Expo dev server:

```powershell
npm run start
```

3. Open the project on your device/emulator using the Expo Dev Tools.

## Project Structure

- `App.js` — Main UI with tabs, genre filters, and track list
- `services/musicService.js` — iTunes Search API wrapper
- `services/favoritesService.js` — AsyncStorage-based favorites management
- `components/TrackCard.js` — Track card with audio player and favorite button

## Technologies

- React Native (Expo)
- expo-av — Audio playback
- expo-haptics — Haptic/vibration feedback
- @react-native-async-storage/async-storage — Local storage
- iTunes Search API — Music data

## Platform Design Details

### iOS Design
- **Typography**: Large titles (34pt), SF Pro font style
- **Colors**: iOS blue (#007AFF), system grays
- **Components**: Flat search bar, minimal borders, iOS-style tabs
- **Interactions**: Haptic feedback on interactions (light, medium, success)
- **Spacing**: Generous padding, clean layouts

### Android Design  
- **Typography**: Material typography scale, Roboto weights
- **Colors**: Primary blue (#4facfe), material elevation
- **Components**: Rounded cards with elevation, material search bar
- **Interactions**: Vibration feedback, ripple effects
- **Spacing**: Material design spacing guidelines

## Usage Tips

- Tap genre pills to browse popular tracks by category
- Use the play button on each track to preview (30s)
- Tap the heart icon to save/unsave favorites
- Switch to "Favorites" tab to see your saved tracks

## Future Enhancements

- Playlist creation
- Share tracks with friends
- Advanced search filters (year, album, etc.)
- Queue and continuous playback
