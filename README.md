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

## Circuit Schematic & Hardware Wiring Guide

![Complete KIKU Smart Keychain Hardware System](docs/images/kiku-breadboard-wiring.png)

![KIKU Circuit Schematic](docs/images/kiku-circuit-schematic.png)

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
