# KIKU — Smart Animated Keychain (Full-Stack Store + Hardware System)

Complete e-commerce storefront, **KIKU Command Center** (`/admin/`), **Hardware Control UI** (`/hardware/`), and **ESP32-C3 MicroPython firmware** (`../firmware/main.py`).

---

## 1. Hardware Components List (Bill of Materials)

| # | Component | Specification | Purpose |
|---|---|---|---|
| 1 | **ESP32-C3 SuperMini** | 22mm × 18mm, USB-C, BLE 5.0 | Main microcontroller & Bluetooth LE |
| 2 | **0.96" I2C OLED Display** | SSD1306, 128×64, 4-pin (`VCC, GND, SDA, SCL`) | Animated eyes & call/message alerts |
| 3 | **Passive Piezo Buzzer** | 3.3V–5V SMD or 9mm cylindrical passive buzzer | Call ringtones, notification chimes, Find My KIKU beep |
| 4 | **300mAh 3.7V LiPo Battery** | 30mm × 20mm × 5mm | Portable power (~3–5 hrs active) |
| 5 | **TP4056 USB-C Charger** | 1A LiPo charging module (with protection) | Safe USB-C battery charging |
| 6 | **Mini Slide Switch (SPDT)** | 3-pin micro toggle switch | Power ON/OFF |
| 7 | **3D-Printed Case** | `../case/keychain_case.scad` (PLA/PETG) | Snap-fit enclosure + carabiner loop |
| 8 | **Keychain Ring + Wires** | 25mm split ring + 30AWG silicone wires | Assembly & carry |

---

## 2. Step-by-Step Hardware Wiring

Connect the components to the **ESP32-C3 SuperMini**:

| Component Pin | ESP32-C3 Pin | Notes |
|---|---|---|
| **OLED `VCC`** | `3V3` | Always use 3.3V |
| **OLED `GND`** | `GND` | Common ground |
| **OLED `SDA`** | `GPIO 8` | I2C Data |
| **OLED `SCL`** | `GPIO 9` | I2C Clock |
| **Buzzer `+`** | `GPIO 4` | PWM audio output (`BUZZER_PIN = 4`) |
| **Buzzer `-`** | `GND` | Common ground |
| **Battery `+` / `-`** | `TP4056 B+ / B-` | `TP4056 OUT+` → Slide Switch → `ESP32 5V` |

---

## 3. Step-by-Step Firmware Flashing (ESP32-C3)

1. Connect your **ESP32-C3 SuperMini** via USB-C and flash **MicroPython** (ESP32-C3 `.bin` from `micropython.org`).
2. Install `mpremote` and upload the `ssd1306` OLED driver + KIKU firmware:
   ```powershell
   pip install mpremote
   mpremote mip install ssd1306
   mpremote cp c:\Project\Kiku\firmware\main.py :main.py
   ```
3. Reset the ESP32-C3. The OLED will display the animated **KIKU** eyes and advertise over BLE as **`SmartKeychain`**.

---

## 4. Step-by-Step Web Storefront, Admin & Hardware UI Setup

```powershell
cd c:\Project\Kiku\rekko-django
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

### URLs
- **Storefront:** http://127.0.0.1:8000/
- **Hardware Control UI (Web Bluetooth):** http://127.0.0.1:8000/hardware/
  - Open in **Chrome** or **Edge** → click **Connect Keychain (BLE)** (or enable **Simulation Mode** to test without hardware).
  - Change OLED faces (`Normal`, `Happy`, `Sad`, `Angry`, `Sleep`), adjust brightness, send `CALL: Mom` alerts, and test ringtones synced from Admin.
- **KIKU Admin Command Center:** http://127.0.0.1:8000/admin/ (`admin` / `kilu1234`)
  - View **Website Visits** (7-day chart), **Orders & Payments**, customize **Theme & Fonts**, send **Email Updates**, and upload **Notification Sounds & Call Ringtones**.
