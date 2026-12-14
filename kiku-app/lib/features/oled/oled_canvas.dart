import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../../core/models/coke_models.dart';
import '../../core/theme/ice_theme.dart';
import 'animation_presets.dart';

/// High-performance 60/120fps CustomPainter simulating the 128x64 0.96" OLED matrix.
class OledPreviewWidget extends StatefulWidget {
  final OledRenderMode mode;
  final Color primaryColor;
  final Color secondaryColor;
  final int brightnessPercent;
  final List<int>? customPixels;

  const OledPreviewWidget({
    super.key,
    required this.mode,
    required this.primaryColor,
    required this.secondaryColor,
    required this.brightnessPercent,
    this.customPixels,
  });

  @override
  State<OledPreviewWidget> createState() => _OledPreviewWidgetState();
}

class _OledPreviewWidgetState extends State<OledPreviewWidget> with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(vsync: this, duration: const Duration(seconds: 4))..repeat();
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AspectRatio(
      aspectRatio: 2.0, // 128:64 physical OLED ratio
      child: Container(
        decoration: BoxDecoration(
          color: IceTheme.oledBlack,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: IceTheme.ink, width: 2),
        ),
        clipBehavior: Clip.antiAlias,
        child: AnimatedBuilder(
          animation: _ctrl,
          builder: (_, __) {
            return CustomPaint(
              painter: _OledPainter(
                t: _ctrl.value,
                mode: widget.mode,
                primary: widget.primaryColor.withValues(alpha: (widget.brightnessPercent / 100.0).clamp(0.25, 1.0)),
                secondary: widget.secondaryColor.withValues(alpha: (widget.brightnessPercent / 100.0).clamp(0.25, 1.0)),
                customPixels: widget.customPixels,
              ),
              size: Size.infinite,
            );
          },
        ),
      ),
    );
  }
}

class _OledPainter extends CustomPainter {
  final double t;
  final OledRenderMode mode;
  final Color primary;
  final Color secondary;
  final List<int>? customPixels;

  _OledPainter({
    required this.t,
    required this.mode,
    required this.primary,
    required this.secondary,
    this.customPixels,
  });

  @override
  void paint(Canvas canvas, Size size) {
    // Draw subtle 128x64 OLED matrix dot backdrop
    final gridPaint = Paint()..color = const Color(0x0DFFFFFF);
    final cellW = size.width / FrameSerializer.width;
    final cellH = size.height / FrameSerializer.height;
    for (int x = 0; x < 128; x += 4) {
      for (int y = 0; y < 64; y += 4) {
        canvas.drawRect(Rect.fromLTWH(x * cellW, y * cellH, 1.2, 1.2), gridPaint);
      }
    }

    if (customPixels != null && customPixels!.length == FrameSerializer.pixelCount) {
      final pCyan = Paint()..color = primary;
      final pAmber = Paint()..color = secondary;
      for (int i = 0; i < FrameSerializer.pixelCount; i++) {
        final v = customPixels![i];
        if (v == 0) continue;
        final x = (i % FrameSerializer.width) * cellW;
        final y = (i ~/ FrameSerializer.width) * cellH;
        canvas.drawRect(Rect.fromLTWH(x, y, cellW + 0.3, cellH + 0.3), v == 2 ? pAmber : pCyan);
      }
      return;
    }

    final cx = size.width / 2;
    final cy = size.height / 2;
    final pMain = Paint()..color = primary..style = PaintingStyle.fill;
    final pSec = Paint()..color = secondary..style = PaintingStyle.fill;
    final pDark = Paint()..color = IceTheme.oledBlack..style = PaintingStyle.fill;

    // Periodic blink factor
    final blinkCycle = (t * 2) % 1.0;
    final blinkScale = (blinkCycle > 0.90 && blinkCycle < 0.96) ? 0.12 : 1.0;

    switch (mode) {
      case OledRenderMode.cokeBottle:
        _drawBottle(canvas, Offset(cx - size.width * 0.16, cy), size.height * 0.56 * blinkScale, pMain, pSec);
        _drawBottle(canvas, Offset(cx + size.width * 0.16, cy), size.height * 0.56 * blinkScale, pMain, pSec);
        break;
      case OledRenderMode.roboPupil:
        final dx = math.sin(t * math.pi * 2) * 5;
        for (final sign in [-1.0, 1.0]) {
          final ex = cx + sign * size.width * 0.16;
          final r = size.height * 0.24;
          canvas.drawCircle(Offset(ex, cy), r, pMain);
          canvas.drawCircle(Offset(ex + dx - sign * 3, cy + 2), r * 0.42, pSec);
          canvas.drawRect(Rect.fromLTWH(ex - r - 2, cy - r - 2, r * 2 + 4, r * 0.72), pDark);
        }
        break;
      case OledRenderMode.sportsWheel:
        final rot = t * math.pi * 8;
        final roamX = (t * (size.width + 60)) - 30;
        _drawWheel(canvas, Offset(cx - size.width * 0.17, cy - 4), size.height * 0.22, rot, pMain, pSec);
        _drawWheel(canvas, Offset(cx + size.width * 0.17, cy - 4), size.height * 0.22, rot, pMain, pSec);
        _drawWheel(canvas, Offset(roamX, size.height * 0.80), size.height * 0.12, rot * 1.5, pSec, pMain);
        break;
      case OledRenderMode.gamingPad:
        final beat = 1.0 + math.sin(t * math.pi * 4) * 0.05;
        final r = Rect.fromCenter(center: Offset(cx, cy), width: size.width * 0.44 * beat, height: size.height * 0.52 * beat);
        canvas.drawRRect(RRect.fromRectAndRadius(r, const Radius.circular(18)), Paint()..color = primary..style = PaintingStyle.stroke..strokeWidth = 3);
        // D-Pad
        canvas.drawRect(Rect.fromCenter(center: Offset(cx - size.width * 0.11, cy), width: 16, height: 5), pSec);
        canvas.drawRect(Rect.fromCenter(center: Offset(cx - size.width * 0.11, cy), width: 5, height: 16), pSec);
        // ABXY buttons
        canvas.drawCircle(Offset(cx + size.width * 0.11, cy - 6), 3.2, pSec);
        canvas.drawCircle(Offset(cx + size.width * 0.15, cy), 3.2, pMain);
        canvas.drawCircle(Offset(cx + size.width * 0.11, cy + 6), 3.2, pMain);
        canvas.drawCircle(Offset(cx + size.width * 0.07, cy), 3.2, pSec);
        break;
      case OledRenderMode.musicWave:
        const bars = 14;
        final bw = (size.width * 0.8) / bars;
        for (int i = 0; i < bars; i++) {
          final h = (0.25 + 0.7 * (0.5 + 0.5 * math.sin(t * math.pi * 6 + i * 0.7))) * (size.height * 0.55);
          canvas.drawRRect(
            RRect.fromRectAndRadius(Rect.fromLTWH(size.width * 0.1 + i * bw + 2, size.height * 0.82 - h, bw - 5, h), const Radius.circular(3)),
            i.isEven ? pMain : pSec,
          );
        }
        break;
      case OledRenderMode.sleepy:
        for (final sign in [-1.0, 1.0]) {
          canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromCenter(center: Offset(cx + sign * size.width * 0.16, cy), width: 32, height: 5), const Radius.circular(3)), pMain);
        }
        final bR = 4 + (math.sin(t * math.pi * 2) + 1) * 5;
        canvas.drawCircle(Offset(cx + 12, cy + 16), bR, Paint()..color = primary.withValues(alpha: 0.5)..style = PaintingStyle.stroke..strokeWidth = 2);
        break;
      case OledRenderMode.heart:
        final s = 1.0 + math.sin(t * math.pi * 4) * 0.14;
        for (final sign in [-1.0, 1.0]) {
          final hx = cx + sign * size.width * 0.16;
          canvas.drawCircle(Offset(hx - 6 * s, cy - 4 * s), 8 * s, pMain);
          canvas.drawCircle(Offset(hx + 6 * s, cy - 4 * s), 8 * s, pMain);
          final path = Path()
            ..moveTo(hx - 13 * s, cy - 1 * s)
            ..lineTo(hx + 13 * s, cy - 1 * s)
            ..lineTo(hx, cy + 14 * s)
            ..close();
          canvas.drawPath(path, pMain);
        }
        break;
      case OledRenderMode.loading:
        final sweep = t * math.pi * 2;
        canvas.drawArc(
          Rect.fromCenter(center: Offset(cx, cy), width: 42, height: 42),
          sweep,
          math.pi * 1.35,
          false,
          Paint()..color = primary..style = PaintingStyle.stroke..strokeWidth = 4..strokeCap = StrokeCap.round,
        );
        break;
      case OledRenderMode.glitch:
        final jitter = math.sin(t * 45) * 6;
        _drawDualEyes(canvas, size, Offset(jitter, 0), 1.0, pMain, pSec, happy: false, angry: false);
        canvas.drawRect(Rect.fromLTWH(0, (t * size.height) % size.height, size.width, 2.5), pSec);
        break;
      case OledRenderMode.happy:
        _drawDualEyes(canvas, size, Offset.zero, 0.55, pMain, pSec, happy: true, angry: false);
        break;
      case OledRenderMode.angry:
        _drawDualEyes(canvas, size, Offset.zero, 0.85, pMain, pSec, happy: false, angry: true);
        break;
      case OledRenderMode.shakeSurprise:
        final sx = math.sin(t * math.pi * 10) * 6;
        _drawDualEyes(canvas, size, Offset(sx, 0), 1.15, pSec, pMain, happy: false, angry: false);
        break;
      case OledRenderMode.idleWander:
      case OledRenderMode.blink:
        final wx = mode == OledRenderMode.idleWander ? math.sin(t * math.pi * 2) * 14 : 0.0;
        _drawDualEyes(canvas, size, Offset(wx, 0), blinkScale, pMain, pSec, happy: false, angry: false);
        break;
    }
  }

  void _drawDualEyes(Canvas canvas, Size size, Offset offset, double scaleY, Paint pMain, Paint pSec, {required bool happy, required bool angry}) {
    final cx = size.width / 2 + offset.dx;
    final cy = size.height / 2 + offset.dy - 4;
    final eyeW = size.width * 0.14;
    final eyeH = size.height * 0.36 * scaleY;
    for (final sign in [-1.0, 1.0]) {
      final ex = cx + sign * size.width * 0.15;
      final rect = Rect.fromCenter(center: Offset(ex, cy), width: eyeW, height: math.max(3, eyeH));
      canvas.drawRRect(RRect.fromRectAndRadius(rect, const Radius.circular(8)), pMain);
      // 2-color top band (like hardware photo)
      if (!happy && scaleY > 0.5) {
        canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(rect.left, rect.top, rect.width, rect.height * 0.28), const Radius.circular(6)), pSec);
      }
      if (angry) {
        canvas.drawLine(Offset(ex - eyeW / 2, cy - eyeH / 2 - (sign < 0 ? 0 : 6)), Offset(ex + eyeW / 2, cy - eyeH / 2 - (sign < 0 ? 6 : 0)), Paint()..color = IceTheme.oledBlack..strokeWidth = 6);
      }
    }
    if (happy) {
      canvas.drawArc(Rect.fromCenter(center: Offset(cx, cy + 20), width: 32, height: 14), 0, math.pi, false, Paint()..color = pMain.color..style = PaintingStyle.stroke..strokeWidth = 3..strokeCap = StrokeCap.round);
    } else {
      canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromCenter(center: Offset(cx, cy + 24), width: 22, height: 4), const Radius.circular(2)), pMain);
    }
  }

  void _drawBottle(Canvas canvas, Offset center, double h, Paint body, Paint label) {
    final w = h * 0.48;
    final r = Rect.fromCenter(center: center, width: w, height: h);
    canvas.drawRRect(RRect.fromRectAndRadius(r, const Radius.circular(8)), body);
    canvas.drawRect(Rect.fromCenter(center: Offset(center.dx, center.dy - h * 0.52), width: w * 0.45, height: 4), label);
    canvas.drawRect(Rect.fromCenter(center: center, width: w * 0.85, height: h * 0.22), label);
  }

  void _drawWheel(Canvas canvas, Offset c, double r, double rot, Paint rim, Paint spoke) {
    canvas.drawCircle(c, r, Paint()..color = rim.color..style = PaintingStyle.stroke..strokeWidth = 3.5);
    canvas.drawCircle(c, r * 0.45, Paint()..color = spoke.color..style = PaintingStyle.stroke..strokeWidth = 2);
    for (int i = 0; i < 4; i++) {
      final a = rot + i * (math.pi / 4);
      canvas.drawLine(
        Offset(c.dx + math.cos(a) * r * 0.85, c.dy + math.sin(a) * r * 0.85),
        Offset(c.dx - math.cos(a) * r * 0.85, c.dy - math.sin(a) * r * 0.85),
        Paint()..color = spoke.color..strokeWidth = 2,
      );
    }
  }

  @override
  bool shouldRepaint(covariant _OledPainter old) => true;
}
