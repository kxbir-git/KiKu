import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/ble/ble_manager.dart';
import '../core/ble/ble_protocol.dart';
import '../core/models/coke_models.dart';
import '../core/storage/hive_store.dart';
import '../features/oled/animation_presets.dart';

final bleManagerProvider = Provider<BleManager>((ref) {
  final mgr = BleManager();
  ref.onDispose(mgr.dispose);
  return mgr;
});

final bleConnectionProvider = StreamProvider<BleConnectionState>((ref) {
  final mgr = ref.watch(bleManagerProvider);
  return mgr.stateStream;
});

final bleDevicesProvider = StreamProvider<List<DiscoveredNeoDevice>>((ref) {
  return ref.watch(bleManagerProvider).devicesStream;
});

final bleLogProvider = StreamProvider<BlePacketEvent>((ref) {
  return ref.watch(bleManagerProvider).logStream;
});

class OledControllerState {
  final int activeAnimIndex;
  final int activeThemeIndex;
  final int brightness;
  final List<int>? customPreviewPixels;

  const OledControllerState({
    required this.activeAnimIndex,
    required this.activeThemeIndex,
    required this.brightness,
    this.customPreviewPixels,
  });

  OledAnimationPreset get preset =>
      kBuiltinAnimations[activeAnimIndex.clamp(0, kBuiltinAnimations.length - 1)];

  OledPaletteTheme get theme =>
      kDefaultOledThemes[activeThemeIndex.clamp(0, kDefaultOledThemes.length - 1)];

  OledControllerState copyWith({
    int? activeAnimIndex,
    int? activeThemeIndex,
    int? brightness,
    List<int>? customPreviewPixels,
    bool clearCustomPixels = false,
  }) {
    return OledControllerState(
      activeAnimIndex: activeAnimIndex ?? this.activeAnimIndex,
      activeThemeIndex: activeThemeIndex ?? this.activeThemeIndex,
      brightness: brightness ?? this.brightness,
      customPreviewPixels: clearCustomPixels ? null : (customPreviewPixels ?? this.customPreviewPixels),
    );
  }
}

class OledNotifier extends StateNotifier<OledControllerState> {
  final BleManager ble;

  OledNotifier(this.ble)
      : super(OledControllerState(
          activeAnimIndex: HiveStore.getActiveAnimIndex(),
          activeThemeIndex: HiveStore.getThemeIndex(),
          brightness: HiveStore.getBrightness(),
        ));

  void selectAnimation(int index, {int fps = 30}) {
    state = state.copyWith(activeAnimIndex: index, clearCustomPixels: true);
    HiveStore.setActiveAnimIndex(index);
    ble.sendPacket(BleProtocol.playAnimation(index, fps: fps), 'Anim: ${state.preset.name}');
  }

  void selectTheme(int index) {
    state = state.copyWith(activeThemeIndex: index);
    HiveStore.setThemeIndex(index);
    ble.sendPacket(BleProtocol.setTheme(index, state.theme.primaryHex), 'Theme: ${state.theme.name}');
  }

  void setBrightness(int percent) {
    final p = percent.clamp(0, 100);
    state = state.copyWith(brightness: p);
    HiveStore.setBrightness(p);
    ble.sendPacket(BleProtocol.setBrightness(p), 'Brightness: $p%');
  }

  void previewCustomPixels(List<int> pixels) {
    state = state.copyWith(customPreviewPixels: pixels);
  }

  Future<void> flashFramesToDevice(List<List<int>> frames, void Function(double) onProgress) async {
    for (int i = 0; i < frames.length; i++) {
      final packed = FrameSerializer.pack(frames[i]);
      await ble.sendChunked(
        BleProtocol.cmdUploadFrameChunk,
        packed,
        'Frame ${i + 1}/${frames.length}',
        onProgress: (p) => onProgress((i + p) / frames.length),
      );
    }
  }
}

final oledProvider = StateNotifierProvider<OledNotifier, OledControllerState>((ref) {
  return OledNotifier(ref.watch(bleManagerProvider));
});

class CustomAnimationsNotifier extends StateNotifier<List<CustomAnimationProject>> {
  CustomAnimationsNotifier() : super(HiveStore.getCustomAnimations());

  Future<void> save(CustomAnimationProject proj) async {
    await HiveStore.saveCustomAnimation(proj);
    state = HiveStore.getCustomAnimations();
  }

  Future<void> remove(String id) async {
    await HiveStore.deleteCustomAnimation(id);
    state = HiveStore.getCustomAnimations();
  }
}

final customAnimationsProvider =
    StateNotifierProvider<CustomAnimationsNotifier, List<CustomAnimationProject>>((ref) {
  return CustomAnimationsNotifier();
});

class MotionNotifier extends StateNotifier<MotionConfig> {
  final BleManager ble;
  MotionNotifier(this.ble) : super(HiveStore.getMotionConfig());

  void updateThresholds({int? tap, int? tilt, int? shake}) {
    state = state.copyWith(tapThreshold: tap, tiltThreshold: tilt, shakeThreshold: shake);
  }

  void updateSoundMap(String trigger, String sound) {
    final next = Map<String, String>.from(state.triggerSounds)..[trigger] = sound;
    state = state.copyWith(triggerSounds: next);
    HiveStore.saveMotionConfig(state);
    ble.sendPacket(BleProtocol.setSoundMap(trigger, sound), 'SoundMap $trigger -> $sound');
  }

  Future<void> saveToFlash() async {
    await HiveStore.saveMotionConfig(state);
    await ble.sendPacket(
      BleProtocol.setMotionSensitivity(state.tapThreshold, state.tiltThreshold, state.shakeThreshold),
      'Motion Calib (${state.tapThreshold}/${state.tiltThreshold}/${state.shakeThreshold})',
    );
  }
}

final motionProvider = StateNotifierProvider<MotionNotifier, MotionConfig>((ref) {
  return MotionNotifier(ref.watch(bleManagerProvider));
});

class PowerTelemetryState {
  final DeviceTelemetry telemetry;
  final PowerProfile profile;
  final bool otaUpdating;
  final double otaProgress;
  final String otaStatus;

  const PowerTelemetryState({
    required this.telemetry,
    required this.profile,
    this.otaUpdating = false,
    this.otaProgress = 0,
    this.otaStatus = 'Up to date (v1.4.2-S01)',
  });

  PowerTelemetryState copyWith({
    DeviceTelemetry? telemetry,
    PowerProfile? profile,
    bool? otaUpdating,
    double? otaProgress,
    String? otaStatus,
  }) {
    return PowerTelemetryState(
      telemetry: telemetry ?? this.telemetry,
      profile: profile ?? this.profile,
      otaUpdating: otaUpdating ?? this.otaUpdating,
      otaProgress: otaProgress ?? this.otaProgress,
      otaStatus: otaStatus ?? this.otaStatus,
    );
  }
}

class PowerTelemetryNotifier extends StateNotifier<PowerTelemetryState> {
  final BleManager ble;
  PowerTelemetryNotifier(this.ble)
      : super(PowerTelemetryState(telemetry: const DeviceTelemetry(), profile: HiveStore.getPowerProfile()));

  void setProfile(PowerProfile p) {
    state = state.copyWith(profile: p);
    HiveStore.setPowerProfile(p);
    ble.sendPacket(BleProtocol.setPowerProfile(p.id), 'Power Profile: ${p.label}');
  }

  void toggleChargingSim() {
    state = state.copyWith(telemetry: state.telemetry.copyWith(isCharging: !state.telemetry.isCharging));
  }

  Future<void> refreshTelemetry() async {
    await ble.sendPacket(BleProtocol.requestTelemetry(), 'Telemetry Req');
    state = state.copyWith(telemetry: state.telemetry.copyWith(uptimeSeconds: state.telemetry.uptimeSeconds + 15));
  }

  Future<void> startOtaUpdate() async {
    if (state.otaUpdating) return;
    state = state.copyWith(otaUpdating: true, otaProgress: 0, otaStatus: 'Flashing v1.5.0-S01 (CRC8 verified)...');
    final fakeFirmware = Uint8List.fromList(List<int>.generate(2048, (i) => i & 0xFF));
    await ble.sendChunked(BleProtocol.cmdOtaChunk, fakeFirmware, 'OTA', onProgress: (p) {
      state = state.copyWith(otaProgress: p);
    });
    state = state.copyWith(
      otaUpdating: false,
      otaProgress: 1.0,
      otaStatus: 'Updated to v1.5.0-S01 · Rollback slot A/B ready',
      telemetry: state.telemetry.copyWith(firmwareVersion: 'v1.5.0-S01'),
    );
  }
}

final powerTelemetryProvider = StateNotifierProvider<PowerTelemetryNotifier, PowerTelemetryState>((ref) {
  return PowerTelemetryNotifier(ref.watch(bleManagerProvider));
});
