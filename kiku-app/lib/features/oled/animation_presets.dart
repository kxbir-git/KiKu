enum OledRenderMode {
  blink,
  idleWander,
  happy,
  angry,
  sleepy,
  shakeSurprise,
  heart,
  glitch,
  loading,
  cokeBottle,
  roboPupil,
  sportsWheel,
  gamingPad,
  musicWave,
}

class OledAnimationPreset {
  final int id;
  final String name;
  final String category;
  final OledRenderMode mode;
  final bool amberTop;

  const OledAnimationPreset({
    required this.id,
    required this.name,
    required this.category,
    required this.mode,
    this.amberTop = true,
  });
}

class OledPaletteTheme {
  final int id;
  final String name;
  final int primaryHex;
  final int secondaryHex;

  const OledPaletteTheme({
    required this.id,
    required this.name,
    required this.primaryHex,
    required this.secondaryHex,
  });
}

const List<OledPaletteTheme> kDefaultOledThemes = [
  OledPaletteTheme(id: 0, name: 'Neo Dual (Cyan/Amber)', primaryHex: 0x00A8E8, secondaryHex: 0xF5B700),
  OledPaletteTheme(id: 1, name: 'CokeBuddy Fizz', primaryHex: 0xFF3B1D, secondaryHex: 0xF5B700),
  OledPaletteTheme(id: 2, name: 'Ice Cyan Pure', primaryHex: 0x00A8E8, secondaryHex: 0xE2E8F0),
  OledPaletteTheme(id: 3, name: 'Amber Telemetry', primaryHex: 0xF5B700, secondaryHex: 0xFFFFFF),
  OledPaletteTheme(id: 4, name: 'Cyber Emerald', primaryHex: 0x10B981, secondaryHex: 0x00A8E8),
  OledPaletteTheme(id: 5, name: 'Sakura Rose', primaryHex: 0xF472B6, secondaryHex: 0x38BDF8),
];

/// 72 built-in procedural animations for CokeBuddy - Series 01 (0.96" 128x64 OLED).
final List<OledAnimationPreset> kBuiltinAnimations = [
  const OledAnimationPreset(id: 0, name: 'CokeBottle Fizz', category: 'Core', mode: OledRenderMode.cokeBottle),
  const OledAnimationPreset(id: 1, name: 'Natural Blink', category: 'Core', mode: OledRenderMode.blink),
  const OledAnimationPreset(id: 2, name: 'Idle Wander', category: 'Core', mode: OledRenderMode.idleWander),
  const OledAnimationPreset(id: 3, name: 'Happy Cheeks', category: 'Moods', mode: OledRenderMode.happy),
  const OledAnimationPreset(id: 4, name: 'Angry Brow', category: 'Moods', mode: OledRenderMode.angry),
  const OledAnimationPreset(id: 5, name: 'Sleepy Bubble Zzz', category: 'Moods', mode: OledRenderMode.sleepy),
  const OledAnimationPreset(id: 6, name: 'Shake Surprise', category: 'Motion', mode: OledRenderMode.shakeSurprise),
  const OledAnimationPreset(id: 7, name: 'Heart Pulse', category: 'Moods', mode: OledRenderMode.heart),
  const OledAnimationPreset(id: 8, name: 'Glitch Scan', category: 'Cyber', mode: OledRenderMode.glitch),
  const OledAnimationPreset(id: 9, name: 'System Loading', category: 'System', mode: OledRenderMode.loading),
  const OledAnimationPreset(id: 10, name: 'RoboPupil Half-Lid', category: 'Core', mode: OledRenderMode.roboPupil),
  const OledAnimationPreset(id: 11, name: 'Sports Drift Wheel', category: 'Motion', mode: OledRenderMode.sportsWheel),
  const OledAnimationPreset(id: 12, name: 'Gaming Controller', category: 'Gaming', mode: OledRenderMode.gamingPad),
  const OledAnimationPreset(id: 13, name: 'Music Beat EQ', category: 'Music', mode: OledRenderMode.musicWave),
  for (int i = 14; i < 72; i++)
    OledAnimationPreset(
      id: i,
      name: _extraNames[i - 14],
      category: _extraCats[i % _extraCats.length],
      mode: OledRenderMode.values[i % OledRenderMode.values.length],
      amberTop: i.isEven,
    ),
];

const List<String> _extraCats = ['Core', 'Moods', 'Motion', 'Gaming', 'Music', 'Cyber', 'System'];
const List<String> _extraNames = [
  'Double Blink', 'Curious Glance', 'Shy Blush', 'Cry Droplets', 'Wink Spark',
  'Focused Lock', 'Zen Breath', 'Turbo Spin', 'Pixel Invader', 'Combo +100',
  'Boss Alert', 'HP 100%', 'Arcade Boot', 'Coin Drop', 'Level Up',
  'Bass Drop', 'Lo-Fi Spin', 'Synth Wave', 'DJ Pulse', 'Vocal Bars',
  'Matrix Stream', 'Radar Sweep', 'Warp Jump', 'AI Thinking', 'Laser Visor',
  'BIOS Check', 'Packet Ping', 'BLE Ready', 'USB-C Charge', 'Eco Idle',
  'Mochi Squish', 'Sakura Drift', 'Boba Sip', 'Cloud Nap', 'Star Eyes',
  'Peach Pop', 'Kawaii Hop', 'Coffee Steam', 'Water Alert', 'Rocket Launch',
  'Party Pop', 'Ghost Peek', 'Thunder Zap', 'Sunrise GM', 'Moonlight GN',
  'Fire Hype', 'Tilt Left', 'Tilt Right', 'Freefall', 'Tap Ack',
  'Punch React', 'Dizzy Spiral', 'Cool Shades', 'Dollar Eyes', 'Goofy Cross',
  'Countdown 321', 'Stopwatch', 'Heartbeat',
];
