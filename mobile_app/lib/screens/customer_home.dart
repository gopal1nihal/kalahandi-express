import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/product.dart';
import '../services/api_service.dart';
import 'auth_screen.dart';

class CustomerHome extends StatefulWidget {
  const CustomerHome({super.key});

  @override
  State<CustomerHome> createState() => _CustomerHomeState();
}

class _CustomerHomeState extends State<CustomerHome> {
  String _selectedCategory = 'all'; // all, grocery, restaurant, pharmacy
  String _selectedLocation = 'Bhawanipatna Chowk';
  String _searchQuery = '';
  String _currentLanguage = 'en';

  // Cart State: productId_variant -> {product: ProductItem, variant: ProductVariant, quantity: int}
  final Map<String, Map<String, dynamic>> _cart = {};
  StoreItem? _selectedStore;
  List<ProductItem> _storeProducts = [];
  bool _loadingProducts = false;
  bool _prescriptionUploaded = false;

  // Active Order for Live Tracking simulation
  Map<String, dynamic>? _activeOrder;

  final List<String> _locations = [
    'Bhawanipatna Chowk',
    'Junagarh Main Road',
    'Kesinga Station Square',
    'Dharamgarh Town',
  ];

  // Swiggy Orange & Zomato Red Brand Palette
  static const Color swiggyOrange = Color(0xFFFC8019);
  static const Color blinkitYellow = Color(0xFFF7C627);
  static const Color emeraldGreen = Color(0xFF10B981);

  @override
  Widget build(BuildContext context) {
    final apiService = Provider.of<ApiService>(context);

    int totalCartItems = _cart.values.fold(0, (sum, item) => sum + (item['quantity'] as int));
    double cartTotal = _cart.values.fold(0.0, (sum, item) {
      final ProductVariant v = item['variant'];
      final price = v.discountPrice > 0 ? v.discountPrice : v.price;
      return sum + (price * (item['quantity'] as int));
    });

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: swiggyOrange,
        foregroundColor: Colors.white,
        elevation: 2,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.near_me, size: 16, color: blinkitYellow),
                const SizedBox(width: 4),
                DropdownButton<String>(
                  value: _selectedLocation,
                  dropdownColor: const Color(0xFFD96B07),
                  underline: const SizedBox(),
                  icon: const Icon(Icons.keyboard_arrow_down, color: Colors.white),
                  style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14),
                  items: _locations.map((loc) {
                    return DropdownMenuItem(value: loc, child: Text(loc));
                  }).toList(),
                  onChanged: (val) {
                    if (val != null) setState(() => _selectedLocation = val);
                  },
                ),
              ],
            ),
            Text(
              _currentLanguage == 'or'
                  ? 'କଳାହାଣ୍ଡି ସ୍ୱିଗି-ଷ୍ଟାଇଲ୍ ଦ୍ରୁତ ଡେଲିଭରୀ'
                  : 'Swiggy & Blinkit Delivery in Kalahandi',
              style: const TextStyle(fontSize: 11, color: Colors.white70, fontWeight: FontWeight.w500),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: Icon(_currentLanguage == 'en' ? Icons.translate : Icons.language),
            tooltip: 'Language',
            onPressed: () {
              setState(() {
                _currentLanguage = _currentLanguage == 'en' ? 'or' : 'en';
              });
            },
          ),
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'Logout',
            onPressed: () async {
              await apiService.logout();
              if (context.mounted) {
                Navigator.pushReplacement(
                  context,
                  MaterialPageRoute(builder: (_) => const AuthScreen()),
                );
              }
            },
          ),
        ],
      ),
      body: CustomScrollView(
        slivers: [
          // Swiggy Orange Header with Search & Category Bar
          SliverToBoxAdapter(
            child: Container(
              decoration: const BoxDecoration(
                color: swiggyOrange,
                borderRadius: BorderRadius.vertical(bottom: Radius.circular(24)),
              ),
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 20),
              child: Column(
                children: [
                  // Search Bar
                  Container(
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(16),
                      boxShadow: const [BoxShadow(color: Colors.black12, blurRadius: 10, offset: Offset(0, 4))],
                    ),
                    child: TextField(
                      onChanged: (val) => setState(() => _searchQuery = val),
                      decoration: InputDecoration(
                        hintText: _currentLanguage == 'or'
                            ? 'ସାମଗ୍ରୀ, ବିରିୟାନି କିମ୍ବା ଔଷଧ ଖୋଜନ୍ତୁ...'
                            : 'Search "Biryani", "Basmati Rice" or "Medicines"...',
                        hintStyle: TextStyle(color: Colors.grey.shade400, fontSize: 13),
                        prefixIcon: const Icon(Icons.search, color: swiggyOrange),
                        border: InputBorder.none,
                        contentPadding: const EdgeInsets.symmetric(vertical: 14),
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Category Filter Chips
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        _buildSwiggyCategoryChip('all', 'All Outlets', Icons.storefront),
                        _buildSwiggyCategoryChip('grocery', '10-Min Instamart', Icons.shopping_basket),
                        _buildSwiggyCategoryChip('restaurant', 'Swiggy Food', Icons.restaurant),
                        _buildSwiggyCategoryChip('pharmacy', 'Med Express', Icons.local_pharmacy),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Swiggy Gourmet / Offer Banner Carousel
          SliverToBoxAdapter(
            child: Container(
              margin: const EdgeInsets.all(16),
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [swiggyOrange, Color(0xFFE26B07)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(20),
                boxShadow: const [BoxShadow(color: Color(0x33FC8019), blurRadius: 16, offset: Offset(0, 8))],
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: blinkitYellow,
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: const Text(
                            'SWIGGY ONE SPECIAL',
                            style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: Colors.black),
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          _currentLanguage == 'or'
                              ? 'କଳାହାଣ୍ଡି ସ୍ପେଶାଲ ଚାଉଳ ଓ ଖାଦ୍ୟ ୫୦% ଛାଡ଼'
                              : '50% OFF on Kalahandi Biryani & Daily Groceries',
                          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 16),
                        ),
                        const SizedBox(height: 4),
                        const Text(
                          'Code: SWIGGYKALAHANDI • Free Delivery',
                          style: TextStyle(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.w600),
                        ),
                      ],
                    ),
                  ),
                  const Icon(Icons.stars, size: 54, color: blinkitYellow),
                ],
              ),
            ),
          ),

          // Active Order Live Tracking Banner (If any)
          if (_activeOrder != null)
            SliverToBoxAdapter(
              child: Container(
                margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: Colors.green.shade50,
                  border: Border.all(color: Colors.green.shade400),
                  borderRadius: BorderRadius.circular(16),
                  boxShadow: const [BoxShadow(color: Colors.black12, blurRadius: 6)],
                ),
                child: Row(
                  children: [
                    const Icon(Icons.delivery_dining, color: emeraldGreen, size: 36),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Order #${_activeOrder!['id'].toString().substring(0, 8)} is Being Prepared!',
                            style: const TextStyle(fontWeight: FontWeight.bold, color: emeraldGreen, fontSize: 14),
                          ),
                          const Text(
                            'Rider assigned • Arriving in 15 mins',
                            style: TextStyle(fontSize: 12, color: Colors.black87),
                          ),
                        ],
                      ),
                    ),
                    ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: emeraldGreen,
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                      ),
                      onPressed: () => _showTrackingDialog(context),
                      child: const Text('Live Track', style: TextStyle(fontWeight: FontWeight.bold)),
                    ),
                  ],
                ),
              ),
            ),

          // Prescription Banner for Pharmacy
          if (_selectedCategory == 'pharmacy' || _selectedCategory == 'all')
            SliverToBoxAdapter(
              child: Container(
                margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: Colors.blue.shade50,
                  border: Border.all(color: Colors.blue.shade300),
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Row(
                  children: [
                    Icon(Icons.local_pharmacy, color: Colors.blue.shade700, size: 36),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Doctor Prescription Order',
                            style: TextStyle(fontWeight: FontWeight.bold, color: Colors.blue),
                          ),
                          Text(
                            _prescriptionUploaded ? 'Prescription Attached ✓' : 'Upload Rx note to get genuine medicines',
                            style: const TextStyle(fontSize: 12, color: Colors.black54),
                          ),
                        ],
                      ),
                    ),
                    OutlinedButton(
                      style: OutlinedButton.styleFrom(
                        foregroundColor: Colors.blue.shade700,
                        side: BorderSide(color: Colors.blue.shade400),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                      ),
                      onPressed: () {
                        setState(() {
                          _prescriptionUploaded = !_prescriptionUploaded;
                        });
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(
                            content: Text(_prescriptionUploaded ? 'Prescription attached successfully!' : 'Prescription removed'),
                          ),
                        );
                      },
                      child: Text(_prescriptionUploaded ? 'Attached ✓' : 'Upload Rx'),
                    ),
                  ],
                ),
              ),
            ),

          // Section Title
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    _selectedCategory == 'all' ? 'Top Rated Outlets in Kalahandi' : '${_selectedCategory.toUpperCase()} Outlets',
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
                  ),
                  const Text('FASTEST DELIVERY', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: swiggyOrange)),
                ],
              ),
            ),
          ),

          // Stores List
          FutureBuilder<List<StoreItem>>(
            future: apiService.getStores(_selectedCategory),
            builder: (context, snapshot) {
              if (snapshot.connectionState == ConnectionState.waiting) {
                return const SliverToBoxAdapter(
                  child: Center(child: Padding(padding: EdgeInsets.all(40), child: CircularProgressIndicator(color: swiggyOrange))),
                );
              }

              final stores = (snapshot.data ?? []).where((s) {
                if (_searchQuery.isEmpty) return true;
                return s.name.toLowerCase().contains(_searchQuery.toLowerCase());
              }).toList();

              if (stores.isEmpty) {
                return const SliverToBoxAdapter(
                  child: Center(
                    child: Padding(
                      padding: EdgeInsets.all(32.0),
                      child: Text('No outlets matching search in Bhavanipatna / Kalahandi.'),
                    ),
                  ),
                );
              }

              return SliverList(
                delegate: SliverChildBuilderDelegate(
                  (context, index) {
                    final store = stores[index];
                    return _buildSwiggyStoreCard(context, store);
                  },
                  childCount: stores.length,
                ),
              );
            },
          ),
          const SliverToBoxAdapter(child: SizedBox(height: 100)),
        ],
      ),

      // Floating Swiggy Orange Cart Bottom Bar
      bottomSheet: totalCartItems > 0
          ? Container(
              padding: const EdgeInsets.all(16),
              decoration: const BoxDecoration(
                color: Colors.black87,
                borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
                boxShadow: [BoxShadow(color: Colors.black38, blurRadius: 16, offset: Offset(0, -4))],
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '$totalCartItems ITEM${totalCartItems > 1 ? 'S' : ''} ADDED',
                        style: const TextStyle(color: Colors.white54, fontSize: 11, fontWeight: FontWeight.w800),
                      ),
                      Text(
                        '₹${cartTotal.toStringAsFixed(0)}',
                        style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.w800),
                      ),
                    ],
                  ),
                  ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: swiggyOrange,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                      elevation: 4,
                    ),
                    onPressed: () => _showCheckoutBottomSheet(context),
                    icon: const Icon(Icons.shopping_bag_outlined),
                    label: const Text('View Cart & Pay', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
                  ),
                ],
              ),
            )
          : null,
    );
  }

  Widget _buildSwiggyCategoryChip(String id, String label, IconData icon) {
    final isSelected = _selectedCategory == id;
    return Padding(
      padding: const EdgeInsets.only(right: 8.0),
      child: ChoiceChip(
        avatar: Icon(icon, size: 16, color: isSelected ? swiggyOrange : Colors.white70),
        label: Text(label),
        selected: isSelected,
        selectedColor: Colors.white,
        backgroundColor: Colors.white24,
        labelStyle: TextStyle(
          color: isSelected ? Colors.black : Colors.white,
          fontWeight: isSelected ? FontWeight.w800 : FontWeight.bold,
          fontSize: 12,
        ),
        onSelected: (selected) {
          if (selected) {
            setState(() => _selectedCategory = id);
          }
        },
      ),
    );
  }

  Widget _buildSwiggyStoreCard(BuildContext context, StoreItem store) {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: const [BoxShadow(color: Colors.black12, blurRadius: 10, offset: Offset(0, 3))],
      ),
      child: InkWell(
        onTap: () => _openStoreProductsModal(context, store),
        borderRadius: BorderRadius.circular(20),
        child: Padding(
          padding: const EdgeInsets.all(14.0),
          child: Row(
            children: [
              Container(
                width: 76,
                height: 76,
                decoration: BoxDecoration(
                  color: store.type == 'grocery'
                      ? Colors.amber.shade50
                      : (store.type == 'restaurant' ? Colors.orange.shade50 : Colors.blue.shade50),
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Icon(
                  store.type == 'grocery'
                      ? Icons.local_grocery_store
                      : (store.type == 'restaurant' ? Icons.restaurant : Icons.medical_services),
                  color: store.type == 'grocery'
                      ? Colors.amber.shade800
                      : (store.type == 'restaurant' ? swiggyOrange : Colors.blue.shade700),
                  size: 40,
                ),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      store.name,
                      style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      store.address,
                      style: const TextStyle(color: Colors.grey, fontSize: 12),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                          decoration: BoxDecoration(
                            color: Colors.green.shade700,
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Row(
                            children: [
                              Text(
                                '${store.rating}',
                                style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold),
                              ),
                              const Icon(Icons.star, size: 10, color: Colors.white),
                            ],
                          ),
                        ),
                        const SizedBox(width: 10),
                        Icon(Icons.timer_outlined, size: 14, color: Colors.grey.shade700),
                        const SizedBox(width: 3),
                        Text(
                          store.deliveryTime,
                          style: const TextStyle(fontSize: 12, color: Colors.black87, fontWeight: FontWeight.bold),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const Icon(Icons.chevron_right, size: 24, color: Colors.grey),
            ],
          ),
        ),
      ),
    );
  }

  void _openStoreProductsModal(BuildContext context, StoreItem store) async {
    setState(() {
      _selectedStore = store;
      _loadingProducts = true;
    });

    final apiService = Provider.of<ApiService>(context, listen: false);
    final prods = await apiService.getProducts(store.id);

    setState(() {
      _storeProducts = prods;
      _loadingProducts = false;
    });

    if (!context.mounted) return;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setModalState) {
          return Container(
            height: MediaQuery.of(context).size.height * 0.88,
            decoration: const BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
            ),
            child: Column(
              children: [
                // Modal Header
                Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: Colors.grey.shade100,
                    borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              store.name,
                              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
                            ),
                            Text(
                              store.address,
                              style: const TextStyle(fontSize: 12, color: Colors.grey),
                            ),
                          ],
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close),
                        onPressed: () => Navigator.pop(ctx),
                      )
                    ],
                  ),
                ),

                // Product items list
                Expanded(
                  child: _loadingProducts
                      ? const Center(child: CircularProgressIndicator(color: swiggyOrange))
                      : ListView.separated(
                          padding: const EdgeInsets.all(16),
                          itemCount: _storeProducts.length,
                          separatorBuilder: (_, __) => const Divider(height: 24),
                          itemBuilder: (context, idx) {
                            final p = _storeProducts[idx];
                            final variant = p.variants.isNotEmpty
                                ? p.variants.first
                                : ProductVariant(name: 'Default', price: 100, discountPrice: 90, stock: 10);
                            final itemKey = '${p.id}_${variant.name}';
                            final qty = _cart[itemKey]?['quantity'] ?? 0;

                            return Row(
                              children: [
                                Container(
                                  width: 70,
                                  height: 70,
                                  decoration: BoxDecoration(
                                    color: Colors.orange.shade50,
                                    borderRadius: BorderRadius.circular(14),
                                  ),
                                  child: const Icon(Icons.fastfood, color: swiggyOrange, size: 36),
                                ),
                                const SizedBox(width: 14),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Row(
                                        children: [
                                          Text(
                                            p.name,
                                            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
                                          ),
                                          const SizedBox(width: 4),
                                          if (p.foodType == 'veg')
                                            const Text('🟢', style: TextStyle(fontSize: 10))
                                          else if (p.foodType == 'non-veg')
                                            const Text('🔴', style: TextStyle(fontSize: 10)),
                                        ],
                                      ),
                                      Text(
                                        p.description,
                                        maxLines: 2,
                                        style: const TextStyle(fontSize: 12, color: Colors.grey),
                                      ),
                                      const SizedBox(height: 6),
                                      Row(
                                        children: [
                                          Text(
                                            '₹${variant.discountPrice > 0 ? variant.discountPrice.toStringAsFixed(0) : variant.price.toStringAsFixed(0)}',
                                            style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15, color: swiggyOrange),
                                          ),
                                          if (variant.discountPrice > 0) ...[
                                            const SizedBox(width: 6),
                                            Text(
                                              '₹${variant.price.toStringAsFixed(0)}',
                                              style: const TextStyle(
                                                decoration: TextDecoration.lineThrough,
                                                color: Colors.grey,
                                                fontSize: 12,
                                              ),
                                            ),
                                          ]
                                        ],
                                      )
                                    ],
                                  ),
                                ),

                                // Swiggy style ADD / Quantity button
                                qty == 0
                                    ? OutlinedButton(
                                        style: OutlinedButton.styleFrom(
                                          foregroundColor: Colors.green.shade700,
                                          side: BorderSide(color: Colors.green.shade700, width: 1.5),
                                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
                                        ),
                                        onPressed: () {
                                          setState(() {
                                            _cart[itemKey] = {
                                              'product': p,
                                              'variant': variant,
                                              'quantity': 1,
                                            };
                                          });
                                          setModalState(() {});
                                        },
                                        child: const Text('ADD', style: TextStyle(fontWeight: FontWeight.w800)),
                                      )
                                    : Container(
                                        decoration: BoxDecoration(
                                          color: Colors.green.shade700,
                                          borderRadius: BorderRadius.circular(10),
                                        ),
                                        child: Row(
                                          children: [
                                            IconButton(
                                              icon: const Icon(Icons.remove, color: Colors.white, size: 16),
                                              onPressed: () {
                                                setState(() {
                                                  if (qty > 1) {
                                                    _cart[itemKey]!['quantity'] = qty - 1;
                                                  } else {
                                                    _cart.remove(itemKey);
                                                  }
                                                });
                                                setModalState(() {});
                                              },
                                            ),
                                            Text(
                                              '$qty',
                                              style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
                                            ),
                                            IconButton(
                                              icon: const Icon(Icons.add, color: Colors.white, size: 16),
                                              onPressed: () {
                                                setState(() {
                                                  _cart[itemKey]!['quantity'] = qty + 1;
                                                });
                                                setModalState(() {});
                                              },
                                            ),
                                          ],
                                        ),
                                      ),
                              ],
                            );
                          },
                        ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  void _showCheckoutBottomSheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) {
        final apiService = Provider.of<ApiService>(context, listen: false);

        double itemsTotal = _cart.values.fold(0.0, (sum, item) {
          final ProductVariant v = item['variant'];
          final price = v.discountPrice > 0 ? v.discountPrice : v.price;
          return sum + (price * (item['quantity'] as int));
        });
        double deliveryFee = itemsTotal >= 500 ? 0.0 : 30.0;
        double platformFee = 2.0;
        double grandTotal = itemsTotal + deliveryFee + platformFee;

        return Padding(
          padding: EdgeInsets.only(
            top: 20,
            left: 20,
            right: 20,
            bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Swiggy Order Summary', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                  IconButton(icon: const Icon(Icons.close), onPressed: () => Navigator.pop(ctx)),
                ],
              ),
              const Divider(),
              ..._cart.values.map((item) {
                final ProductItem p = item['product'];
                final ProductVariant v = item['variant'];
                final int q = item['quantity'];
                final price = v.discountPrice > 0 ? v.discountPrice : v.price;
                return Padding(
                  padding: const EdgeInsets.symmetric(vertical: 4.0),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('${p.name} (${v.name}) x $q', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w500)),
                      Text('₹${(price * q).toStringAsFixed(0)}', style: const TextStyle(fontWeight: FontWeight.bold)),
                    ],
                  ),
                );
              }),
              const Divider(height: 24),

              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Item Total', style: TextStyle(color: Colors.grey)),
                  Text('₹${itemsTotal.toStringAsFixed(0)}'),
                ],
              ),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Delivery Fee', style: TextStyle(color: Colors.grey)),
                  Text(deliveryFee == 0 ? 'FREE' : '₹${deliveryFee.toStringAsFixed(0)}', style: TextStyle(color: deliveryFee == 0 ? Colors.green : Colors.black, fontWeight: FontWeight.bold)),
                ],
              ),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Platform Fee', style: TextStyle(color: Colors.grey)),
                  Text('₹${platformFee.toStringAsFixed(0)}'),
                ],
              ),
              const Divider(height: 24),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Grand Total', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                  Text('₹${grandTotal.toStringAsFixed(0)}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: swiggyOrange)),
                ],
              ),
              const SizedBox(height: 20),

              ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: swiggyOrange,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  elevation: 4,
                ),
                onPressed: () async {
                  Navigator.pop(ctx);
                  final storeId = _selectedStore?.id ?? 's1';
                  final itemsList = _cart.values.map((item) {
                    final ProductItem p = item['product'];
                    final ProductVariant v = item['variant'];
                    return {
                      'productId': p.id,
                      'variantName': v.name,
                      'quantity': item['quantity'],
                    };
                  }).toList();

                  final success = await apiService.createOrder(storeId, itemsList, _selectedLocation);
                  if (success) {
                    setState(() {
                      _cart.clear();
                      _activeOrder = {
                        'id': 'ORD${DateTime.now().millisecondsSinceEpoch}',
                        'status': 'preparing',
                      };
                    });
                    if (context.mounted) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('Swiggy Order Placed! Rider partner assigned.'),
                          backgroundColor: Colors.green,
                        ),
                      );
                    }
                  }
                },
                child: const Text('Confirm & Place Order', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
              ),
            ],
          ),
        );
      },
    );
  }

  void _showTrackingDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Row(
          children: [
            Icon(Icons.delivery_dining, color: Colors.green),
            SizedBox(width: 8),
            Text('Swiggy Live Tracking'),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Delivery Partner: Ramesh Kumar (Swiggy Fleet)', style: TextStyle(fontWeight: FontWeight.bold)),
            const Text('Vehicle: OD-08-A-1234 • Phone: +91 9876543210', style: TextStyle(fontSize: 12, color: Colors.grey)),
            const SizedBox(height: 16),
            Container(
              height: 150,
              decoration: BoxDecoration(
                color: Colors.grey.shade200,
                borderRadius: BorderRadius.circular(16),
              ),
              child: const Center(
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.map, size: 44, color: swiggyOrange),
                    SizedBox(height: 8),
                    Text('Live Location: Bhavanipatna Market -> Your Doorstep', textAlign: TextAlign.center, style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                  ],
                ),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Close'),
          ),
        ],
      ),
    );
  }
}
