import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/ice_theme.dart';
import '../../providers/app_providers.dart';
import '../oled/animation_presets.dart';

class MotionSoundScreen extends ConsumerWidget {
  const MotionSoundScreen({super.key});

  static const List<String> _tones = [
    'Cyber Ping',
    'Soft Chime',
    'Classic Ring',
    'Bubble Pop',
    'Alert Siren',
    'Retro Arcade',
    'Duck Quack',
    'Silent Vibrate',
  ];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final oled = ref.watch(oledProvider);
    final motion = ref.watch(motionProvider);
    final motionNotifier = ref.read(motionProvider.notifier);

    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        // Theme & Palette Selector
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('OLED PALETTE & THEME PRESETS', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.6)),
                const SizedBox(height: 10),
                ...kDefaultOledThemes.map((t) {
                  final active = oled.activeThemeIndex == t.id;
                  return ListTile(
                    dense: true,
                    contentPadding: EdgeInsets.zero,
                    leading: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(width: 14, height: 14, decoration: BoxDecoration(color: Color(0xFF000000 | t.primaryHex), shape: BoxShape.circle)),
                        const SizedBox(width: 4),
                        Container(width: 14, height: 14, decoration: BoxDecoration(color: Color(0xFF000000 | t.secondaryHex), shape: BoxShape.circle)),
                      ],
                    ),
                    title: Text(t.name, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                    trailing: active ? const Icon(Icons.check_circle, color: IceTheme.accentCyan, size: 20) : const Icon(Icons.circle_outlined, color: IceTheme.border, size: 20),
                    onTap: () {
                      HapticFeedback.selectionClick();
                      ref.read(oledProvider.notifier).selectTheme(t.id);
                    },
                  );
                }),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // Motion Sensitivity Calibration
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('MOTION SENSITIVITY CALIBRATION', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.6)),
                const SizedBox(height: 10),
                _CalibSlider(
                  label: 'Tap Threshold',
                  value: motion.tapThreshold,
                  onChanged: (v) {
                    HapticFeedback.selectionClick();
                    motionNotifier.updateThresholds(tap: v);
                  },
                ),
                _CalibSlider(
                  label: 'Tilt Threshold',
                  value: motion.tiltThreshold,
                  onChanged: (v) {
                    HapticFeedback.selectionClick();
                    motionNotifier.updateThresholds(tilt: v);
                  },
                ),
                _CalibSlider(
                  label: 'Shake / Punch Threshold',
                  value: motion.shakeThreshold,
                  onChanged: (v) {
                    HapticFeedback.selectionClick();
                    motionNotifier.updateThresholds(shake: v);
                  },
                ),
                const SizedBox(height: 6),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: () async {
                      HapticFeedback.mediumImpact();
                      await motionNotifier.saveToFlash();
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Motion thresholds saved to device flash!')),
                        );
                      }
                    },
                    style: ElevatedButton.styleFrom(backgroundColor: IceTheme.ink, foregroundColor: Colors.white, elevation: 0),
                    icon: const Icon(Icons.save_alt, size: 18),
                    label: const Text('Save Calibration to Device Flash'),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // Sound & Alert Mapping
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('SOUND & ALERT MAPPING', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.6)),
                const SizedBox(height: 8),
                ...motion.triggerSounds.entries.map((entry) {
                  return Padding(
                    padding: const EdgeInsets.symmetric(vertical: 4),
                    child: Row(
                      children: [
                        Expanded(child: Text(entry.key, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13))),
                        DropdownButton<String>(
                          value: _tones.contains(entry.value) ? entry.value : _tones.first,
                          underline: const SizedBox.shrink(),
                          items: _tones.map((t) => DropdownMenuItem(value: t, child: Text(t, style: const TextStyle(fontSize: 12)))).toList(),
                          onChanged: (v) {
                            if (v != null) {
                              HapticFeedback.selectionClick();
                              motionNotifier.updateSoundMap(entry.key, v);
                            }
                          },
                        ),
                      ],
                    ),
                  );
                }),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _CalibSlider extends StatelessWidget {
  final String label;
  final int value;
  final ValueChanged<int> onChanged;
  const _CalibSlider({required this.label, required this.value, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
            Text('$value%', style: IceTheme.mono.copyWith(fontSize: 12, color: IceTheme.accentCyan, fontWeight: FontWeight.w700)),
          ],
        ),
        Slider(value: value.toDouble(), min: 10, max: 100, divisions: 18, onChanged: (v) => onChanged(v.round())),
      ],
    );
  }
}
