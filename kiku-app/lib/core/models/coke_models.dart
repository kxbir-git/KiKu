import 'dart:typed_data';

/// Power profiles calibrated for the 550mAh Li-Po cell on CokeBuddy - Series 01.
enum PowerProfile {
  eco(id: 0, label: 'Eco', maxDays: 7.0, drainMa: 3.27, desc: 'Low polling, auto-dim'),
  balanced(id: 1, label: 'Balanced', maxDays: 5.0, drainMa: 4.58, desc: 'Standard 60Hz OLED'),
  reactive(id: 2, label: 'Reactive', maxDays: 3.0, drainMa: 7.64, desc: '120Hz motion + max glow');

  const PowerProfile({
    required this.id,
    required this.label,
    required this.maxDays,
    required this.drainMa,
    required this.desc,
  });

  final int id;
  final String label;
  final double maxDays;
  final double drainMa;
  final String desc;
}

class BatteryEstimator {
  static const int capacityMah = 550;

  /// Estimates remaining days from battery percentage (0-100) and active power profile.
  static double estimateDaysRemaining(int percent, PowerProfile profile) {
    final clamped = percent.clamp(0, 100);
    return (clamped / 100.0) * profile.maxDays;
  }

  /// Estimates remaining active hours from battery percentage and profile drain rate.
  static double estimateHoursRemaining(int percent, PowerProfile profile) {
    final usableMah = capacityMah * (percent.clamp(0, 100) / 100.0);
    return usableMah / profile.drainMa;
  }
}

/// 128x64 2-color OLED frame serializer (0 = off, 1 = Cyan, 2 = Amber).
/// Packs 4 pixels per byte -> 2048 bytes per 128x64 frame.
class FrameSerializer {
  static const int width = 128;
  static const int height = 64;
  static const int pixelCount = width * height;
  static const int packedByteLength = pixelCount ~/ 4; // 2048 bytes

  static Uint8List pack(List<int> pixels) {
    if (pixels.length != pixelCount) {
      throw ArgumentError('Expected $pixelCount pixels, got ${pixels.length}');
    }
    final out = Uint8List(packedByteLength);
    for (int i = 0; i < packedByteLength; i++) {
      final base = i * 4;
      final p0 = pixels[base] & 0x03;
      final p1 = pixels[base + 1] & 0x03;
      final p2 = pixels[base + 2] & 0x03;
      final p3 = pixels[base + 3] & 0x03;
      out[i] = p0 | (p1 << 2) | (p2 << 4) | (p3 << 6);
    }
    return out;
  }

  static List<int> unpack(Uint8List packed) {
    if (packed.length != packedByteLength) {
      throw ArgumentError('Expected $packedByteLength bytes, got ${packed.length}');
    }
    final out = List<int>.filled(pixelCount, 0);
    for (int i = 0; i < packedByteLength; i++) {
      final b = packed[i];
      final base = i * 4;
      out[base] = b & 0x03;
      out[base + 1] = (b >> 2) & 0x03;
      out[base + 2] = (b >> 4) & 0x03;
      out[base + 3] = (b >> 6) & 0x03;
    }
    return out;
  }
}

class CustomAnimationProject {
  final String id;
  final String name;
  final int fps;
  final List<List<int>> frames;

  const CustomAnimationProject({
    required this.id,
    required this.name,
    required this.fps,
    required this.frames,
  });

  Map<String, dynamic> toMap() => {
        'id': id,
        'name': name,
        'fps': fps,
        'frames': frames,
      };

  factory CustomAnimationProject.fromMap(Map<dynamic, dynamic> map) {
    final rawFrames = (map['frames'] as List<dynamic>? ?? []);
    return CustomAnimationProject(
      id: map['id']?.toString() ?? 'custom_1',
      name: map['name']?.toString() ?? 'Untitled',
      fps: (map['fps'] as num?)?.toInt() ?? 12,
      frames: rawFrames.map((f) => List<int>.from(f as List)).toList(),
    );
  }
}

class DeviceTelemetry {
  final int batteryPercent;
  final double voltageMv;
  final bool isCharging;
  final int uptimeSeconds;
  final String firmwareVersion;
  final int rssi;

  const DeviceTelemetry({
    this.batteryPercent = 88,
    this.voltageMv = 4.08,
    this.isCharging = false,
    this.uptimeSeconds = 4230,
    this.firmwareVersion = 'v1.4.2-S01',
    this.rssi = -54,
  });

  DeviceTelemetry copyWith({
    int? batteryPercent,
    double? voltageMv,
    bool? isCharging,
    int? uptimeSeconds,
    String? firmwareVersion,
    int? rssi,
  }) {
    return DeviceTelemetry(
      batteryPercent: batteryPercent ?? this.batteryPercent,
      voltageMv: voltageMv ?? this.voltageMv,
      isCharging: isCharging ?? this.isCharging,
      uptimeSeconds: uptimeSeconds ?? this.uptimeSeconds,
      firmwareVersion: firmwareVersion ?? this.firmwareVersion,
      rssi: rssi ?? this.rssi,
    );
  }
}

class MotionConfig {
  final int tapThreshold;
  final int tiltThreshold;
  final int shakeThreshold;
  final Map<String, String> triggerSounds;

  const MotionConfig({
    this.tapThreshold = 65,
    this.tiltThreshold = 45,
    this.shakeThreshold = 80,
    this.triggerSounds = const {
      'Tap': 'Cyber Ping',
      'Tilt': 'Soft Chime',
      'Shake': 'Alert Siren',
      'Call': 'Classic Ring',
      'WhatsApp': 'Bubble Pop',
    },
  });

  MotionConfig copyWith({
    int? tapThreshold,
    int? tiltThreshold,
    int? shakeThreshold,
    Map<String, String>? triggerSounds,
  }) {
    return MotionConfig(
      tapThreshold: tapThreshold ?? this.tapThreshold,
      tiltThreshold: tiltThreshold ?? this.tiltThreshold,
      shakeThreshold: shakeThreshold ?? this.shakeThreshold,
      triggerSounds: triggerSounds ?? this.triggerSounds,
    );
  }
}
