import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_loom_preview/demos/inbox_screen_demo.dart';
import 'package:flutter_loom_preview/widgets/inbox_screen.dart';

void main() {
  testWidgets('InboxScreen renders gradient hero, search bar, and threads', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(const MaterialApp(home: InboxScreenDemo()));
    await tester.pumpAndSettle();

    expect(find.byType(InboxScreen), findsOneWidget);
    expect(find.text("Let's Stay"), findsOneWidget);
    expect(find.text('Connected'), findsOneWidget);
    expect(find.text('Aryan Kumar'), findsOneWidget);
    expect(find.text('Maya Lin'), findsOneWidget);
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
}
