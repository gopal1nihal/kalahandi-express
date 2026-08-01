import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/api_service.dart';
import 'auth_screen.dart';

class RiderDashboard extends StatefulWidget {
  const RiderDashboard({super.key});

  @override
  State<RiderDashboard> createState() => _RiderDashboardState();
}

class _RiderDashboardState extends State<RiderDashboard> {
  bool _isOnline = true;

  static const Color swiggyOrange = Color(0xFFFC8019);
  // Define premium emerald color (Swiggy style)
  static const Color emerald = Color(0xFF10B981);
  static const Color emeraldDark = Color(0xFF065F46);
  static const Color emeraldDeep = Color(0xFF064E3B);

  // Mock list of assigned rider orders
  final List<Map<String, dynamic>> _orders = [
    {
      'id': 'ORD98231',
      'storeName': 'Blinkit Kalahandi Express Store',
      'storeAddress': 'Bhavanipatna Chowk',
      'customerName': 'Suresh Swain',
      'customerPhone': '+91 9876543210',
      'deliveryAddress': 'Kesinga Road, Ward 4, Bhavanipatna',
      'itemsCount': 3,
      'totalAmount': 345,
      'paymentMethod': 'COD',
      'status': 'assigned', // assigned, picked_up, delivered
      'payout': 45.0,
    },
    {
      'id': 'ORD98232',
      'storeName': 'Durga Pharmacy',
      'storeAddress': 'Junagarh Road, Bhavanipatna',
      'customerName': 'Priya Das',
      'customerPhone': '+91 9123456789',
      'deliveryAddress': 'College Road, Bhavanipatna',
      'itemsCount': 2,
      'totalAmount': 180,
      'paymentMethod': 'ONLINE',
      'status': 'picked_up',
      'payout': 40.0,
    },
  ];

  @override
  Widget build(BuildContext context) {
    final apiService = Provider.of<ApiService>(context);

    int completedCount = _orders.where((o) => o['status'] == 'delivered').length;
    double todaysEarnings = _orders
        .where((o) => o['status'] == 'delivered')
        .fold(0.0, (sum, o) => sum + (o['payout'] as double));

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: swiggyOrange,
        foregroundColor: Colors.white,
        elevation: 2,
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Swiggy Rider Delivery Fleet', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
            Text('Kalahandi District Grid', style: TextStyle(fontSize: 11, color: Colors.white70)),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.account_balance_wallet),
            tooltip: 'Bank Account & Payouts',
            onPressed: () => _showBankDetailsModal(context),
          ),
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () async {
              await apiService.logout();
              if (context.mounted) {
                Navigator.pushReplacement(
                  context,
                  MaterialPageRoute(builder: (_) => const AuthScreen()),
                );
              }
            },
          )
        ],
      ),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Online/Offline Toggle Header
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
              color: _isOnline ? emerald.withValues(alpha: 0.1) : Colors.grey.shade200,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 12,
                        height: 12,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: _isOnline ? emerald : Colors.grey,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Text(
                        _isOnline ? 'DUTY STATUS: ONLINE' : 'DUTY STATUS: OFFLINE',
                        style: TextStyle(
                          fontWeight: FontWeight.w800,
                          fontSize: 13,
                          color: _isOnline ? emeraldDark : Colors.grey.shade700,
                        ),
                      ),
                    ],
                  ),
                  Switch(
                    value: _isOnline,
                    activeTrackColor: emerald,
                    onChanged: (val) {
                      setState(() => _isOnline = val);
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text(val ? 'Rider Status set to Online' : 'Rider Status set to Offline'),
                          duration: const Duration(seconds: 1),
                        ),
                      );
                    },
                  ),
                ],
              ),
            ),

            // Performance Cards
            Padding(
              padding: const EdgeInsets.all(16.0),
              child: Row(
                children: [
                  Expanded(
                    child: Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: Colors.amber.shade50,
                        border: Border.all(color: Colors.amber.shade200),
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Column(
                        children: [
                          const Text('Today\'s Payout', style: TextStyle(fontSize: 12, color: Colors.grey, fontWeight: FontWeight.bold)),
                          const SizedBox(height: 4),
                          Text('₹${todaysEarnings.toStringAsFixed(0)}', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: Colors.amber.shade900)),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: Colors.blue.shade50,
                        border: Border.all(color: Colors.blue.shade200),
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Column(
                        children: [
                          const Text('Orders Completed', style: TextStyle(fontSize: 12, color: Colors.grey, fontWeight: FontWeight.bold)),
                          const SizedBox(height: 4),
                          Text('$completedCount', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: Colors.blue.shade900)),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),

            // Orders Section Title
            const Padding(
              padding: EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
              child: Text(
                'Assigned Delivery Tasks',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
              ),
            ),

            if (!_isOnline)
              const Center(
                child: Padding(
                  padding: EdgeInsets.all(32.0),
                  child: Text('Toggle duty status ONLINE to receive real-time order trips.', style: TextStyle(color: Colors.grey, fontWeight: FontWeight.bold)),
                ),
              )
            else
              ListView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: _orders.length,
                itemBuilder: (context, index) {
                  final order = _orders[index];
                  return Container(
                    margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(20),
                      boxShadow: const [BoxShadow(color: Colors.black12, blurRadius: 8, offset: Offset(0, 3))],
                    ),
                    child: Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'Order #${order['id']}',
                                style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16),
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                decoration: BoxDecoration(
                                  color: order['status'] == 'delivered'
                                      ? emerald.withValues(alpha: 0.2)
                                      : (order['status'] == 'picked_up' ? Colors.orange.shade100 : Colors.blue.shade100),
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Text(
                                  order['status'].toString().toUpperCase(),
                                  style: TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w800,
                                    color: order['status'] == 'delivered'
                                        ? emeraldDeep
                                        : (order['status'] == 'picked_up' ? Colors.orange.shade900 : Colors.blue.shade900),
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const Divider(height: 24),

                          // Pickup Detail
                          Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Icon(Icons.store, color: swiggyOrange, size: 22),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text('Pickup: ${order['storeName']}', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14)),
                                    Text(order['storeAddress'], style: const TextStyle(fontSize: 12, color: Colors.grey)),
                                  ],
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 14),

                          // Dropoff Detail
                          Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Icon(Icons.location_on, color: emerald, size: 22),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text('Deliver to: ${order['customerName']}', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14)),
                                    Text(order['deliveryAddress'], style: const TextStyle(fontSize: 12, color: Colors.grey)),
                                    Text('Phone: ${order['customerPhone']}', style: const TextStyle(fontSize: 12, color: Colors.blue, fontWeight: FontWeight.bold)),
                                  ],
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 14),

                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text('Collect Cash: ₹${order['totalAmount']} (${order['paymentMethod']})', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                              Text('Trip Payout: ₹${order['payout']}', style: const TextStyle(fontWeight: FontWeight.w800, color: emerald, fontSize: 14)),
                            ],
                          ),
                          const SizedBox(height: 16),

                          // Action Buttons
                          if (order['status'] == 'assigned')
                            ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: swiggyOrange,
                                foregroundColor: Colors.white,
                                minimumSize: const Size(double.infinity, 46),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                              ),
                              onPressed: () {
                                setState(() {
                                  order['status'] = 'picked_up';
                                });
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(content: Text('Order marked as Picked Up!')),
                                );
                              },
                              icon: const Icon(Icons.shopping_bag),
                              label: const Text('Mark Picked Up from Store', style: TextStyle(fontWeight: FontWeight.w800)),
                            )
                          else if (order['status'] == 'picked_up')
                            ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: emerald,
                                foregroundColor: Colors.white,
                                minimumSize: const Size(double.infinity, 46),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                              ),
                              onPressed: () {
                                setState(() {
                                  order['status'] = 'delivered';
                                });
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(content: Text('Order delivered to customer successfully!')),
                                );
                              },
                              icon: const Icon(Icons.check_circle),
                              label: const Text('Mark Delivered to Customer', style: TextStyle(fontWeight: FontWeight.w800)),
                            )
                          else
                            const Center(
                              child: Text(
                                '✓ Completed Trip',
                                style: TextStyle(color: emerald, fontWeight: FontWeight.w800),
                              ),
                            ),
                        ],
                      ),
                    ),
                  );
                },
              ),
          ],
        ),
      ),
    );
  }
  // Bank details modal (placeholder)
  void _showBankDetailsModal(BuildContext ctx) {
    showModalBottomSheet(
      context: ctx,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (_) {
        return Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Bank Account Details',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 12),
              const Text('Account Holder: John Doe'),
              const Text('Bank: State Bank of India'),
              const Text('Account No.: 1234 5678 9012 3456'),
              const Text('IFSC: SBIN0001234'),
              const SizedBox(height: 20),
              Align(
                alignment: Alignment.centerRight,
                child: ElevatedButton(
                  onPressed: () => Navigator.pop(ctx),
                  child: const Text('Close'),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

}

