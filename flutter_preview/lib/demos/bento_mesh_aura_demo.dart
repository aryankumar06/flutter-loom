import 'package:flutter/material.dart';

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
}
