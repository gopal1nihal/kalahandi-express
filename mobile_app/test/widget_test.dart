import 'package:flutter_test/flutter_test.dart';
import 'package:kalahandi_express/main.dart';

void main() {
  testWidgets('App smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const KalahandiExpressApp());
    expect(find.text('Kalahandi Express'), findsNothing); // Auth screen title
  });
}
