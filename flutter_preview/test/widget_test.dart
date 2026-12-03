import 'package:flutter/material.dart';
import 'package:flutter_loom_preview/demos/bento_mesh_aura_demo.dart';
import 'package:flutter_loom_preview/widgets/bento_mesh_aura_background.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('BentoMeshAuraBackground renders blur and CustomPaint layers', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: SizedBox(
          width: 400,
          height: 400,
          child: BentoMeshAuraBackground(),
        ),
      ),
    );

    expect(find.byType(BentoMeshAuraBackground), findsOneWidget);
    expect(find.byType(ImageFiltered), findsOneWidget);
    expect(find.byType(CustomPaint), findsWidgets);
  });

  testWidgets('BentoMeshAuraBackground accepts curated 4-stop ramps', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: SizedBox(
          width: 400,
          height: 400,
          child: BentoMeshAuraBackground(
            ramp4: BentoMeshAuraBackground.oceanBlueRamp,
          ),
        ),
      ),
    );

    final widget = tester.widget<BentoMeshAuraBackground>(
      find.byType(BentoMeshAuraBackground),
    );
    expect(widget.ramp4, equals(BentoMeshAuraBackground.oceanBlueRamp));
  });

  testWidgets('BentoMeshAuraDemo switches between aura presets on tap', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(const MaterialApp(home: BentoMeshAuraDemo()));

    expect(find.text('Ocean Blue'), findsWidgets);

    await tester.tap(find.widgetWithText(ChoiceChip, 'Marple'));
    await tester.pump();

    expect(find.text('Crimson coral into warm amber mist'), findsOneWidget);

    await tester.tap(find.widgetWithText(ChoiceChip, 'Eucalipto'));
    await tester.pump();

    expect(find.text('Botanical moss to pale eucalyptus mist'), findsOneWidget);
  });
}
