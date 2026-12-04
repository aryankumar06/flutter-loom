import 'package:flutter/material.dart';

import 'component.dart';

/// Interactive demo showcasing [GooeyInput] with spring physics, live filtering,
/// and configurable gooey liquid intensity across light and dark surfaces.
class GooeyInputDemo extends StatefulWidget {
  /// Creates a [GooeyInputDemo].
  const GooeyInputDemo({super.key, this.initialLightMode = false});

  /// Whether the preview initializes on a light canvas background.
  final bool initialLightMode;

  @override
  State<GooeyInputDemo> createState() => _GooeyInputDemoState();
}

class _GooeyInputDemoState extends State<GooeyInputDemo> {
  static const List<String> _sampleRegistryItems = [
    'Gooey Input',
    'Inbox Screen',
    'Ocean Silk Shader',
    'Spring Tab Pill',
    'Glass Status Card',
    'Parallax Hero Deck',
  ];

  String _query = '';
  bool _isExpanded = false;
  double _gooeyIntensity = 1.0;

  @override
  Widget build(BuildContext context) {
    final isLight = widget.initialLightMode ||
        Theme.of(context).brightness == Brightness.light;
    final bg = isLight ? const Color(0xFFF6F7F5) : const Color(0xFF060A14);
    final cardBg = isLight ? Colors.white : const Color(0xFF0D1526);
    final border = isLight ? const Color(0xFFE2E8F0) : const Color(0xFF1E293B);
    final titleColor = isLight ? const Color(0xFF0D1726) : Colors.white;
    final mutedColor =
        isLight ? const Color(0xFF475467) : const Color(0xFF94A3B8);

    final matches = _sampleRegistryItems
        .where(
          (item) =>
              _query.trim().isEmpty ||
              item.toLowerCase().contains(_query.trim().toLowerCase()),
        )
        .toList();

    return Scaffold(
      backgroundColor: bg,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 20,
                      vertical: 28,
                    ),
                    decoration: BoxDecoration(
                      color: cardBg,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(color: border),
                    ),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              'GOOEY SEARCH',
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                                letterSpacing: 1.1,
                                color: mutedColor,
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 4,
                              ),
                              decoration: BoxDecoration(
                                color: _isExpanded
                                    ? const Color(0xFF083DA9)
                                        .withValues(alpha: 0.14)
                                    : bg,
                                borderRadius: BorderRadius.circular(999),
                                border: Border.all(color: border),
                              ),
                              child: Text(
                                _isExpanded ? 'Expanded' : 'Collapsed',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: _isExpanded
                                      ? const Color(0xFF3B82F6)
                                      : mutedColor,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 28),
                        GooeyInput(
                          placeholder: 'Search...',
                          collapsedWidth: 122,
                          expandedWidth: 214,
                          expandedOffset: 50,
                          height: 42,
                          gooeyIntensity: _gooeyIntensity,
                          onValueChanged: (val) => setState(() => _query = val),
                          onOpenChanged: (open) =>
                              setState(() => _isExpanded = open),
                        ),
                        const SizedBox(height: 24),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          alignment: WrapAlignment.center,
                          children: [
                            _PresetButton(
                              label: 'Subtle Goo',
                              active: _gooeyIntensity == 0.4,
                              isLight: isLight,
                              onTap: () =>
                                  setState(() => _gooeyIntensity = 0.4),
                            ),
                            _PresetButton(
                              label: 'Default',
                              active: _gooeyIntensity == 1.0,
                              isLight: isLight,
                              onTap: () =>
                                  setState(() => _gooeyIntensity = 1.0),
                            ),
                            _PresetButton(
                              label: 'Heavy Liquid',
                              active: _gooeyIntensity == 1.65,
                              isLight: isLight,
                              onTap: () =>
                                  setState(() => _gooeyIntensity = 1.65),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: cardBg,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: border),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          _query.trim().isEmpty
                              ? 'Filtered results (${matches.length})'
                              : 'Matches for "$_query" (${matches.length})',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: mutedColor,
                          ),
                        ),
                        const SizedBox(height: 10),
                        if (matches.isEmpty)
                          Text(
                            'No matching Flutter components.',
                            style: TextStyle(fontSize: 13, color: mutedColor),
                          )
                        else
                          Wrap(
                            spacing: 6,
                            runSpacing: 6,
                            children: matches
                                .map(
                                  (item) => Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 10,
                                      vertical: 6,
                                    ),
                                    decoration: BoxDecoration(
                                      color: bg,
                                      borderRadius: BorderRadius.circular(8),
                                      border: Border.all(color: border),
                                    ),
                                    child: Text(
                                      item,
                                      style: TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w500,
                                        color: titleColor,
                                      ),
                                    ),
                                  ),
                                )
                                .toList(),
                          ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _PresetButton extends StatelessWidget {
  const _PresetButton({
    required this.label,
    required this.active,
    required this.isLight,
    required this.onTap,
  });

  final String label;
  final bool active;
  final bool isLight;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: active
              ? const Color(0xFF083DA9)
              : (isLight ? const Color(0xFFF1F5F9) : const Color(0xFF131D33)),
          borderRadius: BorderRadius.circular(999),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w600,
            color: active
                ? Colors.white
                : (isLight ? const Color(0xFF334155) : const Color(0xFFCBD5E1)),
          ),
        ),
      ),
    );
  }
}
