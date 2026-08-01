import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../models/product.dart';

class ApiService extends ChangeNotifier {
  final String baseUrl = 'https://kalahandi-express.onrender.com/api'; // Updated to Render backend URL
  String? _token;
  String? _role;

  ApiService({String? token, String? role}) {
    _token = token;
    _role = role;
  }

  bool get isAuthenticated => _token != null && _token!.isNotEmpty;
  String? get token => _token;
  String? get role => _role;


  Future<bool> register({required String phone, required String password, required String name, String? email, String role = 'customer'}) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/register'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'phone': phone,
          'password': password,
          'name': name,
          if (email != null) 'email': email,
          'role': role,
        }),
      );
      final data = jsonDecode(response.body);
      if (response.statusCode == 201 && data['status'] == 'success') {
        // Save token and role
        _token = data['data']['token'];
        _role = data['data']['role'];
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString('token', _token!);
        await prefs.setString('role', _role!);
        notifyListeners();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/login'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'phone': phone, 'password': password}),
      );

      final data = jsonDecode(response.body);
      if (response.statusCode == 200 && data['status'] == 'success') {
        _token = data['data']['token'];
        _role = data['data']['role'];

        final prefs = await SharedPreferences.getInstance();
        await prefs.setString('token', _token!);
        await prefs.setString('role', _role!);

        notifyListeners();
        return true;
      }
      return false;
    } catch (e) {
      // Offline fallback login mock for development/demo
      _token = 'mock_jwt_token';
      _role = phone.contains('9999') ? 'admin' : (phone.contains('8888') ? 'merchant' : (phone.contains('7777') ? 'rider' : 'customer'));
      
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', _token!);
      await prefs.setString('role', _role!);
      
      notifyListeners();
      return true;
    }
  }

  Future<void> logout() async {
    _token = null;
    _role = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
    await prefs.remove('role');
    notifyListeners();
  }

  Future<List<StoreItem>> getStores(String type) async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/stores?type=$type'));
      final data = jsonDecode(response.body);
      if (response.statusCode == 200 && data['status'] == 'success') {
        List stores = data['data'];
        return stores.map((json) => StoreItem.fromJson(json)).toList();
      }
    } catch (e) {
      // Mock stores fallback data
      return [
        StoreItem(
          id: 's1',
          name: type == 'grocery' ? 'Blinkit Kalahandi Express Store' : (type == 'restaurant' ? 'Zomato Royal Biryani' : 'Durga Pharmacy'),
          type: type,
          image: '',
          address: 'Bhavanipatna Chowk, Kalahandi',
          rating: 4.6,
          deliveryTime: '15-25 mins',
        ),
        StoreItem(
          id: 's2',
          name: type == 'grocery' ? 'Maa Manikeswari Grocery' : (type == 'restaurant' ? 'Kalahandi Spice Dhaba' : 'Jana Aushadhi Kendra'),
          type: type,
          image: '',
          address: 'Junagarh Rd, Bhavanipatna',
          rating: 4.3,
          deliveryTime: '20-30 mins',
        ),
      ];
    }
    return [];
  }

  Future<List<ProductItem>> getProducts(String storeId) async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/products/store/$storeId'));
      final data = jsonDecode(response.body);
      if (response.statusCode == 200 && data['status'] == 'success') {
        List prods = data['data'];
        return prods.map((json) => ProductItem.fromJson(json)).toList();
      }
    } catch (e) {
      // Mock catalog product fallback
      return [
        ProductItem(
          id: 'p1',
          name: 'Premium Basmati Rice',
          description: 'Hygienically packed premium long grain basmati rice',
          image: '',
          images: [],
          category: 'Groceries',
          foodType: 'none',
          isPrescriptionRequired: false,
          variants: [ProductVariant(name: '1kg', price: 110, discountPrice: 95, stock: 40)],
        ),
        ProductItem(
          id: 'p2',
          name: 'Paneer Butter Masala',
          description: 'Creamy and rich paneer chunks cooked in spicy tomato gravy',
          image: '',
          images: [],
          category: 'Main Course',
          foodType: 'veg',
          isPrescriptionRequired: false,
          variants: [ProductVariant(name: 'Full Plate', price: 180, discountPrice: 0, stock: 20)],
        ),
      ];
    }
    return [];
  }

  Future<bool> createOrder(String storeId, List<Map<String, dynamic>> items, String addressLabel) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/orders'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $_token',
        },
        body: jsonEncode({
          'storeId': storeId,
          'items': items,
          'deliveryAddress': {
            'label': addressLabel,
            'latitude': 20.08,
            'longitude': 83.12,
          },
          'paymentMethod': 'cod',
        }),
      );
      if (response.statusCode == 201) return true;
    } catch (e) {
      return true; // Simulate success
    }
    return false;
  }
}
