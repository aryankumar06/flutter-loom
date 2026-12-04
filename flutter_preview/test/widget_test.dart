import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_loom_preview/generated/components/gooey_input/component.dart';
import 'package:flutter_loom_preview/generated/components/inbox_screen/component.dart';
import 'package:flutter_loom_preview/generated/components/inbox_screen/demo.dart';
import 'package:flutter_loom_preview/generated/demo_registry.dart';
import 'package:flutter_loom_preview/main.dart';

void main() {
  testWidgets('Generated demoRegistry resolves inbox-screen preview route', (
    WidgetTester tester,
  ) async {
    expect(demoRegistry.containsKey('inbox-screen'), isTrue);

    await tester.pumpWidget(
      const FlutterLoomPreviewApp(componentSlug: 'inbox-screen'),
    );
    await tester.pumpAndSettle();

    expect(find.byType(InboxScreen), findsOneWidget);
    expect(find.text("Let's Stay"), findsOneWidget);
    expect(find.text('Connected'), findsOneWidget);
    expect(find.text('Aryan Kumar'), findsOneWidget);
    expect(find.text('Maya Lin'), findsOneWidget);
  });

  testWidgets('FlutterLoomPreviewApp shows not-found screen for unknown slug', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      const FlutterLoomPreviewApp(componentSlug: 'missing-component'),
    );
    await tester.pumpAndSettle();

    expect(find.text('Component preview not found'), findsOneWidget);
    expect(
      find.text('No registered preview matched "missing-component".'),
      findsOneWidget,
    );
  });

  testWidgets('InboxScreen filters unread threads and requests tabs', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(const MaterialApp(home: InboxScreenDemo()));
    await tester.pumpAndSettle();

    await tester.tap(find.byKey(const ValueKey('inbox_filter_unread')));
    await tester.pumpAndSettle();

    expect(find.text('Aryan Kumar'), findsOneWidget);
    expect(find.text('Sana Patel'), findsNothing);

    await tester.tap(find.byKey(const ValueKey('inbox_filter_requests')));
    await tester.pumpAndSettle();

    expect(find.text('INCOMING REQUESTS'), findsOneWidget);
    expect(find.text('Elena Vance'), findsOneWidget);
    await tester.scrollUntilVisible(
      find.text('Kiran Rao'),
      120,
      scrollable: find.byWidgetPredicate(
        (widget) =>
            widget is Scrollable && widget.axisDirection == AxisDirection.down,
      ),
    );
    expect(find.text('SENT REQUESTS'), findsOneWidget);
    expect(find.text('Kiran Rao'), findsOneWidget);
  });

  testWidgets('InboxScreen search field filters conversations live', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(const MaterialApp(home: InboxScreenDemo()));
    await tester.pumpAndSettle();

    await tester.enterText(find.byType(TextField), 'Maya');
    await tester.pumpAndSettle();

    expect(find.text('Maya Lin'), findsOneWidget);
    expect(find.text('Aryan Kumar'), findsNothing);
  });

  testWidgets('Generated demoRegistry resolves gooey-input preview route', (
    WidgetTester tester,
  ) async {
    expect(demoRegistry.containsKey('gooey-input'), isTrue);

    await tester.pumpWidget(
      const FlutterLoomPreviewApp(componentSlug: 'gooey-input'),
    );
    await tester.pumpAndSettle();

    expect(find.byType(GooeyInput), findsOneWidget);
    expect(find.text('Collapsed'), findsOneWidget);

    await tester.tap(find.byType(GooeyInput));
    await tester.pumpAndSettle();

    expect(find.text('Expanded'), findsOneWidget);

    await tester.enterText(find.byType(TextField), 'Shader');
    await tester.pumpAndSettle();

    expect(find.text('Ocean Silk Shader'), findsOneWidget);
    expect(find.text('Inbox Screen'), findsNothing);
  });
}
