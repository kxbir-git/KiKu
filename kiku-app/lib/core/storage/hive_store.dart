import 'package:hive_flutter/hive_flutter.dart';
import '../models/coke_models.dart';

/// Instant local persistence (<16ms hydration) backed by Hive.
class HiveStore {
  static const String settingsBoxName = 'coke_settings';
  static const String animationsBoxName = 'coke_custom_animations';

  static Future<void> init() async {
    await Hive.initFlutter();
    await Future.wait([
      Hive.openBox<dynamic>(settingsBoxName),
      Hive.openBox<dynamic>(animationsBoxName),
    ]);
  }

  static Box<dynamic> get _settings => Hive.box<dynamic>(settingsBoxName);
  static Box<dynamic> get _anims => Hive.box<dynamic>(animationsBoxName);

  static int getBrightness() => (_settings.get('brightness', defaultValue: 100) as num).toInt();
  static Future<void> setBrightness(int value) => _settings.put('brightness', value.clamp(0, 100));

  static int getThemeIndex() => (_settings.get('themeIndex', defaultValue: 0) as num).toInt();
  static Future<void> setThemeIndex(int value) => _settings.put('themeIndex', value);

  static int getActiveAnimIndex() => (_settings.get('activeAnimIndex', defaultValue: 0) as num).toInt();
  static Future<void> setActiveAnimIndex(int value) => _settings.put('activeAnimIndex', value);

  static PowerProfile getPowerProfile() {
    final idx = (_settings.get('powerProfile', defaultValue: 1) as num).toInt();
    return PowerProfile.values[idx.clamp(0, PowerProfile.values.length - 1)];
  }

  static Future<void> setPowerProfile(PowerProfile p) => _settings.put('powerProfile', p.index);

  static MotionConfig getMotionConfig() {
    final rawSounds = _settings.get('triggerSounds');
    final sounds = rawSounds is Map
        ? rawSounds.map((k, v) => MapEntry(k.toString(), v.toString()))
        : const MotionConfig().triggerSounds;
    return MotionConfig(
      tapThreshold: (_settings.get('tapThreshold', defaultValue: 65) as num).toInt(),
      tiltThreshold: (_settings.get('tiltThreshold', defaultValue: 45) as num).toInt(),
      shakeThreshold: (_settings.get('shakeThreshold', defaultValue: 80) as num).toInt(),
      triggerSounds: sounds,
    );
  }

  static Future<void> saveMotionConfig(MotionConfig cfg) async {
    await _settings.put('tapThreshold', cfg.tapThreshold);
    await _settings.put('tiltThreshold', cfg.tiltThreshold);
    await _settings.put('shakeThreshold', cfg.shakeThreshold);
    await _settings.put('triggerSounds', cfg.triggerSounds);
  }

  static List<CustomAnimationProject> getCustomAnimations() {
    return _anims.values
        .whereType<Map>()
        .map((m) => CustomAnimationProject.fromMap(m))
        .toList();
  }

  static Future<void> saveCustomAnimation(CustomAnimationProject proj) async {
    await _anims.put(proj.id, proj.toMap());
  }

  static Future<void> deleteCustomAnimation(String id) async {
    await _anims.delete(id);
  }
}
