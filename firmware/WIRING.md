# SmartKeychain Wiring & Setup Guide

## 1. OLED Display (SSD1306 0.96" I2C) → ESP32-C3 SuperMini

| OLED Pin | ESP32-C3 SuperMini Pin | Notes |
|---|---|---|
| **VCC** | **3V3** | Use 3.3V (do NOT connect 5V if your OLED module lacks a 3.3V regulator) |
| **GND** | **GND** | Common ground |
| **SDA** | **GPIO 8** | Default I2C SDA (`I2C_SDA_PIN = 8` in `main.py`) |
| **SCL** | **GPIO 9** | Default I2C SCL (`I2C_SCL_PIN = 9` in `main.py`) |

> **Tip:** Some ESP32-C3 SuperMini boards have the onboard blue LED on GPIO 8. It may flicker dimly during I2C traffic, which is normal. If you prefer another pair, update `I2C_SDA_PIN` and `I2C_SCL_PIN` in `main.py` (e.g., GPIO 4 and GPIO 5).

## 2. 300mAh LiPo Battery

Most ESP32-C3 SuperMini boards **do not** include a built-in LiPo charger IC:
- **Battery +** → **TP4056 `B+`** → TP4056 `OUT+` → Slide Switch → **ESP32-C3 `5V` (or `3V3` via LDO)**
- **Battery −** → **TP4056 `B-`** → TP4056 `OUT-` → **ESP32-C3 `GND`**
- If your specific ESP32-C3 board has built-in JST battery pads (`BAT+` / `BAT-`), solder the 300mAh LiPo directly there.

## 3. Flashing MicroPython & `ssd1306`

1. Flash MicroPython for **ESP32-C3** (from micropython.org).
2. Install the `ssd1306` driver onto the board:
   ```bash
   mpremote mip install ssd1306
   ```
3. Copy `firmware/main.py` to the board:
   ```bash
   mpremote cp firmware/main.py :main.py
   ```
4. Reset the board. The OLED will display the Desk Buddy face and advertise as **`SmartKeychain`** over BLE.
