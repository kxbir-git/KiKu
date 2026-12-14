import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/storage/hive_store.dart';
import 'core/theme/ice_theme.dart';
import 'features/hub/device_hub_screen.dart';
import 'features/power/power_ota_screen.dart';
import 'features/studio/animation_studio_screen.dart';
import 'features/triggers/motion_sound_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await HiveStore.init();
  runApp(const ProviderScope(child: CokeBuddyApp()));
}

class CokeBuddyApp extends StatelessWidget {
  const CokeBuddyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'CokeBuddy - Series 01',
      debugShowCheckedModeBanner: false,
      theme: IceTheme.build(),
      home: const _MainShell(),
    );
  }
}

class _MainShell extends StatefulWidget {
  const _MainShell();

  @override
  State<_MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<_MainShell> {
  int _index = 0;

  static const _screens = [
    DeviceHubScreen(),
    AnimationStudioScreen(),
    MotionSoundScreen(),
    PowerOtaScreen(),
  ];

  static const _titles = [
    'CokeBuddy · Series 01',
    'OLED Eye & Animation Studio',
    'Themes, Motion & Sounds',
    'Power & OTA Firmware',
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              width: 10,
              height: 10,
              decoration: const BoxDecoration(color: IceTheme.accentCyan, shape: BoxShape.circle),
            ),
            const SizedBox(width: 8),
            Text(_titles[_index]),
          ],
        ),
      ),
      body: IndexedStack(index: _index, children: _screens),
      bottomNavigationBar: Container(
        decoration: const BoxDecoration(
          border: Border(top: BorderSide(color: IceTheme.border, width: 1)),
        ),
        child: NavigationBar(
          backgroundColor: IceTheme.surface,
          indicatorColor: const Color(0x1A00A8E8),
          selectedIndex: _index,
          onDestinationSelected: (i) {
            HapticFeedback.selectionClick();
            setState(() => _index = i);
          },
          destinations: const [
            NavigationDestination(icon: Icon(Icons.bluetooth_connected_outlined), selectedIcon: Icon(Icons.bluetooth_connected, color: IceTheme.accentCyan), label: 'Device Hub'),
            NavigationDestination(icon: Icon(Icons.grid_view_outlined), selectedIcon: Icon(Icons.grid_view, color: IceTheme.accentCyan), label: 'Studio'),
            NavigationDestination(icon: Icon(Icons.tune_outlined), selectedIcon: Icon(Icons.tune, color: IceTheme.accentCyan), label: 'Triggers'),
            NavigationDestination(icon: Icon(Icons.battery_charging_full_outlined), selectedIcon: Icon(Icons.battery_charging_full, color: IceTheme.accentCyan), label: 'Power/OTA'),
          ],
        ),
      ),
    );
  }
}
