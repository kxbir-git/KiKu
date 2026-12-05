# KIKU — Smart Animated Keychain & E-Commerce Platform

**KIKU** is a personality-driven IoT keychain ecosystem combining an **ESP32-C3 + OLED + Piezo Buzzer** hardware device, a **Web Bluetooth Hardware Control UI**, and a full-stack **Django + DRF E-Commerce Storefront & Admin Command Center**.

---

## Hardware Preview (Final Build & Components)

| Finished KIKU Keychain | Internal Components & 3D Case |
|---|---|
| ![Finished KIKU Keychain](docs/images/kiku-keychain-final.png) | ![KIKU Hardware Components](docs/images/kiku-hardware-components.png) |

---

## Repository Structure

```text
Kiku/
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
| 3 | **Passive Piezo Buzzer** | 3.3V–5V passive buzzer | Call ringtones, notification chimes, Find My KIKU beep |
| 4 | **300mAh 3.7V LiPo Battery** | 30mm × 20mm × 5mm | Portable power |
| 5 | **TP4056 USB-C Charger** | 1A LiPo charging module | Safe USB-C charging |
| 6 | **Mini Slide Switch (SPDT)** | 3-pin micro toggle switch | Power ON/OFF |
| 7 | **3D-Printed Case** | `case/keychain_case.scad` (PLA/PETG) | Snap-fit enclosure + carabiner loop |
| 8 | **Keychain Ring + Wires** | 25mm split ring + 30AWG silicone wires | Assembly & carry |

---

## Step-by-Step Hardware Wiring (ESP32-C3 SuperMini)

| Component Pin | ESP32-C3 Pin | Notes |
|---|---|---|
| **OLED `VCC`** | `3V3` | Use 3.3V |
| **OLED `GND`** | `GND` | Common ground |
| **OLED `SDA`** | `GPIO 8` | I2C Data |
| **OLED `SCL`** | `GPIO 9` | I2C Clock |
| **Buzzer `+`** | `GPIO 4` | PWM audio output |
| **Buzzer `-`** | `GND` | Common ground |
| **Battery `+` / `-`** | `TP4056 B+ / B-` | `TP4056 OUT+` → Slide Switch → `ESP32 5V` |

---

## Step-by-Step Firmware Flashing

```powershell
pip install mpremote
mpremote mip install ssd1306
mpremote cp firmware/main.py :main.py
```

Reset the ESP32-C3 — the OLED will display the **KIKU** animated eyes and advertise over BLE as **`SmartKeychain`**.

---

## Step-by-Step Web Storefront, Admin & Hardware UI Setup

```powershell
cd rekko-django
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py makemigrations
python manage.py migrate
python manage.py seed_store
python manage.py createsuperuser
python manage.py runserver
```

### App URLs
- **Storefront:** `http://127.0.0.1:8000/`
- **Hardware Control UI (Web Bluetooth + Simulation Mode):** `http://127.0.0.1:8000/hardware/`
- **KIKU Admin Command Center:** `http://127.0.0.1:8000/admin/`
  - Track **Website Visits** (7-day chart), manage **Orders & Payments**, customize **Theme & Fonts**, send **Email Updates**, and upload **Notification Sounds & Call Ringtones**.
