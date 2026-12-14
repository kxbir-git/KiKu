# CokeBuddy - Series 01 Companion App (Flutter)

Production-grade Flutter companion app for **CokeBuddy - Series 01** (0.96" 128×64 OLED keychain robot, 550mAh Li-Po, motion sensor, 72+ animations).

## Architecture
- **State Management:** Riverpod (`lib/providers/app_providers.dart`) separating BLE transport, Hive storage, and UI.
- **Local Storage:** Hive (`lib/core/storage/hive_store.dart`) for instant `<16ms` hydration.
- **120fps OLED Rendering:** `CustomPainter` (`lib/features/oled/oled_canvas.dart`) for 128×64 2-color OLED preview.
- **Binary BLE Protocol:** `[0xAA, 0x55, cmdId, lenHi, lenLo, ...payload, crc8]` (`lib/core/ble/ble_protocol.dart`) with chunked frame/OTA writes and **Virtual Neo** demo mode.
- **Theme:** "Ice White" Anti-AI theme (`#F6F8FA`, `#FFFFFF`, `#DDE3EA`, `#0F172A`, `#00A8E8`, `#F5B700`).

## Run Locally (with Flutter SDK)
```powershell
cd kiku-app
flutter create --org com.cokebuddy --project-name cokebuddy_app --platforms=android .
flutter pub get
flutter test
flutter run
```
