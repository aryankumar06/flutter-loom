import 'package:flutter/material.dart';

import 'generated/demo_registry.dart';

void main() {
  final query = Uri.base.queryParameters;
  final isLight = query['theme'] == 'light';
  final requestedComponent = query['component']?.trim();
  final resolvedSlug =
      (requestedComponent != null && requestedComponent.isNotEmpty)
          ? requestedComponent
          : (demoRegistry.isNotEmpty ? demoRegistry.keys.first : null);

  runApp(
    FlutterLoomPreviewApp(
      componentSlug: resolvedSlug,
      initialLightMode: isLight,
    ),
  );
}

class FlutterLoomPreviewApp extends StatelessWidget {
  const FlutterLoomPreviewApp({
    super.key,
    this.componentSlug,
    this.initialLightMode = false,
  });

  final String? componentSlug;
  final bool initialLightMode;

  @override
  Widget build(BuildContext context) {
    final slug = componentSlug?.trim();
    final builder = (slug != null && slug.isNotEmpty)
        ? demoRegistry[slug]
        : (demoRegistry.isNotEmpty ? demoRegistry.values.first : null);

    return MaterialApp(
      title: 'Flutter Loom Preview',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(useMaterial3: true, brightness: Brightness.light),
      darkTheme: ThemeData(useMaterial3: true, brightness: Brightness.dark),
      themeMode: initialLightMode ? ThemeMode.light : ThemeMode.dark,
      home: builder != null
          ? builder(initialLightMode: initialLightMode)
          : _PreviewNotFoundScreen(
              requestedSlug: slug ?? 'unknown',
              availableRoutes: demoRegistry.keys.toList(),
              isLightMode: initialLightMode,
            ),
    );
  }
}

class _PreviewNotFoundScreen extends StatelessWidget {
  const _PreviewNotFoundScreen({
    required this.requestedSlug,
    required this.availableRoutes,
    required this.isLightMode,
  });

  final String requestedSlug;
  final List<String> availableRoutes;
  final bool isLightMode;

  @override
  Widget build(BuildContext context) {
    final bg = isLightMode ? const Color(0xFFF6F7F5) : const Color(0xFF050608);
    final fg = isLightMode ? const Color(0xFF101828) : Colors.white;
    final muted =
        isLightMode ? const Color(0xFF475467) : const Color(0xFF989BA8);

    return Scaffold(
      backgroundColor: bg,
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.widgets_outlined, size: 36, color: muted),
              const SizedBox(height: 12),
              Text(
                'Component preview not found',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w700,
                  color: fg,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                'No registered preview matched "$requestedSlug".',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 13, color: muted),
              ),
              if (availableRoutes.isNotEmpty) ...[
                const SizedBox(height: 14),
                Text(
                  'Available: ${availableRoutes.join(', ')}',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 12,
                    color: muted,
                    fontFamily: 'monospace',
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
