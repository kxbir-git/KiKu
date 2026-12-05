"use client";

import { useEffect, useRef, useState } from "react";
import { Bluetooth, Volume2, Sun, Monitor, Terminal } from "lucide-react";
import { apiRequest } from "@/lib/api";

// Replace with your ESP32 GATT Service & Characteristic UUIDs
const KEYCHAIN_SERVICE_UUID = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
const KEYCHAIN_RX_CHAR_UUID = "6e400002-b5a3-f393-e0a9-e50e24dcca9e";
const BATTERY_SERVICE_UUID = "0000180f-0000-1000-8000-00805f9b34fb";
const BATTERY_LEVEL_CHAR_UUID = "00002a19-0000-1000-8000-00805f9b34fb";

const FACES = [
  { id: "happy", label: "😊 Happy" },
  { id: "sad", label: "😢 Sad" },
  { id: "angry", label: "😠 Angry" },
  { id: "sleep", label: "😴 Sleep" },
  { id: "normal", label: "👀 Normal" },
];

export default function BleControlPanel({ device, onDeviceUpdated }) {
  const [bleDevice, setBleDevice] = useState(null);
  const [rxChar, setRxChar] = useState(null);
  const [connected, setConnected] = useState(false);
  const [simMode, setSimMode] = useState(false);
  const [battery, setBattery] = useState(null);

  const [favoriteFace, setFavoriteFace] = useState(device?.settings?.favoriteFace || "normal");
  const [brightness, setBrightness] = useState(device?.settings?.brightness ?? 80);
  const [aodEnabled, setAodEnabled] = useState(device?.settings?.aodEnabled ?? true);
  const [logs, setLogs] = useState([]);

  const brightnessTimer = useRef(null);

  useEffect(() => {
    if (device?.settings) {
      setFavoriteFace(device.settings.favoriteFace || "normal");
      setBrightness(device.settings.brightness ?? 80);
      setAodEnabled(device.settings.aodEnabled ?? true);
    }
  }, [device?._id]);

  function addLog(msg) {
    const time = new Date().toLocaleTimeString([], { hour12: false });
    setLogs((prev) => [...prev.slice(-24), `[${time}] ${msg}`]);
  }

  async function connectBLE() {
    if (!navigator.bluetooth) {
      addLog("Web Bluetooth unavailable in this browser. Enable Simulation Mode.");
      setSimMode(true);
      setBattery(88);
      return;
    }

    if (bleDevice?.gatt?.connected) {
      bleDevice.gatt.disconnect();
      return;
    }

    try {
      addLog("Scanning for SmartKeychain...");
      const selected = await navigator.bluetooth.requestDevice({
        filters: [{ services: [KEYCHAIN_SERVICE_UUID] }, { namePrefix: "SmartKeychain" }],
        optionalServices: [BATTERY_SERVICE_UUID, KEYCHAIN_SERVICE_UUID],
      });

      selected.addEventListener("gattserverdisconnected", () => {
        setConnected(false);
        setRxChar(null);
        addLog("BLE disconnected.");
      });

      const server = await selected.gatt.connect();
      const cmdService = await server.getPrimaryService(KEYCHAIN_SERVICE_UUID);
      const rx = await cmdService.getCharacteristic(KEYCHAIN_RX_CHAR_UUID);

      try {
        const batService = await server.getPrimaryService(BATTERY_SERVICE_UUID);
        const batChar = await batService.getCharacteristic(BATTERY_LEVEL_CHAR_UUID);
        const val = await batChar.readValue();
        setBattery(val.getUint8(0));
      } catch {
        addLog("Battery service optional/not present.");
      }

      setBleDevice(selected);
      setRxChar(rx);
      setConnected(true);
      setSimMode(false);
      addLog(`Connected to ${selected.name || "SmartKeychain"}`);
    } catch (err) {
      addLog(err.name === "NotFoundError" ? "Pairing cancelled." : `BLE Error: ${err.message}`);
    }
  }

  async function transmitBLE(payload) {
    const str = JSON.stringify(payload);
    if (simMode) {
      addLog(`[SIM] TX -> ${str}`);
      return;
    }
    if (!rxChar || !connected) {
      addLog(`Not connected over BLE (saved to cloud only): ${str}`);
      return;
    }
    try {
      const bytes = new TextEncoder().encode(str);
      await rxChar.writeValue(bytes);
      addLog(`BLE TX -> ${str}`);
    } catch (err) {
      addLog(`BLE write error: ${err.message}`);
    }
  }

  async function persistSettings(nextSettings) {
    if (!device?._id) return;
    try {
      const res = await apiRequest(`/devices/${device._id}/settings`, {
        method: "PUT",
        body: JSON.stringify(nextSettings),
      });
      onDeviceUpdated(res.device);
      addLog("Saved settings to MongoDB.");
    } catch (err) {
      addLog(`DB Sync Error: ${err.message}`);
    }
  }

  async function handleFaceChange(face) {
    setFavoriteFace(face);
    await transmitBLE({ cmd: "face", value: face });
    await persistSettings({ favoriteFace: face });
  }

  function handleBrightnessChange(val) {
    setBrightness(val);
    clearTimeout(brightnessTimer.current);
    brightnessTimer.current = setTimeout(async () => {
      await transmitBLE({ cmd: "brightness", value: val });
      await persistSettings({ brightness: val });
    }, 250);
  }

  async function handleAodToggle(checked) {
    setAodEnabled(checked);
    await transmitBLE({ cmd: "aod", value: checked });
    await persistSettings({ aodEnabled: checked });
  }

  async function handleFindKeychain() {
    await transmitBLE({ cmd: "beep", value: true });
    addLog("Triggered Find My Keychain beep.");
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-6 space-y-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Bluetooth className="w-5 h-5 text-neon-cyan" />
            Web Bluetooth Control {device ? `— ${device.nickname}` : ""}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Status:{" "}
            <span className={connected ? "text-neon-lime" : simMode ? "text-amber-400" : "text-rose-400"}>
              {connected ? "Connected" : simMode ? "Simulation Mode" : "Disconnected"}
            </span>
            {battery !== null && ` • Battery: ${battery}%`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={simMode}
              onChange={(e) => {
                setSimMode(e.target.checked);
                if (e.target.checked && battery === null) setBattery(88);
              }}
              className="accent-neon-cyan"
            />
            Simulation
          </label>
          <button
            onClick={connectBLE}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
              connected
                ? "bg-neon-magenta text-white"
                : "bg-neon-cyan text-black shadow-neon hover:opacity-90"
            }`}
          >
            {connected ? "Disconnect" : "Connect to Device"}
          </button>
        </div>
      </div>

      {/* Face Selector */}
      <div>
        <h3 className="text-sm font-medium text-slate-300 mb-3">Expression Selector</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {FACES.map((f) => (
            <button
              key={f.id}
              onClick={() => handleFaceChange(f.id)}
              className={`py-2.5 px-3 rounded-xl border text-sm font-medium transition ${
                favoriteFace === f.id
                  ? "border-neon-cyan bg-neon-cyan/15 text-white shadow-neon"
                  : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Brightness & AOD */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-slate-300">
              <Sun className="w-4 h-4 text-neon-cyan" /> Brightness
            </span>
            <span className="font-semibold text-neon-cyan">{brightness}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={brightness}
            onChange={(e) => handleBrightnessChange(Number(e.target.value))}
            className="w-full accent-neon-cyan cursor-pointer"
          />
        </div>

        <div className="rounded-2xl border border-white/10 bg-black/30 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Monitor className="w-4 h-4 text-neon-magenta" />
            <div>
              <div className="text-sm font-medium">Always-On Display</div>
              <div className="text-xs text-slate-400">Persist idle eyes</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={aodEnabled}
            onChange={(e) => handleAodToggle(e.target.checked)}
            className="h-5 w-5 accent-neon-cyan cursor-pointer"
          />
        </div>
      </div>

      {/* Find My Keychain */}
      <button
        onClick={handleFindKeychain}
        className="w-full py-3 rounded-2xl border border-neon-magenta/40 bg-neon-magenta/15 hover:bg-neon-magenta/25 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
      >
        <Volume2 className="w-4 h-4" /> Find My Keychain (Beep)
      </button>

      {/* Console Log */}
      <div className="rounded-2xl border border-white/10 bg-black/70 p-3.5">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
          <Terminal className="w-3.5 h-3.5" /> Activity Console
        </div>
        <div className="h-28 overflow-y-auto font-mono text-xs text-slate-300 space-y-1">
          {logs.length === 0 ? (
            <div className="text-slate-500">Waiting for commands...</div>
          ) : (
            logs.map((line, i) => <div key={i}>{line}</div>)
          )}
        </div>
      </div>
    </div>
  );
}
