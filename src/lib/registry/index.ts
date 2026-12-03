import type {
  ComponentCategoryId,
  ExploreSortOption,
  FlutterComponent,
} from '@/types/component';

const BENTO_MESH_AURA_SOURCE = `import 'dart:ui';

import 'package:flutter/material.dart';

/// 4-Color Harmonious Ambient Flow background modeled on Marple / Eucalipto /
/// Ocean Blue perceptual 4-stop ramps (\`deep -> mid -> glow -> airyMist\`)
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

  /// Optional 4-stop harmonious ramp \`[deep, mid, glow, mist]\`.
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
}`;

const BENTO_MESH_AURA_DEMO_SOURCE = `import 'package:flutter/material.dart';

import '../widgets/bento_mesh_aura_background.dart';

class AuraRampPreset {
  const AuraRampPreset({
    required this.id,
    required this.label,
    required this.subtitle,
    this.ramp4,
    this.primaryGlow = const Color(0xFF7B4DFF),
  });

  final String id;
  final String label;
  final String subtitle;
  final List<Color>? ramp4;
  final Color primaryGlow;
}

class BentoMeshAuraDemo extends StatefulWidget {
  const BentoMeshAuraDemo({super.key, this.initialLightMode = false});

  final bool initialLightMode;

  @override
  State<BentoMeshAuraDemo> createState() => _BentoMeshAuraDemoState();
}

class _BentoMeshAuraDemoState extends State<BentoMeshAuraDemo> {
  static const List<AuraRampPreset> presets = [
    AuraRampPreset(
      id: 'ocean',
      label: 'Ocean Blue',
      subtitle: 'Deep abyssal navy to glacial cyan mist',
      ramp4: BentoMeshAuraBackground.oceanBlueRamp,
    ),
    AuraRampPreset(
      id: 'violet',
      label: 'Violet HSL',
      subtitle: 'Auto-derived 4-stop ramp from primaryGlow',
      primaryGlow: Color(0xFF7B4DFF),
    ),
    AuraRampPreset(
      id: 'marple',
      label: 'Marple',
      subtitle: 'Crimson coral into warm amber mist',
      ramp4: BentoMeshAuraBackground.marpleRamp,
    ),
    AuraRampPreset(
      id: 'eucalipto',
      label: 'Eucalipto',
      subtitle: 'Botanical moss to pale eucalyptus mist',
      ramp4: BentoMeshAuraBackground.eucaliptoRamp,
    ),
  ];

  int _selectedIndex = 0;

  @override
  Widget build(BuildContext context) {
    final active = presets[_selectedIndex];
    final isLight = widget.initialLightMode;
    final baseColor =
        isLight ? const Color(0xFFF3F6FB) : const Color(0xFF060710);
    final foreground = isLight ? const Color(0xFF0D1726) : Colors.white;
    final mutedForeground = isLight
        ? const Color(0xFF425160)
        : Colors.white.withValues(alpha: 0.76);
    final cardSurface = isLight
        ? Colors.white.withValues(alpha: 0.78)
        : Colors.black.withValues(alpha: 0.34);
    final borderColor = isLight
        ? const Color(0xFF0D1726).withValues(alpha: 0.14)
        : Colors.white.withValues(alpha: 0.16);

    return Scaffold(
      body: Stack(
        fit: StackFit.expand,
        children: [
          BentoMeshAuraBackground(
            ramp4: active.ramp4,
            primaryGlow: active.primaryGlow,
            baseColor: baseColor,
          ),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'BENTO MESH AURA',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          letterSpacing: 1.8,
                          color: mutedForeground,
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 5,
                        ),
                        decoration: BoxDecoration(
                          color: cardSurface,
                          borderRadius: BorderRadius.circular(999),
                          border: Border.all(color: borderColor),
                        ),
                        child: Text(
                          active.label,
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w500,
                            color: foreground,
                          ),
                        ),
                      ),
                    ],
                  ),
                  Container(
                    constraints: const BoxConstraints(maxWidth: 480),
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: cardSurface,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: borderColor),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          active.label,
                          style: TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w600,
                            letterSpacing: -0.4,
                            color: foreground,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          active.subtitle,
                          style: TextStyle(
                            fontSize: 13,
                            height: 1.45,
                            color: mutedForeground,
                          ),
                        ),
                        const SizedBox(height: 16),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: List.generate(presets.length, (index) {
                            final preset = presets[index];
                            final selected = index == _selectedIndex;
                            return ChoiceChip(
                              label: Text(preset.label),
                              selected: selected,
                              onSelected: (_) {
                                setState(() => _selectedIndex = index);
                              },
                            );
                          }),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}`;

export const componentRegistry: FlutterComponent[] = [
  {
    slug: 'bento-mesh-aura-background',
    name: 'Bento Mesh Aura Background',
    summary:
      '4-color perceptual ambient flow background built with CustomPainter, ImageFilter.blur, and a directional contrast scrim.',
    description:
      'Renders a layered 4-stop ambient background (deep -> mid -> glow -> airy mist) over an obsidian or custom baseColor using CustomPainter, a 48px Gaussian ImageFilter.blur inside a RepaintBoundary, and a top-right scrim for crisp foreground typography. Includes marpleRamp, eucaliptoRamp, and oceanBlueRamp presets or derives a 4-stop HSL ramp from primaryGlow.',
    category: 'background-effects',
    tags: ['CustomPainter', 'ImageFilter', 'Gradients', 'HSLColor', 'Zero Dependencies'],
    author: {
      name: 'Aryan Kumar',
      handle: '@aryankumar06',
      githubUrl: 'https://github.com/aryankumar06',
    },
    flutterSdk: '>=3.27.0',
    dartSdk: '>=3.6.0',
    platforms: ['Android', 'iOS', 'Web', 'macOS', 'Windows', 'Linux'],
    dependencies: [],
    files: [
      {
        fileName: 'bento_mesh_aura_background.dart',
        language: 'dart',
        code: BENTO_MESH_AURA_SOURCE,
      },
      {
        fileName: 'bento_mesh_aura_demo.dart',
        language: 'dart',
        code: BENTO_MESH_AURA_DEMO_SOURCE,
      },
    ],
    aiPrompt:
      'Implement BentoMeshAuraBackground in Flutter (SDK >=3.27.0, Dart >=3.6.0) using only dart:ui and package:flutter/material.dart with zero external packages. Define BentoMeshAuraBackground as a StatelessWidget accepting optional List<Color>? ramp4, primaryGlow (default Color(0xFF7B4DFF)), secondaryGlow (default Color(0xFF3E2CE8)), and baseColor (default Color(0xFF060710)), plus static const 4-stop presets marpleRamp, eucaliptoRamp, and oceanBlueRamp. When ramp4 is omitted or has fewer than 4 colors, compute a 4-stop HSL ramp from primaryGlow. Wrap a Stack(fit: StackFit.expand) in a RepaintBoundary containing ColoredBox(color: baseColor), an ImageFiltered(imageFilter: ImageFilter.blur(sigmaX: 48, sigmaY: 48)) wrapping a CustomPaint(_FourColorAmbientPainter) that draws a diagonal linear ribbon, a left-edge oval light-leak beam, a lower-center radial mist bloom, and a lower-right radial plume using Color.withValues(alpha: ...), followed by a top-right-to-bottom-left contrast DecoratedBox scrim.',
    installNotes:
      'Copy bento_mesh_aura_background.dart into lib/widgets/ and wrap it inside a Stack behind your foreground layout. No pub.dev packages, custom fonts, assets, or shader files are required.',
    publishedAt: '2026-12-04',
    previewUrl: '/flutter-preview/index.html',
    previewImage: '/previews/bento-mesh-aura-background.png',
    featured: true,
  },
];

export function getAllComponents(): FlutterComponent[] {
  return componentRegistry;
}

export function getFeaturedComponents(): FlutterComponent[] {
  return componentRegistry.filter((item) => item.featured);
}

export function getComponentBySlug(slug: string): FlutterComponent | undefined {
  return componentRegistry.find((item) => item.slug === slug);
}

export function getRelatedComponents(component: FlutterComponent): FlutterComponent[] {
  if (component.relatedSlugs?.length) {
    return component.relatedSlugs
      .map((slug) => getComponentBySlug(slug))
      .filter((item): item is FlutterComponent => Boolean(item));
  }
  return componentRegistry
    .filter((item) => item.slug !== component.slug && item.category === component.category)
    .slice(0, 3);
}

export function filterComponents({
  query = '',
  category = 'all',
  sort = 'newest',
}: {
  query?: string;
  category?: ComponentCategoryId | 'all';
  sort?: ExploreSortOption;
}): FlutterComponent[] {
  const normalized = query.trim().toLowerCase();

  const filtered = componentRegistry.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalized) return true;

    const haystack = [item.name, item.summary, item.description, item.author.name, ...item.tags]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });

  return [...filtered].sort((a, b) => {
    if (sort === 'alphabetical') return a.name.localeCompare(b.name);
    if (sort === 'category') return a.category.localeCompare(b.category);
    return b.publishedAt.localeCompare(a.publishedAt);
  });
}
