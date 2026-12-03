import 'package:flutter/material.dart';

import 'demos/inbox_screen_demo.dart';

void main() {
  final isLight = Uri.base.queryParameters['theme'] == 'light';
  runApp(FlutterLoomPreviewApp(initialLightMode: isLight));
}

class FlutterLoomPreviewApp extends StatelessWidget {
  const FlutterLoomPreviewApp({super.key, this.initialLightMode = false});

  final bool initialLightMode;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Flutter Loom Preview',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(useMaterial3: true, brightness: Brightness.light),
      darkTheme: ThemeData(useMaterial3: true, brightness: Brightness.dark),
      themeMode: initialLightMode ? ThemeMode.light : ThemeMode.dark,
      home: InboxScreenDemo(initialLightMode: initialLightMode),
    );
  }
}
