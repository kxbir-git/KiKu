import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/models/coke_models.dart';
import '../../core/theme/ice_theme.dart';
import '../../providers/app_providers.dart';

class PowerOtaScreen extends ConsumerWidget {
  const PowerOtaScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final power = ref.watch(powerTelemetryProvider);
    final notifier = ref.read(powerTelemetryProvider.notifier);
    final t = power.telemetry;
    final daysLeft = BatteryEstimator.estimateDaysRemaining(t.batteryPercent, power.profile);
    final hoursLeft = BatteryEstimator.estimateHoursRemaining(t.batteryPercent, power.profile);

    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        // Battery Telemetry (550mAh Li-Po)
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('BATTERY TELEMETRY (550mAh Li-Po)', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.6)),
                    IconButton(
                      icon: const Icon(Icons.refresh, size: 18),
                      onPressed: () {
                        HapticFeedback.selectionClick();
                        notifier.refreshTelemetry();
                      },
                    ),
                  ],
                ),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.baseline,
                  textBaseline: TextBaseline.alphabetic,
                  children: [
                    Text('${t.batteryPercent}%', style: IceTheme.mono.copyWith(fontSize: 34, fontWeight: FontWeight.w800)),
                    const SizedBox(width: 10),
                    Text(
                      t.isCharging ? 'USB-C Charging' : '~${daysLeft.toStringAsFixed(1)} days (${hoursLeft.round()}h) left',
                      style: IceTheme.mono.copyWith(
                        fontSize: 12,
                        color: t.isCharging ? IceTheme.success : IceTheme.muted,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                LinearProgressIndicator(
                  value: t.batteryPercent / 100.0,
                  minHeight: 8,
                  borderRadius: BorderRadius.circular(4),
                  backgroundColor: IceTheme.bg,
                  color: t.isCharging ? IceTheme.success : IceTheme.accentCyan,
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Cell: ${t.voltageMv.toStringAsFixed(2)}V', style: IceTheme.mono.copyWith(fontSize: 11, color: IceTheme.muted)),
                    Text('Drain: ${power.profile.drainMa.toStringAsFixed(2)} mA', style: IceTheme.mono.copyWith(fontSize: 11, color: IceTheme.muted)),
                    Text('Uptime: ${t.uptimeSeconds}s', style: IceTheme.mono.copyWith(fontSize: 11, color: IceTheme.muted)),
                  ],
                ),
                const Divider(height: 20),
                SwitchListTile(
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Simulate USB-C Charging', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                  value: t.isCharging,
                  onChanged: (_) {
                    HapticFeedback.selectionClick();
                    notifier.toggleChargingSim();
                  },
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // Power Profiles Segmented Switch
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('POWER PROFILE', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.6)),
                const SizedBox(height: 10),
                SizedBox(
                  width: double.infinity,
                  child: SegmentedButton<PowerProfile>(
                    segments: PowerProfile.values
                        .map((p) => ButtonSegment<PowerProfile>(
                              value: p,
                              label: Text('${p.label} (${p.maxDays.toInt()}d)', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600)),
                            ))
                        .toList(),
                    selected: {power.profile},
                    onSelectionChanged: (sel) {
                      HapticFeedback.selectionClick();
                      notifier.setProfile(sel.first);
                    },
                  ),
                ),
                const SizedBox(height: 8),
                Text(power.profile.desc, style: const TextStyle(fontSize: 12, color: IceTheme.muted)),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // OTA Firmware Update Flow
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('OTA FIRMWARE MODULE', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.6)),
                    Text(t.firmwareVersion, style: IceTheme.mono.copyWith(fontSize: 11, color: IceTheme.accentCyan, fontWeight: FontWeight.w700)),
                  ],
                ),
                const SizedBox(height: 8),
                Text(power.otaStatus, style: const TextStyle(fontSize: 12, color: IceTheme.muted)),
                const SizedBox(height: 10),
                if (power.otaUpdating || power.otaProgress > 0) ...[
                  LinearProgressIndicator(value: power.otaProgress, color: IceTheme.accentCyan),
                  const SizedBox(height: 8),
                ],
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: power.otaUpdating
                        ? null
                        : () {
                            HapticFeedback.mediumImpact();
                            notifier.startOtaUpdate();
                          },
                    style: ElevatedButton.styleFrom(backgroundColor: IceTheme.ink, foregroundColor: Colors.white, elevation: 0),
                    icon: const Icon(Icons.system_update, size: 18),
                    label: Text(power.otaUpdating ? 'Flashing OTA (${(power.otaProgress * 100).round()}%)...' : 'Flash OTA Firmware v1.5.0-S01'),
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  'Dual-slot A/B rollback protection enabled · CRC8 verified chunks.',
                  style: IceTheme.mono.copyWith(fontSize: 10, color: IceTheme.muted),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
