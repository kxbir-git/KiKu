"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Plus, Trash2, Cpu } from "lucide-react";
import { apiRequest, clearToken, getToken } from "@/lib/api";
import BleControlPanel from "@/components/BleControlPanel";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [devices, setDevices] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [nickname, setNickname] = useState("");
  const [macAddress, setMacAddress] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    async function load() {
      try {
        const me = await apiRequest("/auth/me");
        setUser(me.user);
        const list = me.user.devices || [];
        setDevices(list);
        if (list.length > 0) setSelectedId(list[0]._id);
      } catch {
        clearToken();
        router.replace("/login");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  async function handleAddDevice(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await apiRequest("/devices", {
        method: "POST",
        body: JSON.stringify({ nickname, macAddress }),
      });
      setDevices((prev) => [data.device, ...prev]);
      setSelectedId(data.device._id);
      setNickname("");
      setMacAddress("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteDevice(id) {
    try {
      await apiRequest(`/devices/${id}`, { method: "DELETE" });
      setDevices((prev) => {
        const next = prev.filter((d) => d._id !== id);
        if (selectedId === id) setSelectedId(next[0]?._id || null);
        return next;
      });
    } catch (err) {
      setError(err.message);
    }
  }

  function handleDeviceUpdated(updated) {
    setDevices((prev) => prev.map((d) => (d._id === updated._id ? updated : d)));
  }

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400 text-sm">
        Loading dashboard...
      </div>
    );
  }

  const activeDevice = devices.find((d) => d._id === selectedId) || null;

  return (
    <div className="min-h-screen pb-16">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#06070d]/80 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div>
            <h1 className="font-bold text-lg text-white">Kiku Dashboard</h1>
            <p className="text-xs text-slate-400">
              {user?.name} ({user?.email})
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {/* Device Manager */}
        <section className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-6 space-y-4">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <Cpu className="w-4 h-4 text-neon-cyan" /> Device Manager
          </h2>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleAddDevice} className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Nickname (e.g. Desk Buddy)"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm outline-none focus:border-neon-cyan"
            />
            <input
              type="text"
              required
              placeholder="MAC Address (AA:BB:CC:DD:EE:FF)"
              value={macAddress}
              onChange={(e) => setMacAddress(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm outline-none focus:border-neon-cyan"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-neon-lime text-black font-semibold text-sm py-2.5 px-4 hover:opacity-90 transition"
            >
              <Plus className="w-4 h-4" /> Add Keychain
            </button>
          </form>

          {devices.length === 0 ? (
            <p className="text-xs text-slate-400">
              No keychains added yet. Register one above to save its settings to your account.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {devices.map((d) => (
                <div
                  key={d._id}
                  onClick={() => setSelectedId(d._id)}
                  className={`cursor-pointer rounded-2xl border p-3.5 flex items-center justify-between transition ${
                    selectedId === d._id
                      ? "border-neon-cyan bg-neon-cyan/10"
                      : "border-white/10 bg-black/30 hover:border-white/25"
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold">{d.nickname}</div>
                    <div className="text-xs font-mono text-slate-400">{d.macAddress}</div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteDevice(d._id);
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-400 transition"
                    title="Delete device"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Web Bluetooth Control Panel */}
        <BleControlPanel device={activeDevice} onDeviceUpdated={handleDeviceUpdated} />
      </main>
    </div>
  );
}
