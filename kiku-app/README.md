# KIKU Buddy — Android Companion App (APK)

Control your **KIKU ESP32-C3 + OLED + Buzzer** hardware (**Neo**, **Mochi**, **Gaming**, **Clip Headphones Buddy**) over **Bluetooth LE (Nordic UART)** or **WiFi HTTP**.

## Features Included
- **Home / Connect:** BLE Scan & Connect (`SmartKeychain`), WiFi IP Mode (`http://192.168.4.1/cmd`), Demo Simulation Mode, OLED Brightness, Buzzer Volume, AOD toggle, and **Find My KIKU**.
- **Display, GIF & Themes:** 4 Buddy profiles, 9 OLED themes (`Dual OLED`, `Vermilion`, `Cyber`, `Amber`, `Mochi`, `Arcade`, `Pulse EQ`, `Violet`, `Ivory`), 5 expressions, 4 quick eye animations, and **custom GIF upload preview**.
- **Sounds & Funny Ringtones:** Built-in **Web Audio synthesizer** (plays live audio in the app) for Call Ringtones, WhatsApp/Message Tones, **Funny Soundboard** (`Duck Quack`, `Boing!`, `Laser Pew`, `Uh-Oh`, `Police Siren`), plus custom MP3/WAV upload.
- **Alerts & Accessibility:** WhatsApp, Call, SMS, and Snapchat/Instagram alert toggles, Android Notification Listener reference (`android-permissions-reference.xml`), live alert tester, and BLE/WiFi JSON console log.

## 1. Quick Preview on Browser / Phone
```powershell
cd c:\Project\Kiku\kiku-app
npm run preview
```
Open `http://localhost:5173` on desktop or mobile (same WiFi).

## 2. Build Real Android APK (Capacitor + Android Studio)
```powershell
cd c:\Project\Kiku\kiku-app
npm install
npx cap add android
npx cap sync android
```
Then:
1. Copy the permissions from `android-permissions-reference.xml` into `android/app/src/main/AndroidManifest.xml`.
2. Open Android Studio:
   ```powershell
   npx cap open android
   ```
3. In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Install `android/app/build/outputs/apk/debug/app-debug.apk` on your Android phone.
