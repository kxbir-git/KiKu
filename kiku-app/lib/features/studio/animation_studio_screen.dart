import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/models/coke_models.dart';
import '../../core/theme/ice_theme.dart';
import '../../providers/app_providers.dart';
import '../oled/animation_presets.dart';
import '../oled/oled_canvas.dart';

class AnimationStudioScreen extends ConsumerStatefulWidget {
  const AnimationStudioScreen({super.key});

  @override
  ConsumerState<AnimationStudioScreen> createState() => _AnimationStudioScreenState();
}

class _AnimationStudioScreenState extends ConsumerState<AnimationStudioScreen> {
  String _selectedCat = 'All';
  int _brushColor = 1; // 1 = Cyan, 2 = Amber, 0 = Erase
  bool _onionSkin = true;
  int _fps = 24;
  int _activeFrame = 0;
  double _flashProgress = 0;
  bool _flashing = false;
  final _nameCtrl = TextEditingController(text: 'Custom Eyes');
  final List<List<int>> _frames = [List<int>.filled(FrameSerializer.pixelCount, 0)];

  @override
  void dispose() {
    _nameCtrl.dispose();
    super.dispose();
  }

  void _paintAt(Offset localPos, Size boxSize) {
    final gx = ((localPos.dx / boxSize.width) * FrameSerializer.width).floor().clamp(0, FrameSerializer.width - 1);
    final gy = ((localPos.dy / boxSize.height) * FrameSerializer.height).floor().clamp(0, FrameSerializer.height - 1);
    setState(() {
      for (int dx = -1; dx <= 1; dx++) {
        for (int dy = -1; dy <= 1; dy++) {
          final nx = (gx + dx).clamp(0, FrameSerializer.width - 1);
          final ny = (gy + dy).clamp(0, FrameSerializer.height - 1);
          _frames[_activeFrame][ny * FrameSerializer.width + nx] = _brushColor;
        }
      }
    });
    ref.read(oledProvider.notifier).previewCustomPixels(List<int>.from(_frames[_activeFrame]));
  }

  @override
  Widget build(BuildContext context) {
    final oled = ref.watch(oledProvider);
    final savedProjects = ref.watch(customAnimationsProvider);
    final cats = ['All', 'Core', 'Moods', 'Motion', 'Gaming', 'Music', 'Cyber', 'System'];
    final filtered = _selectedCat == 'All'
        ? kBuiltinAnimations
        : kBuiltinAnimations.where((a) => a.category == _selectedCat).toList();

    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        // Live Virtual Preview
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('128x64 OLED STUDIO', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.6)),
                    Text('${kBuiltinAnimations.length} BUILT-IN', style: IceTheme.mono.copyWith(fontSize: 11, color: IceTheme.accentCyan)),
                  ],
                ),
                const SizedBox(height: 10),
                OledPreviewWidget(
                  mode: oled.preset.mode,
                  primaryColor: Color(0xFF000000 | oled.theme.primaryHex),
                  secondaryColor: Color(0xFF000000 | oled.theme.secondaryHex),
                  brightnessPercent: oled.brightness,
                  customPixels: oled.customPreviewPixels,
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // 72 Procedural / Preset Animations
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('ANIMATION LIBRARY (${filtered.length})', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.6)),
                const SizedBox(height: 8),
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: cats.map((c) {
                      final active = c == _selectedCat;
                      return Padding(
                        padding: const EdgeInsets.only(right: 6),
                        child: ChoiceChip(
                          label: Text(c, style: TextStyle(fontSize: 11, color: active ? Colors.white : IceTheme.ink)),
                          selected: active,
                          selectedColor: IceTheme.ink,
                          backgroundColor: IceTheme.bg,
                          side: const BorderSide(color: IceTheme.border),
                          onSelected: (_) => setState(() => _selectedCat = c),
                        ),
                      );
                    }).toList(),
                  ),
                ),
                const SizedBox(height: 10),
                SizedBox(
                  height: 220,
                  child: GridView.builder(
                    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 3,
                      crossAxisSpacing: 8,
                      mainAxisSpacing: 8,
                      childAspectRatio: 1.55,
                    ),
                    itemCount: filtered.length,
                    itemBuilder: (_, i) {
                      final anim = filtered[i];
                      final selected = oled.activeAnimIndex == anim.id && oled.customPreviewPixels == null;
                      return InkWell(
                        onTap: () {
                          HapticFeedback.selectionClick();
                          ref.read(oledProvider.notifier).selectAnimation(anim.id, fps: _fps);
                        },
                        borderRadius: BorderRadius.circular(8),
                        child: Container(
                          padding: const EdgeInsets.all(6),
                          decoration: BoxDecoration(
                            color: selected ? IceTheme.ink : IceTheme.bg,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: selected ? IceTheme.accentCyan : IceTheme.border),
                          ),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Text(
                                '#${anim.id + 1}',
                                style: IceTheme.mono.copyWith(fontSize: 10, color: selected ? IceTheme.accentCyan : IceTheme.muted),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                anim.name,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: selected ? Colors.white : IceTheme.ink,
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // 128x64 Custom Pixel Frame Editor
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('CUSTOM 128x64 FRAME EDITOR', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.6)),
                    Text('Frame ${_activeFrame + 1}/${_frames.length}', style: IceTheme.mono.copyWith(fontSize: 11, color: IceTheme.muted)),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    _BrushBtn(label: 'Cyan', color: IceTheme.accentCyan, selected: _brushColor == 1, onTap: () => setState(() => _brushColor = 1)),
                    const SizedBox(width: 6),
                    _BrushBtn(label: 'Amber', color: IceTheme.accentAmber, selected: _brushColor == 2, onTap: () => setState(() => _brushColor = 2)),
                    const SizedBox(width: 6),
                    _BrushBtn(label: 'Erase', color: IceTheme.muted, selected: _brushColor == 0, onTap: () => setState(() => _brushColor = 0)),
                    const Spacer(),
                    FilterChip(
                      label: const Text('Onion', style: TextStyle(fontSize: 11)),
                      selected: _onionSkin,
                      onSelected: (v) => setState(() => _onionSkin = v),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                LayoutBuilder(
                  builder: (_, constraints) {
                    final size = Size(constraints.maxWidth, constraints.maxWidth / 2);
                    return GestureDetector(
                      onPanStart: (d) => _paintAt(d.localPosition, size),
                      onPanUpdate: (d) => _paintAt(d.localPosition, size),
                      onTapDown: (d) => _paintAt(d.localPosition, size),
                      child: Container(
                        width: size.width,
                        height: size.height,
                        decoration: BoxDecoration(
                          color: IceTheme.oledBlack,
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: IceTheme.border),
                        ),
                        child: CustomPaint(
                          painter: _EditorGridPainter(
                            pixels: _frames[_activeFrame],
                            prevPixels: (_onionSkin && _activeFrame > 0) ? _frames[_activeFrame - 1] : null,
                          ),
                        ),
                      ),
                    );
                  },
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    OutlinedButton(
                      onPressed: () {
                        setState(() {
                          _frames.insert(_activeFrame + 1, List<int>.from(_frames[_activeFrame]));
                          _activeFrame++;
                        });
                      },
                      child: const Text('Duplicate'),
                    ),
                    const SizedBox(width: 8),
                    OutlinedButton(
                      onPressed: () {
                        setState(() => _frames[_activeFrame] = List<int>.filled(FrameSerializer.pixelCount, 0));
                        ref.read(oledProvider.notifier).previewCustomPixels(_frames[_activeFrame]);
                      },
                      child: const Text('Clear'),
                    ),
                    const Spacer(),
                    Text('$_fps FPS', style: IceTheme.mono.copyWith(fontSize: 11, fontWeight: FontWeight.w700)),
                  ],
                ),
                Slider(
                  value: _fps.toDouble(),
                  min: 1,
                  max: 60,
                  onChanged: (v) => setState(() => _fps = v.round()),
                ),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _nameCtrl,
                        decoration: const InputDecoration(
                          isDense: true,
                          hintText: 'Animation name',
                          border: OutlineInputBorder(),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    OutlinedButton(
                      onPressed: () async {
                        final proj = CustomAnimationProject(
                          id: 'custom_${DateTime.now().millisecondsSinceEpoch}',
                          name: _nameCtrl.text.trim().isEmpty ? 'Custom' : _nameCtrl.text.trim(),
                          fps: _fps,
                          frames: _frames.map((f) => List<int>.from(f)).toList(),
                        );
                        await ref.read(customAnimationsProvider.notifier).save(proj);
                        if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Saved "${proj.name}" to Hive (<1ms)')));
                        }
                      },
                      child: const Text('Save'),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                if (_flashing) LinearProgressIndicator(value: _flashProgress, color: IceTheme.accentCyan),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: _flashing
                        ? null
                        : () async {
                            HapticFeedback.mediumImpact();
                            setState(() { _flashing = true; _flashProgress = 0; });
                            await ref.read(oledProvider.notifier).flashFramesToDevice(_frames, (p) {
                              if (mounted) setState(() => _flashProgress = p);
                            });
                            if (mounted) setState(() => _flashing = false);
                          },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: IceTheme.ink,
                      foregroundColor: Colors.white,
                      elevation: 0,
                    ),
                    icon: const Icon(Icons.bolt, size: 18),
                    label: Text(_flashing ? 'Flashing (${(_flashProgress * 100).round()}%)...' : 'Flash to Device (Chunked BLE)'),
                  ),
                ),
                if (savedProjects.isNotEmpty) ...[
                  const Divider(height: 20),
                  ...savedProjects.map((p) => ListTile(
                        dense: true,
                        contentPadding: EdgeInsets.zero,
                        title: Text(p.name, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                        subtitle: Text('${p.frames.length} frames · ${p.fps} FPS', style: IceTheme.mono.copyWith(fontSize: 11)),
                        trailing: IconButton(
                          icon: const Icon(Icons.delete_outline, size: 18),
                          onPressed: () => ref.read(customAnimationsProvider.notifier).remove(p.id),
                        ),
                        onTap: () {
                          setState(() {
                            _frames..clear()..addAll(p.frames.map((f) => List<int>.from(f)));
                            _activeFrame = 0;
                            _fps = p.fps;
                          });
                          ref.read(oledProvider.notifier).previewCustomPixels(_frames[0]);
                        },
                      )),
                ],
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _BrushBtn extends StatelessWidget {
  final String label;
  final Color color;
  final bool selected;
  final VoidCallback onTap;
  const _BrushBtn({required this.label, required this.color, required this.selected, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(6),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: selected ? IceTheme.ink : IceTheme.bg,
          borderRadius: BorderRadius.circular(6),
          border: Border.all(color: selected ? color : IceTheme.border),
        ),
        child: Row(
          children: [
            Container(width: 10, height: 10, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
            const SizedBox(width: 5),
            Text(label, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: selected ? Colors.white : IceTheme.ink)),
          ],
        ),
      ),
    );
  }
}

class _EditorGridPainter extends CustomPainter {
  final List<int> pixels;
  final List<int>? prevPixels;
  _EditorGridPainter({required this.pixels, this.prevPixels});

  @override
  void paint(Canvas canvas, Size size) {
    final cw = size.width / FrameSerializer.width;
    final ch = size.height / FrameSerializer.height;
    final pCyan = Paint()..color = IceTheme.accentCyan;
    final pAmber = Paint()..color = IceTheme.accentAmber;
    final pOnion = Paint()..color = const Color(0x3394A3B8);

    if (prevPixels != null) {
      for (int i = 0; i < FrameSerializer.pixelCount; i++) {
        if (prevPixels![i] == 0 || pixels[i] != 0) continue;
        canvas.drawRect(Rect.fromLTWH((i % 128) * cw, (i ~/ 128) * ch, cw, ch), pOnion);
      }
    }
    for (int i = 0; i < FrameSerializer.pixelCount; i++) {
      final v = pixels[i];
      if (v == 0) continue;
      canvas.drawRect(Rect.fromLTWH((i % 128) * cw, (i ~/ 128) * ch, cw + 0.3, ch + 0.3), v == 2 ? pAmber : pCyan);
    }
  }

  @override
  bool shouldRepaint(covariant _EditorGridPainter old) => true;
}
