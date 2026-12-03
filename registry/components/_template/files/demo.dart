import 'package:flutter/material.dart';

import 'component.dart';

/// Interactive demo rendered in Flutter Loom's Web preview runner.
/// Keep `initialLightMode` so the preview theme toggle works automatically.
class ExampleComponentDemo extends StatelessWidget {
  const ExampleComponentDemo({
    super.key,
    this.initialLightMode = false,
  });

  final bool initialLightMode;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor:
          initialLightMode ? const Color(0xFFF6F7F5) : const Color(0xFF050608),
      body: const Center(
        child: Padding(
          padding: EdgeInsets.all(24),
          child: ExampleComponent(
            title: 'Example Component',
            subtitle: 'Replace with an interactive preview of your widget.',
          ),
        ),
      ),
    );
  }
}
