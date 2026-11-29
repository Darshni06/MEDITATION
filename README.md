# Prana: Personal Pranayama & Meditation App

An offline-first Android app with voice-guided breath timers, streak tracking and progressive levels, built for one person's daily practice.

**Case study:** https://darshni-portfolio.pages.dev/ · Personal-use APK, not publicly distributed

## Why I built it
Meditation apps are paywalled, and none followed one specific, sequenced pranayama routine with full voice guidance. I wanted a routine that speaks every instruction aloud so the eyes never need to open.

## What it does
- **Morning (about 10 min, seated):** Vagus Nerve Reset, Kapalbhati, Nadi Shodhana, Still Meditation
- **Night (about 10 min, lying down):** Diaphragmatic Breathing, Deergha Swasam, Chandra Bhedana, Yoga Nidra
- Automatic flow with no tapping between exercises, and 15-second spoken transition gaps
- Circular breath timer with a breaths-remaining counter
- 65 daily Bhagavad Gita quotes
- Streak tracking with a 30-day heatmap and 10 hidden milestone rewards (1 to 365 days)
- Progressive levels: 10, 15 (from day 21) and 20 minutes (from day 60)
- Dark and light mode, fully offline

## Key decisions
- **Phone TTS instead of recorded files**, so any instruction can change without re-recording.
- **Voice reads only the short instruction** while the timer counts separately. Reading the countdown aloud overran the 4-second phase and cut off the speech.
- **A flat 15-second gap** instead of one estimated from word count, which varied from 8 to 25 seconds.

## Tech
React Native, Expo SDK 51, expo-speech, expo-av, expo-haptics, AsyncStorage, EAS Build

## Run locally
```bash
git clone https://github.com/Darshni06/MEDITATION
cd MEDITATION
npm install
npx expo start
```
Build an APK with `eas build -p android --profile preview`.

## Status
Runs on my own phone, fully offline, with no ads or subscription. Not published on any app store.
