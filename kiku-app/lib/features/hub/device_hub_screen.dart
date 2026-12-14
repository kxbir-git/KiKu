import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/ble/ble_manager.dart';
import '../../core/models/coke_models.dart';
import '../../core/theme/ice_theme.dart';
import '../../providers/app_providers.dart';
import '../oled/oled_canvas.dart';

class DeviceHubScreen extends ConsumerStatefulWidget {
  const DeviceHubScreen({super.key});

  @override
  ConsumerState<DeviceHubScreen> createState() => _DeviceHubScreenState();
}

class _DeviceHubScreenState extends ConsumerState<DeviceHubScreen> {
  final List<BlePacketEvent> _logs = [];

  @override
  Widget build(BuildContext context) {
    final bleMgr = ref.watch(bleManagerProvider);
    final connState = ref.watch(bleConnectionProvider).value ?? bleMgr.state;
    final devices = ref.watch(bleDevicesProvider).value ?? const [];
    final oled = ref.watch(oledProvider);
    final power = ref.watch(powerTelemetryProvider);

    ref.listen<AsyncValue<BlePacketEvent>>(bleLogProvider, (_, next) {
      next.whenData((ev) {
        if (!mounted) return;
        setState(() {
          _logs.insert(0, ev);
          if (_logs.length > 25) _logs.removeLast();
        });
      });
    });

    final isDemo = connState == BleConnectionState.virtualDemo;
    final isConnected = connState == BleConnectionState.connected;
    final isScanning = connState == BleConnectionState.scanning;
    final daysLeft = BatteryEstimator.estimateDaysRemaining(power.telemetry.batteryPercent, power.profile);

    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        // Hardware Live 128x64 OLED Monitor
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      width: 8,
                      height: 8,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        color: isConnected
                            ? IceTheme.success
                            : isDemo
                                ? IceTheme.accentAmber
                                : IceTheme.muted,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        bleMgr.connectedName,
                        style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                      ),
                    ),
                    Text(
                      '${oled.preset.name} · ${oled.brightness}%',
                      style: IceTheme.mono.copyWith(fontSize: 11, color: IceTheme.muted),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                OledPreviewWidget(
                  mode: oled.preset.mode,
                  primaryColor: Color(0xFF000000 | oled.theme.primaryHex),
                  secondaryColor: Color(0xFF000000 | oled.theme.secondaryHex),
                  brightnessPercent: oled.brightness,
                  customPixels: oled.customPreviewPixels,
                ),
                const SizedBox(height: 10),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    _TelemetryChip(label: 'BAT', value: '${power.telemetry.batteryPercent}% (${daysLeft.toStringAsFixed(1)}d)'),
                    _TelemetryChip(label: 'MTU', value: '${bleMgr.negotiatedMtu}B'),
                    _TelemetryChip(label: 'FW', value: power.telemetry.firmwareVersion),
                  ],
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // BLE Scanner & Virtual Neo Demo Controls
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('BLE DEVICE MANAGER', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.6)),
                    Text(connState.name.toUpperCase(), style: IceTheme.mono.copyWith(fontSize: 11, color: IceTheme.accentCyan, fontWeight: FontWeight.w700)),
                  ],
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: isScanning ? null : () { HapticFeedback.selectionClick(); bleMgr.startScan(); },
                        style: OutlinedButton.styleFrom(
                          foregroundColor: IceTheme.ink,
                          side: const BorderSide(color: IceTheme.ink),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                        ),
                        icon: Icon(isScanning ? Icons.radar : Icons.bluetooth_searching, size: 18),
                        label: Text(isScanning ? 'Scanning...' : 'Scan REKKO Neo'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: ElevatedButton(
                        onPressed: () {
                          HapticFeedback.selectionClick();
                          if (isConnected) {
                            bleMgr.disconnect();
                          } else {
                            bleMgr.enableVirtualDemo();
                          }
                        },
                        style: ElevatedButton.styleFrom(
                          backgroundColor: isDemo ? IceTheme.ink : IceTheme.accentCyan,
                          foregroundColor: Colors.white,
                          elevation: 0,
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                        ),
                        child: Text(isConnected ? 'Disconnect' : (isDemo ? 'Virtual Neo ON' : 'Virtual Neo')),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                SwitchListTile(
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Auto-Reconnect on Drop', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                  subtitle: const Text('Zero-crash GATT recovery with exponential backoff', style: TextStyle(fontSize: 11, color: IceTheme.muted)),
                  value: bleMgr.autoReconnect,
                  onChanged: (v) {
                    HapticFeedback.lightImpact();
                    setState(() => bleMgr.autoReconnect = v);
                  },
                ),
                if (devices.isNotEmpty) ...[
                  const Divider(),
                  const SizedBox(height: 6),
                  ...devices.map((d) => ListTile(
                        dense: true,
                        contentPadding: EdgeInsets.zero,
                        leading: const Icon(Icons.memory, size: 20, color: IceTheme.accentCyan),
                        title: Text(d.name, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                        subtitle: Text('${d.id} · RSSI ${d.rssi} dBm', style: IceTheme.mono.copyWith(fontSize: 11, color: IceTheme.muted)),
                        trailing: TextButton(
                          onPressed: () => bleMgr.connect(d),
                          child: const Text('PAIR'),
                        ),
                      )),
                ],
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // Quick Brightness
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('OLED BRIGHTNESS', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.6)),
                    Text('${oled.brightness}%', style: IceTheme.mono.copyWith(fontSize: 13, fontWeight: FontWeight.w700, color: IceTheme.accentCyan)),
                  ],
                ),
                Slider(
                  value: oled.brightness.toDouble(),
                  min: 0,
                  max: 100,
                  divisions: 20,
                  onChanged: (v) {
                    HapticFeedback.selectionClick();
                    ref.read(oledProvider.notifier).setBrightness(v.round());
                  },
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // Binary Packet ACK Console
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('BINARY PROTOCOL LOG (0xAA 0x55 + CRC8)', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 0.5)),
                const SizedBox(height: 8),
                Container(
                  height: 110,
                  width: double.infinity,
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: IceTheme.bg,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: IceTheme.border),
                  ),
                  child: _logs.isEmpty
                      ? Text('Ready. Tap any control or Virtual Neo to inspect BLE frames.', style: IceTheme.mono.copyWith(fontSize: 11, color: IceTheme.muted))
                      : ListView.builder(
                          itemCount: _logs.length,
                          itemBuilder: (_, i) {
                            final ev = _logs[i];
                            final ts = '${ev.timestamp.hour.toString().padLeft(2, '0')}:${ev.timestamp.minute.toString().padLeft(2, '0')}:${ev.timestamp.second.toString().padLeft(2, '0')}';
                            return Text(
                              '[$ts] ${ev.summary}',
                              style: IceTheme.mono.copyWith(
                                fontSize: 11,
                                color: ev.acked ? IceTheme.ink : IceTheme.danger,
                              ),
                            );
                          },
                        ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _TelemetryChip extends StatelessWidget {
  final String label;
  final String value;
  const _TelemetryChip({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
      decoration: BoxDecoration(
        color: IceTheme.bg,
        borderRadius: BorderRadius.circular(6),
        border: Border.all(color: IceTheme.border),
      ),
      child: Text('$label: $value', style: IceTheme.mono.copyWith(fontSize: 11, fontWeight: FontWeight.w600)),
    );
  }
}
