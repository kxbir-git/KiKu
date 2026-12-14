<p align="center">
  <img src="rekko-django/static/kiku-logo.png" alt="CokeBuddy Mascot Logo" width="120" />
</p>

# CokeBuddy Smart Animated Keychain & E-Commerce Platform

**CokeBuddy** is a personality-driven IoT buddy ecosystem combining an **ESP32-C3 + OLED + Piezo Buzzer** hardware device (**Neo Keychain**, **Mochi Keychain**, **Gaming Keychain**, and **Clip Headphones Buddy**), a **Web Bluetooth Hardware Control UI**, and a full-stack **Django + DRF E-Commerce Storefront & Unified Owner Admin Panel**.

---

## Live Animated OLED & Hardware Preview

<p align="center">
  <img src="docs/images/kiku-oled-demo.gif" alt="CokeBuddy Animated OLED Demo" width="600" />
</p>

| Finished CokeBuddy Keychain | Internal Components & 3D Case |
|---|---|
| ![Finished CokeBuddy Keychain](docs/images/kiku-keychain-final.png) | ![CokeBuddy Hardware Components](docs/images/kiku-hardware-components.png) |

---

## Repository Structure

```text
CodeBuddy/
├── rekko-django/          # Main Django + DRF Storefront, Admin Command Center & Hardware UI
├── firmware/              # ESP32-C3 MicroPython firmware (OLED eyes, BLE UART, Buzzer ringtones)
├── case/                  # OpenSCAD 3D-printable snap-fit keychain enclosure
├── generate_faces.py      # 16x16 MONO_HLSB pixel-art face bytearray generator
├── web/                   # Standalone single-file Web Bluetooth dashboard
├── rekko-clone/           # Static HTML/CSS/JS storefront prototype
└── platform/              # Next.js + Express + MongoDB full-stack alternative
```

---

## Hardware Components List (Bill of Materials)

| # | Component | Specification | Purpose |
|---|---|---|---|
| 1 | **ESP32-C3 SuperMini** | 22mm × 18mm, USB-C, BLE 5.0 | Main microcontroller & Bluetooth LE |
| 2 | **0.96" I2C OLED Display** | SSD1306, 128×64 (`VCC, GND, SDA, SCL`) | Animated eyes & call/message alerts |
| 3 | **Passive Piezo Buzzer** | 3.3V–5V passive buzzer | Call ringtones, notification chimes, Find My CokeBuddy beep |
| 4 | **300mAh 3.7V LiPo Battery** | 30mm × 20mm × 5mm | Portable power |
| 5 | **TP4056 USB-C Charger** | 1A LiPo charging module | Safe USB-C charging |
| 6 | **Mini Slide Switch (SPDT)** | 3-pin micro toggle switch | Power ON/OFF |
| 7 | **3D-Printed Case** | `case/keychain_case.scad` (PLA/PETG) | Snap-fit enclosure + carabiner loop |
| 8 | **Keychain Ring + Wires** | 25mm split ring + 30AWG silicone wires | Assembly & carry |

---

## Circuit Schematic & Hardware Wiring Guide

![Complete CokeBuddy Smart Keychain Hardware System](docs/images/kiku-breadboard-wiring.png)

![CokeBuddy Circuit Schematic](docs/images/kiku-circuit-schematic.png)

```mermaid
flowchart LR
  LIPO["300mAh LiPo Battery"] -->|"B+ / B-"| TP["TP4056 USB-C Charger"]
  TP -->|"OUT+"| SW["Slide Switch (ON/OFF)"]
  SW -->|"5V"| ESP["ESP32-C3 SuperMini"]
  TP -->|"OUT- (GND)"| ESP
  ESP -->|"3V3 / GND / GPIO8(SDA) / GPIO9(SCL)"| OLED["0.96 I2C SSD1306 OLED"]
  ESP -->|"GPIO4(+) / GND(-)"| BUZ["Passive Piezo Buzzer"]
```

### Pin-by-Pin Wiring Table

| Component Pin | ESP32-C3 Pin | Wire Color | Notes |
|---|---|---|---|
| **OLED `VCC`** | `3V3` | Red | Use 3.3V regulated output |
| **OLED `GND`** | `GND` | Black | Common ground |
| **OLED `SDA`** | `GPIO 8` | Blue | I2C Data (`I2C_SDA_PIN = 8`) |
| **OLED `SCL`** | `GPIO 9` | Yellow | I2C Clock (`I2C_SCL_PIN = 9`) |
| **Buzzer `+`** | `GPIO 4` | Orange | PWM audio (`BUZZER_PIN = 4`) |
| **Buzzer `-`** | `GND` | Black | Common ground |
| **Battery `+` / `-`** | `TP4056 B+ / B-` | Red / Black | `TP4056 OUT+` → Slide Switch → `ESP32 5V` |

### Step-by-Step Assembly
1. **Power Stage:** Solder the 300mAh LiPo `+` and `-` leads to `B+` and `B-` on the TP4056 charger. Wire `OUT+` through the mini slide switch to the ESP32-C3 `5V` pin, and `OUT-` to `GND`.
2. **Display (I2C):** Solder 4 short 30AWG wires from the 0.96" OLED (`VCC`, `GND`, `SDA`, `SCL`) to `3V3`, `GND`, `GPIO 8`, and `GPIO 9`.
3. **Buzzer (Audio):** Solder the passive piezo buzzer `+` to `GPIO 4` and `-` to `GND`.
4. **Enclosure:** Seat the OLED into the front window of `case/keychain_case.scad`, stack the ESP32-C3 + LiPo behind it with Kapton/insulating tape, align the USB-C port with the bottom cutout, and snap the back cover shut.

---

## CokeBuddy Buddy Lineup — How to Build & Sell Each Variant

All 4 CokeBuddy buddies share the same **ESP32-C3 SuperMini + 0.96" SSD1306 OLED + Piezo Buzzer + 300mAh LiPo + TP4056** core electronics and run `firmware/main.py`, while differing in enclosure geometry, mounts, optional tactile inputs, and default `/hardware/` Buddy Themes:

| Product | Slug | Hardware Structure & Extras | Default Buddy Theme (`/hardware/`) |
|---|---|---|---|
| **Neo Keychain** | `neo-keychain` | Standard snap-fit `case/keychain_case.scad` + top split-ring loop + optional MX switch cap | `dual-cyan` (Dual Yellow-Cyan) |
| **Mochi Keychain** | `mochi-keychain` | Soft-curve rounded mochi shell (fillet `R=10mm`, matte pastel PLA/TPU) + steel split-ring | `mochi-pastel` (Mochi Pastel) |
| **Gaming Keychain** | `gaming-keychain` | Mini handheld shell + 6×6mm tactile micro-switches (D-pad / A & B wired to `GPIO 2`, `GPIO 3`, `GPIO 5` → `GND` with `PULL_UP`) | `gaming-arcade` (Gaming Arcade) |
| **Clip Headphones Buddy** | `clip-headphones-buddy` | Compact square shell + rear spring-loaded clip mount (12–38mm band clearance) + foam grip pad | `headphone-pulse` (Headphone Pulse) |

### Variant-Specific Build Notes
1. **Mochi Keychain:** Print the outer shell in pastel matte PLA or soft TPU (`0.16mm` layer height, `20%` gyroid infill) for a smooth pebble feel. Use the same OLED + ESP32-C3 + 300mAh LiPo stack.
2. **Gaming Keychain:** Add 2–4 momentary tactile switches (`6×6×4.3mm` or `4×4mm` SMD) on the front PCB/perfboard below the OLED. Wire one leg of each button to `GND` and the signal legs to free GPIOs (`GPIO 2`, `GPIO 3`, `GPIO 5`, `GPIO 10`) configured with `Pin.PULL_UP` to trigger face swaps and chiptune SFX.
3. **Clip Headphones Buddy:** Print or attach a spring-steel / PETG clip bracket (`12–38mm` jaw opening) to the back cover with `M2 × 6mm` brass heat-set inserts + thin EVA foam pad so it grips headphone headbands or desk edges without scratching.

---

## Component Sources (Where to Buy for Manufacturing)

| Component | Recommended Spec | Sourcing Options (India & Global) |
|---|---|---|
| **ESP32-C3 SuperMini** | Type-C, BLE 5.0, 4MB Flash | Robu.in, Evelta, ElectronicsComp, AliExpress (Tenstar Robot) |
| **0.96" I2C OLED** | SSD1306 128×64 (4-pin `VCC/GND/SDA/SCL`) — Dual Yellow-Blue or White | Robu.in, Quartz Components, MakerBazaar, LCSC / AliExpress |
| **Passive Piezo Buzzer** | 3.3V–5V SMD or 12mm × 9.5mm passive buzzer | Robu.in, Evelta, ElectronicsComp |
| **300mAh 3.7V LiPo** | 502030 size (`30 × 20 × 5 mm`) with JST/wire leads | Robu.in, MakerBazaar, FlyRobo, AliExpress |
| **TP4056 USB-C Charger** | 1A LiPo charger module (with DW01 protection IC) | Robu.in, ElectronicsComp, Amazon India |
| **Tactile Switches & Slide Switch** | `SS-12D00G3` mini slide switch + `6×6mm` tactile buttons (Gaming) | Evelta, ElectronicsComp, LCSC |
| **3D Printing & Clips** | Matte PLA / PETG / TPU filament, `25mm` split-rings, `M2` inserts, spring clips | Wol3D, Bambu Lab, 3Ding, local hardware/keychain wholesalers |

---

## Step-by-Step Firmware Flashing

```powershell
pip install mpremote
mpremote mip install ssd1306
mpremote cp firmware/main.py :main.py
```

Reset the ESP32-C3 — the OLED will display the **CokeBuddy** animated eyes and advertise over BLE as **`REKKO Neo`** / **`SmartKeychain`**.

---

## Run on Localhost (Windows PowerShell)

### Quick Start (Already Set Up)
```powershell
cd c:\Project\Kiku\rekko-django
.\venv\Scripts\Activate.ps1
python manage.py runserver
```

### First-Time Setup (Fresh Clone)
```powershell
cd rekko-django
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py seed_store
python manage.py createsuperuser   # Creates your /owner/ & /admin/ login
python manage.py runserver
```

### Localhost URLs
- **Storefront (3D 360° Product Viewer & Catalog):** `http://127.0.0.1:8000/`
- **Track Order (Public Live Order Status):** `http://127.0.0.1:8000/track-order/`
- **Hardware Studio (Web Bluetooth + Buddy Themes):** `http://127.0.0.1:8000/hardware/`
- **Unified Owner Store Manager (Products, Sold Out, Orders, Coupons, Sounds, Theme & Visits):** `http://127.0.0.1:8000/owner/` *(log in at `http://127.0.0.1:8000/accounts/login/`)*
- **Django Internal Admin:** `http://127.0.0.1:8000/admin/`

### 1. Django Website + Hardware Studio + Owner Admin (rekko-django)

PowerShell terminal me ye command chalayein:
```powershell
cd c:\Project\Kiku\rekko-django
.\venv\Scripts\python.exe manage.py runserver
```

### 2. CokeBuddy Mobile App (Flutter — `kiku-app`)
Run locally (requires Flutter SDK):
```powershell
cd c:\Project\Kiku\kiku-app
flutter create --org com.cokebuddy --project-name cokebuddy_app --platforms=android .
flutter pub get
flutter test
flutter run
```

---

## Free Android APK Build (`kiku-app`)

### Option A: Cloud Build via GitHub Actions (100% Free — No Local SDK Needed)
This repository includes [`.github/workflows/build-apk.yml`](.github/workflows/build-apk.yml), which automatically runs `flutter analyze`, `flutter test`, and builds the release APK on GitHub's free runners whenever `kiku-app/` changes.

1. Open your GitHub repository → **Actions** tab → **Build CokeBuddy Flutter APK**.
2. Or download the direct APK from **Releases**: `https://github.com/kxbir-git/KiKu/releases/latest/download/CokeBuddy.apk`.

### Option B: Local Flutter Release Build
```powershell
cd c:\Project\Kiku\kiku-app
flutter build apk --release
```
Output path: `kiku-app\build\app\outputs\flutter-apk\app-release.apk`

---

## Database Setup (Local SQLite + Free PostgreSQL)

- **Local Development (`rekko-django`):** Uses `rekko-django/db.sqlite3` automatically when `DATABASE_URL` is not set.
- **Production / Permanent Cloud Database (Free Render PostgreSQL):**
  1. [`rekko-django/render.yaml`](rekko-django/render.yaml) is pre-configured with a free PostgreSQL database (`kiku-db`) and Django web service (`kiku-store`).
  2. On [Render.com](https://render.com), choose **New + → Blueprint** and connect `kxbir-git/KiKu`.
  3. Render automatically runs `migrate --noinput` and `seed_store` with `DATABASE_URL` connected so all orders, products, coupons, and ringtones persist permanently.
  4. *(Alternative)* Set `DATABASE_URL` in `rekko-django/.env` to any free PostgreSQL connection string (e.g., Neon or Supabase) and run `.\venv\Scripts\python.exe manage.py migrate`.
- **Mobile App (`kiku-app`):** Uses **Hive** (`lib/core/storage/hive_store.dart`) for instant `<16ms` offline loading of custom 128×64 animations, themes, and motion/power presets.

