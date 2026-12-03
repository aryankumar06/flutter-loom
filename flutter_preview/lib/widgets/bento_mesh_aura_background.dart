import 'dart:ui';

import 'package:flutter/material.dart';

/// 4-Color Harmonious Ambient Flow background modeled on Marple / Eucalipto /
/// Ocean Blue perceptual 4-stop ramps (`deep -> mid -> glow -> airyMist`)
/// floating over a deep obsidian canvas with zero muddy grey midpoints.
class BentoMeshAuraBackground extends StatelessWidget {
  const BentoMeshAuraBackground({
    super.key,
    this.ramp4,
    this.primaryGlow = const Color(0xFF7B4DFF),
    this.secondaryGlow = const Color(0xFF3E2CE8),
    this.baseColor = const Color(0xFF060710),
  });

  /// Curated reference 4-color ramps for direct use or inspiration.
  static const List<Color> marpleRamp = [
    Color(0xFFCA2851),
    Color(0xFFFF6766),
    Color(0xFFFFB173),
    Color(0xFFFFE3B3),
  ];

  static const List<Color> eucaliptoRamp = [
    Color(0xFF233B32),
    Color(0xFF4C7A66),
    Color(0xFF8FBBA6),
    Color(0xFFDDEEE3),
  ];

  static const List<Color> oceanBlueRamp = [
    Color(0xFF03045E),
    Color(0xFF0277B6),
    Color(0xFF48CBE4),
    Color(0xFFCBF0F8),
  ];

  /// Optional 4-stop harmonious ramp `[deep, mid, glow, mist]`.
  final List<Color>? ramp4;
  final Color primaryGlow;
  final Color secondaryGlow;
  final Color baseColor;

  List<Color> _resolvedRamp() {
    if (ramp4 != null && ramp4!.length >= 4) {
      return ramp4!.take(4).toList();
    }
    final hsl = HSLColor.fromColor(primaryGlow);
    final h = hsl.hue;
    final s = hsl.saturation.clamp(0.45, 0.88);
    return [
      HSLColor.fromAHSL(
        1.0,
        (h - 8) % 360,
        (s * 0.95).clamp(0.36, 0.86),
        0.22,
      ).toColor(),
      HSLColor.fromAHSL(1.0, h, s, 0.44).toColor(),
      HSLColor.fromAHSL(
        1.0,
        (h + 14) % 360,
        (s * 0.90).clamp(0.40, 0.85),
        0.66,
      ).toColor(),
      HSLColor.fromAHSL(
        1.0,
        (h + 22) % 360,
        (s * 0.72).clamp(0.30, 0.78),
        0.88,
      ).toColor(),
    ];
  }

  @override
  Widget build(BuildContext context) {
    final stops = _resolvedRamp();

    return RepaintBoundary(
      child: Stack(
        fit: StackFit.expand,
        children: [
          // Deep obsidian floor
          ColoredBox(color: baseColor),

          // Smooth 4-stop atmospheric flow (Deep -> Mid -> Glow -> Airy Mist)
          ImageFiltered(
            imageFilter: ImageFilter.blur(sigmaX: 48, sigmaY: 48),
            child: CustomPaint(
              painter: _FourColorAmbientPainter(
                c1Deep: stops[0],
                c2Mid: stops[1],
                c3Glow: stops[2],
                c4Mist: stops[3],
              ),
            ),
          ),

          // Subtle top-right contrast scrim so white typography stays razor-sharp
          DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topRight,
                end: Alignment.bottomLeft,
                colors: [
                  baseColor.withValues(alpha: 0.58),
                  Colors.transparent,
                  baseColor.withValues(alpha: 0.24),
                ],
                stops: const [0.0, 0.48, 1.0],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _FourColorAmbientPainter extends CustomPainter {
  const _FourColorAmbientPainter({
    required this.c1Deep,
    required this.c2Mid,
    required this.c3Glow,
    required this.c4Mist,
  });

  final Color c1Deep;
  final Color c2Mid;
  final Color c3Glow;
  final Color c4Mist;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;

    // 1. Broad diagonal 4-color harmonic base ribbon (Deep -> Mid -> Glow -> Mist)
    final ribbonPaint = Paint()
      ..shader = LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [
          c1Deep.withValues(alpha: 0.70),
          c2Mid.withValues(alpha: 0.42),
          c3Glow.withValues(alpha: 0.24),
          Colors.transparent,
        ],
        stops: const [0.0, 0.34, 0.68, 1.0],
      ).createShader(Rect.fromLTWH(0, 0, w, h));
    canvas.drawRect(Rect.fromLTWH(0, 0, w, h), ribbonPaint);

    // 2. Luminous left-edge light-leak beam (c4Mist -> c3Glow -> c2Mid)
    final leftBeamRect = Rect.fromLTWH(
      -w * 0.16,
      -h * 0.04,
      w * 0.46,
      h * 0.92,
    );
    final leftBeamPaint = Paint()
      ..shader = LinearGradient(
        begin: Alignment.centerLeft,
        end: Alignment.centerRight,
        colors: [
          c4Mist.withValues(alpha: 0.58),
          c3Glow.withValues(alpha: 0.52),
          c2Mid.withValues(alpha: 0.28),
          Colors.transparent,
        ],
        stops: const [0.0, 0.32, 0.66, 1.0],
      ).createShader(leftBeamRect);
    canvas.drawOval(leftBeamRect, leftBeamPaint);

    // 3. Soft lower-center airy mist bloom (c4Mist -> c3Glow -> c1Deep)
    final lowerBloomCenter = Offset(w * 0.38, h * 0.92);
    final lowerBloomPaint = Paint()
      ..shader = RadialGradient(
        colors: [
          c4Mist.withValues(alpha: 0.48),
          c3Glow.withValues(alpha: 0.40),
          c2Mid.withValues(alpha: 0.22),
          c1Deep.withValues(alpha: 0.12),
          Colors.transparent,
        ],
        stops: const [0.0, 0.28, 0.54, 0.78, 1.0],
      ).createShader(
        Rect.fromCircle(center: lowerBloomCenter, radius: w * 0.85),
      );
    canvas.drawCircle(lowerBloomCenter, w * 0.85, lowerBloomPaint);

    // 4. Lower-right subtle midtone plume for visual depth
    final rightPlumeCenter = Offset(w * 0.90, h * 0.78);
    final rightPlumePaint = Paint()
      ..shader = RadialGradient(
        colors: [
          c2Mid.withValues(alpha: 0.36),
          c1Deep.withValues(alpha: 0.18),
          Colors.transparent,
        ],
        stops: const [0.0, 0.55, 1.0],
      ).createShader(
        Rect.fromCircle(center: rightPlumeCenter, radius: w * 0.52),
      );
    canvas.drawCircle(rightPlumeCenter, w * 0.52, rightPlumePaint);
  }

  @override
  bool shouldRepaint(covariant _FourColorAmbientPainter oldDelegate) =>
      oldDelegate.c1Deep != c1Deep ||
      oldDelegate.c2Mid != c2Mid ||
      oldDelegate.c3Glow != c3Glow ||
      oldDelegate.c4Mist != c4Mist;
}
