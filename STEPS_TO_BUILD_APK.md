# Complete Steps — Prana App (Expo)
# Android APK · Windows Laptop

---

## BEFORE YOU START — What You Need
- Windows laptop
- Internet connection
- Android phone + USB cable
- 30–45 minutes

Everything is FREE.

---

## STEP 1 — Install Node.js

1. Go to: https://nodejs.org
2. Click the big green **LTS** button — download it
3. Run the installer — click Next all the way, keep all defaults
4. When done, **restart your laptop**
5. Open Command Prompt: press **Windows + R** → type `cmd` → Enter
6. Type this and press Enter:
   ```
   node --version
   ```
   You should see something like `v20.11.0`
   If you see it — Node is installed ✅

---

## STEP 2 — Install Expo and EAS tools

Open Command Prompt and run these two commands:

```
npm install -g expo-cli
```
Wait for it to finish, then:
```
npm install -g eas-cli
```
Wait for it to finish.

---

## STEP 3 — Create a Free Expo Account

1. Go to: https://expo.dev
2. Click **Sign Up** — create a free account
3. Remember your username and password — you'll need them in Step 6

---

## STEP 4 — Set Up Your Project Folder

1. Extract the **prana-expo.zip** you downloaded
   Right-click the zip → Extract All → put it somewhere easy like:
   `C:\prana-expo`

2. Open Command Prompt and go to that folder:
   ```
   cd C:\prana-expo
   ```

3. Install all the packages:
   ```
   npm install
   ```
   This takes 3–5 minutes. Lots of text will scroll — that is normal. Wait for it to finish.

---

## STEP 5 — Add Your Voice Audio Files (Optional)

If you want voice guidance (inhale / exhale / hold):

1. Record or download these 6 short MP3 files:
   - `inhale.mp3` — say "Inhale" (1 second)
   - `exhale.mp3` — say "Exhale" (1 second)
   - `hold.mp3`   — say "Hold" (1 second)
   - `begin.mp3`  — say "Begin" (1.5 seconds)
   - `rest.mp3`   — say "Rest" (1 second)
   - `complete.mp3` — say "Well done" (2 seconds)

2. Copy them into:
   ```
   C:\prana-expo\assets\audio\
   ```
   Replace the placeholder files that are already there.

**If you skip this step** — the app works fine in Beep mode. You can add voice files later.

---

## STEP 6 — Log In to Expo

In Command Prompt (still inside C:\prana-expo):
```
eas login
```
It will ask for your Expo username and password — type them in.

---

## STEP 7 — Build the APK

Run this command:
```
eas build -p android --profile preview
```

When it asks:
- **"Generate a new Android Keystore?"** → press Enter (choose Yes)
- **"Would you like to automatically increment..."** → press Enter (choose Yes)

Then it uploads your code to Expo's servers and builds it there.
This takes **5–10 minutes**. You will see a progress link.

When it says **"Build finished"** you will see a download URL like:
`https://expo.dev/artifacts/eas/...`

---

## STEP 8 — Download the APK on Your Phone

You have two options:

**Option A — Download directly on phone:**
1. Open the URL from Step 7 in your phone's browser
2. Tap Download
3. The APK file saves to your Downloads folder

**Option B — Transfer from laptop:**
1. Download the APK on your laptop from the URL
2. Connect phone via USB → select File Transfer mode
3. Copy APK to your phone's Downloads folder

---

## STEP 9 — Install APK on Your Phone

**First — allow installation from unknown sources:**
1. Go to phone **Settings**
2. Search: `Install unknown apps`
3. Find **Files** app → tap it → turn ON **Allow from this source**

**Then install:**
1. Open **Files** app on your phone
2. Go to **Downloads**
3. Tap **prana-breath-app.apk** (or similar name)
4. Tap **Install**
5. Tap **Open**

---

## STEP 10 — Done! 🎉

Prana appears on your home screen.
Tap it — opens fullscreen, no browser, no ads, just your app.
Your streak and progress save permanently.

---

## Every Time You Change the Code

Run these two commands in C:\prana-expo:
```
eas build -p android --profile preview
```
Download the new APK → install on phone (it replaces the old one automatically).

---

## Common Problems

| Problem | Fix |
|---------|-----|
| `npm not found` | Restart laptop after installing Node.js |
| `eas not found` | Run `npm install -g eas-cli` again |
| Build fails with "package name taken" | Open app.json, change `com.prana.breathapp` to `com.yourname.prana` |
| APK won't install | Make sure Unknown Sources is enabled (Step 9) |
| App crashes on open | Check that npm install finished without errors in Step 4 |

---

## Quick Reference — All Commands in Order

```
node --version                          ← check Node works
npm install -g expo-cli                 ← install Expo
npm install -g eas-cli                  ← install build tool
cd C:\prana-expo                        ← go to your folder
npm install                             ← install dependencies
eas login                               ← log in to Expo
eas build -p android --profile preview  ← build APK (Expo does it)
```
Then download APK from the link → install on phone.

