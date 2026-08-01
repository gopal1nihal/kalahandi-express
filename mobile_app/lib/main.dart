import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'screens/auth_screen.dart';
import 'screens/customer_home.dart';
import 'screens/rider_dashboard.dart';
import 'services/api_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final prefs = await SharedPreferences.getInstance();
  final String? token = prefs.getString('token');
  final String? role = prefs.getString('role');

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => ApiService(token: token, role: role)),
      ],
      child: const KalahandiExpressApp(),
    ),
  );
}

class KalahandiExpressApp extends StatelessWidget {
  const KalahandiExpressApp({super.key});

  @override
  Widget build(BuildContext context) {
    final apiService = Provider.of<ApiService>(context);

    // Primary red and secondary yellow colors (Blinkit/Zomato Odisha style)
    const MaterialColor brandRed = MaterialColor(
      0xFFE11D48,
      <int, Color>{
        50: Color(0xFFFFE4E6),
        100: Color(0xFFFECDD3),
        200: Color(0xFFFDA4AF),
        300: Color(0xFFFB7185),
        400: Color(0xFFF43F5E),
        500: Color(0xFFE11D48),
        600: Color(0xFFBE123C),
        700: Color(0xFF9F1239),
        800: Color(0xFF881337),
        900: Color(0xFF4C0519),
      },
    );

    return MaterialApp(
      title: 'Kalahandi Express',
      debugShowCheckedModeBanner: false,
      themeMode: ThemeMode.system,
      theme: ThemeData(
        useMaterial3: true,
        primarySwatch: brandRed,
        primaryColor: const Color(0xFFE11D48),
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFE11D48),
          primary: const Color(0xFFE11D48),
          secondary: const Color(0xFFF59E0B), // Yellow accent
          surface: const Color(0xFFF8FAFC),
        ),
        fontFamily: 'Inter',
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        colorScheme: ColorScheme.fromSeed(
          brightness: Brightness.dark,
          seedColor: const Color(0xFFE11D48),
          primary: const Color(0xFFE11D48),
          secondary: const Color(0xFFF59E0B),
          surface: const Color(0xFF0F172A),
        ),
      ),
      home: apiService.isAuthenticated
          ? (apiService.role == 'rider'
              ? const RiderDashboard()
              : const CustomerHome())
          : const AuthScreen(),
    );
  }
}
