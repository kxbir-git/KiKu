"""
KIKU Keychain — Complete MicroPython Firmware (ESP32-C3 SuperMini + SSD1306 OLED + Piezo Buzzer)
Features:
  - Always-on 'KIKU' animated pixel-art eyes on 128x64 I2C OLED
  - Expressions: normal, happy, sad, angry, sleep + random blink & glances
  - Passive Piezo Buzzer on GPIO 4 for Call Ringtones, Notification Chimes & Find My Keychain
  - BLE Nordic UART Service (NUS) + Standard Battery Service (0x180F)
  - Accepts JSON commands from KIKU Hardware UI (/hardware/) or plain text ('CALL: Mom', 'MSG: Hi')
"""

import time
import json
import random
import struct
import ubluetooth
from micropython import const
from machine import Pin, PWM, SoftI2C
import ssd1306

# ---------------------------------------------------------------------------
# 1. Hardware Pinout (ESP32-C3 SuperMini)
# ---------------------------------------------------------------------------
I2C_SDA_PIN = 8
I2C_SCL_PIN = 9
BUZZER_PIN = 4
OLED_WIDTH = 128
OLED_HEIGHT = 64

i2c = SoftI2C(sda=Pin(I2C_SDA_PIN), scl=Pin(I2C_SCL_PIN), freq=400000)
oled = ssd1306.SSD1306_I2C(OLED_WIDTH, OLED_HEIGHT, i2c)
buzzer = PWM(Pin(BUZZER_PIN), duty=0)

# ---------------------------------------------------------------------------
# 2. 16x16 Pixel-Art Face Frames (MONO_HLSB)
# ---------------------------------------------------------------------------
FACE_NORMAL = bytearray([
    0x00, 0x00, 0x00, 0x00, 0x1C, 0x38, 0x3E, 0x7C,
    0x3E, 0x7C, 0x3E, 0x7C, 0x1C, 0x38, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x0F, 0xF0, 0x0F, 0xF0,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
])
FACE_BLINK = bytearray([
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x3E, 0x7C, 0x3E, 0x7C, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x0F, 0xF0, 0x0F, 0xF0,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
])
FACE_HAPPY = bytearray([
    0x00, 0x00, 0x00, 0x00, 0x08, 0x10, 0x1C, 0x38,
    0x36, 0x6C, 0x22, 0x44, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x20, 0x04, 0x30, 0x0C, 0x1C, 0x38,
    0x0F, 0xF0, 0x07, 0xE0, 0x00, 0x00, 0x00, 0x00,
])
FACE_SAD = bytearray([
    0x00, 0x00, 0x00, 0x00, 0x1C, 0x38, 0x3E, 0x7C,
    0x1C, 0x38, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x07, 0xE0, 0x0C, 0x30,
    0x18, 0x18, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
])
FACE_ANGRY = bytearray([
    0x00, 0x00, 0x20, 0x04, 0x38, 0x1C, 0x1E, 0x78,
    0x1E, 0x78, 0x0E, 0x70, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x07, 0xE0, 0x0E, 0x70,
    0x18, 0x18, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
])
FACE_SLEEP = bytearray([
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x3E, 0x7C,
    0x1C, 0x38, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x03, 0xC0, 0x06, 0x60, 0x03, 0xC0,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
])
FACE_LOOK_LEFT = bytearray([
    0x00, 0x00, 0x00, 0x00, 0x38, 0x70, 0x7C, 0xF8,
    0x7C, 0xF8, 0x7C, 0xF8, 0x38, 0x70, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x0F, 0xF0, 0x0F, 0xF0,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
])
FACE_LOOK_RIGHT = bytearray([
    0x00, 0x00, 0x00, 0x00, 0x0E, 0x1C, 0x1F, 0x3E,
    0x1F, 0x3E, 0x1F, 0x3E, 0x0E, 0x1C, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x0F, 0xF0, 0x0F, 0xF0,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
])
FACE_LOOK_UP = bytearray([
    0x1C, 0x38, 0x3E, 0x7C, 0x3E, 0x7C, 0x1C, 0x38,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x0F, 0xF0,
    0x0F, 0xF0, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
])
FACE_LOOK_DOWN = bytearray([
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x1C, 0x38, 0x3E, 0x7C, 0x3E, 0x7C, 0x1C, 0x38,
    0x00, 0x00, 0x00, 0x00, 0x0F, 0xF0, 0x0F, 0xF0,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
])

FACE_MAP = {
    "normal": FACE_NORMAL,
    "happy": FACE_HAPPY,
    "sad": FACE_SAD,
    "angry": FACE_ANGRY,
    "sleep": FACE_SLEEP,
    "sleepy": FACE_SLEEP,
}

# ---------------------------------------------------------------------------
# 3. Buzzer Ringtones & Notification Tones
# ---------------------------------------------------------------------------
def play_tone(preset="chime"):
    """Play a melody on the passive piezo buzzer."""
    if preset == "classic_ring":
        seq = [(880, 120), (1108, 120), (880, 120), (1108, 160)]
    elif preset == "cyber_beep":
        seq = [(1200, 80), (1600, 100), (1200, 80)]
    elif preset == "pulse":
        seq = [(520, 100), (0, 60), (520, 120)]
    elif preset == "angry_growl":
        seq = [(240, 120), (180, 160), (140, 220)]
    else:  # chime
        seq = [(660, 100), (880, 160)]

    for freq, ms in seq:
        if freq > 0:
            buzzer.freq(freq)
            buzzer.duty(512)
        else:
            buzzer.duty(0)
        time.sleep_ms(ms)
    buzzer.duty(0)

# ---------------------------------------------------------------------------
# 4. BLE Nordic UART Service + Battery Service
# ---------------------------------------------------------------------------
_IRQ_CENTRAL_CONNECT = const(1)
_IRQ_CENTRAL_DISCONNECT = const(2)
_IRQ_GATTS_WRITE = const(3)

_FLAG_READ = const(0x0002)
_FLAG_WRITE_NO_RESPONSE = const(0x0004)
_FLAG_WRITE = const(0x0008)
_FLAG_NOTIFY = const(0x0010)

_NUS_UUID = ubluetooth.UUID("6E400001-B5A3-F393-E0A9-E50E24DCCA9E")
_NUS_RX = (ubluetooth.UUID("6E400002-B5A3-F393-E0A9-E50E24DCCA9E"), _FLAG_WRITE | _FLAG_WRITE_NO_RESPONSE)
_NUS_TX = (ubluetooth.UUID("6E400003-B5A3-F393-E0A9-E50E24DCCA9E"), _FLAG_NOTIFY)
_NUS_SERVICE = (_NUS_UUID, (_NUS_TX, _NUS_RX))

_BAT_UUID = ubluetooth.UUID(0x180F)
_BAT_LVL = (ubluetooth.UUID(0x2A19), _FLAG_READ | _FLAG_NOTIFY)
_BAT_SERVICE = (_BAT_UUID, (_BAT_LVL,))


def _adv_payload(name):
    payload = bytearray(b"\x02\x01\x06")
    name_bytes = name.encode("utf-8")
    payload += struct.pack("BB", len(name_bytes) + 1, 0x09) + name_bytes
    return payload


class KikuBLE:
    def __init__(self, on_message, name="SmartKeychain"):
        self._ble = ubluetooth.BLE()
        self._ble.active(True)
        self._ble.irq(self._irq)
        self._on_message = on_message
        self._connections = set()
        self._name = name

        handles = self._ble.gatts_register_services((_NUS_SERVICE, _BAT_SERVICE))
        self._tx_handle, self._rx_handle = handles[0]
        (self._bat_handle,) = handles[1]
        self._ble.gatts_write(self._bat_handle, bytes([92]))  # Initial 92%
        self._advertise()

    def _advertise(self, interval_us=500000):
        self._ble.gap_advertise(interval_us, adv_data=_adv_payload(self._name))

    def _irq(self, event, data):
        if event == _IRQ_CENTRAL_CONNECT:
            self._connections.add(data[0])
        elif event == _IRQ_CENTRAL_DISCONNECT:
            self._connections.discard(data[0])
            self._advertise()
        elif event == _IRQ_GATTS_WRITE:
            if data[1] == self._rx_handle:
                raw = self._ble.gatts_read(self._rx_handle)
                try:
                    text = raw.decode("utf-8").strip()
                except Exception:
                    return
                if text:
                    self._on_message(text)

    @property
    def is_connected(self):
        return len(self._connections) > 0


# ---------------------------------------------------------------------------
# 5. Display Helpers & Main Loop
# ---------------------------------------------------------------------------
state = {
    "face": "normal",
    "aod": True,
    "brightness": 80,
    "notify_text": "",
    "notify_until": 0,
    "angry_until": 0,
    "pending_sound": None,
    "pending_anim": None,
}


def handle_motion(action):
    """React immediately to keychain Left/Right/Top/Bottom/Push/Punch gestures or IMU."""
    act = str(action).lower().strip()
    if act in ("punch", "push", "shake"):
        state["angry_until"] = time.ticks_add(time.ticks_ms(), 3000)
        state["pending_sound"] = "angry_growl"
    elif act == "left":
        state["pending_anim"] = "look-left"
    elif act == "right":
        state["pending_anim"] = "look-right"
    elif act in ("top", "up"):
        state["pending_anim"] = "look-up"
    elif act in ("bottom", "down"):
        state["pending_anim"] = "look-down"


def draw_face(frame_bytes):
    oled.fill(0)
    scale = 3
    x0 = (OLED_WIDTH - 16 * scale) // 2
    y0 = (OLED_HEIGHT - 16 * scale) // 2
    for row in range(16):
        bits = (frame_bytes[row * 2] << 8) | frame_bytes[row * 2 + 1]
        for col in range(16):
            if bits & (1 << (15 - col)):
                oled.fill_rect(x0 + col * scale, y0 + row * scale, scale, scale, 1)


def draw_notification(text):
    oled.fill(0)
    oled.fill_rect(0, 0, OLED_WIDTH, 14, 1)
    oled.text("KIKU ALERT", 22, 3, 0)
    y = 20
    for i in range(0, min(len(text), 60), 15):
        oled.text(text[i : i + 15], 4, y, 1)
        y += 11
    oled.show()


def handle_ble(msg):
    if msg.startswith("{"):
        try:
            p = json.loads(msg)
            cmd = str(p.get("cmd", "")).lower()
            val = p.get("value")
            if cmd == "face" and str(val).lower() in FACE_MAP:
                state["face"] = str(val).lower()
            elif cmd == "anim":
                state["pending_anim"] = str(val).lower()
            elif cmd == "motion":
                handle_motion(val)
            elif cmd == "brightness":
                lvl = max(0, min(100, int(val)))
                state["brightness"] = lvl
                oled.contrast(int(lvl * 255 / 100))
            elif cmd == "aod":
                state["aod"] = bool(val)
            elif cmd == "beep":
                state["pending_sound"] = "cyber_beep"
            elif cmd == "sound":
                state["pending_sound"] = str(val)
            elif cmd == "notify":
                state["notify_text"] = str(val)
                state["notify_until"] = time.ticks_add(time.ticks_ms(), 5000)
                state["pending_sound"] = "chime"
            return
        except Exception:
            pass

    if msg.upper().startswith("CALL:"):
        state["notify_text"] = msg
        state["notify_until"] = time.ticks_add(time.ticks_ms(), 5000)
        state["pending_sound"] = "classic_ring"
    else:
        state["notify_text"] = msg
        state["notify_until"] = time.ticks_add(time.ticks_ms(), 5000)
        state["pending_sound"] = "chime"


def main():
    ble = KikuBLE(on_message=handle_ble, name="SmartKeychain")
    next_blink = time.ticks_add(time.ticks_ms(), 3000)

    while True:
        now = time.ticks_ms()

        if state["pending_sound"]:
            play_tone(state["pending_sound"])
            state["pending_sound"] = None

        if time.ticks_diff(state["notify_until"], now) > 0:
            draw_notification(state["notify_text"])
            time.sleep_ms(120)
            continue

        if state["pending_anim"]:
            anim = state["pending_anim"]
            state["pending_anim"] = None
            frame = (
                FACE_LOOK_LEFT if anim == "look-left"
                else FACE_LOOK_RIGHT if anim == "look-right"
                else FACE_LOOK_UP if anim == "look-up"
                else FACE_LOOK_DOWN if anim == "look-down"
                else FACE_BLINK
            )
            draw_face(frame)
            oled.show()
            time.sleep_ms(350)

        if time.ticks_diff(state["angry_until"], now) > 0:
            draw_face(FACE_ANGRY)
            oled.show()
            time.sleep_ms(120)
            continue

        if time.ticks_diff(now, next_blink) >= 0:
            draw_face(FACE_BLINK)
            oled.show()
            time.sleep_ms(130)
            next_blink = time.ticks_add(time.ticks_ms(), random.randint(2500, 5500))

        draw_face(FACE_MAP.get(state["face"], FACE_NORMAL))
        if ble.is_connected:
            oled.fill_rect(120, 2, 5, 5, 1)
        oled.show()
        time.sleep_ms(150)


if __name__ == "__main__":
    main()
