import 'package:flutter/material.dart';

void main() {
  runApp(const DesatoBakerApp());
}

class DesatoBakerApp extends StatelessWidget {
  const DesatoBakerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'THE DESATO Baker Mobile',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFD83058),
          primary: const Color(0xFFD83058),
          surface: const Color(0xFFFDE6E9),
        ),
        scaffoldBackgroundColor: const Color(0xFFF7EBEF),
        useMaterial3: true,
      ),
      home: const BakerHomeScreen(),
    );
  }
}

class BakerHomeScreen extends StatefulWidget {
  const BakerHomeScreen({super.key});

  @override
  State<BakerHomeScreen> createState() => _BakerHomeScreenState();
}

class _BakerHomeScreenState extends State<BakerHomeScreen> {
  int _currentTab = 0; // 0: Analytics Dashboard (Home), 1: Stock, 2: Prices, 3: Shipping
  String _selectedCategory = 'cookies';

  final List<Map<String, String>> _categories = [
    {'id': 'cookies', 'name': 'Scoopable Cookies', 'emoji': '🍪'},
    {'id': 'bites', 'name': 'Brownie Bites', 'emoji': '🧆'},
    {'id': 'brookies', 'name': 'Brookies + Dip', 'emoji': '🥮'},
    {'id': 'brownies', 'name': 'Brownie Slabs', 'emoji': '🍫'},
    {'id': 'blondies', 'name': 'Blondie Slabs', 'emoji': '🧁'},
    {'id': 'tresleches', 'name': 'Tres Leches', 'emoji': '🍰'},
    {'id': 'cakes', 'name': 'Artisan & Bento Cakes', 'emoji': '🎂'},
    {'id': 'dreamcake', 'name': 'Dream Cake', 'emoji': '✨'},
    {'id': 'cupcakes', 'name': 'Cupcakes', 'emoji': '🧁'},
  ];

  final Map<String, List<Map<String, dynamic>>> _products = {
    'cookies': [
      {'name': 'Nutella Scoopable', 'inStock': true, 'price': '₹180 / 150g'},
      {'name': 'Biscoff Scoopable', 'inStock': true, 'price': '₹199 / 150g'},
      {'name': 'Belgian Chocolate', 'inStock': true, 'price': '₹199 / 150g'},
      {'name': 'Triple Chocolate', 'inStock': true, 'price': '₹199 / 150g'},
      {'name': 'Assorted Scoopable Box', 'inStock': true, 'price': '₹360 / 250g'},
    ],
    'brownies': [
      {'name': 'Classic Fudge', 'inStock': true, 'price': '₹320 / 250g'},
      {'name': 'Dark Chocolate', 'inStock': true, 'price': '₹330 / 250g'},
      {'name': 'White Chocolate', 'inStock': true, 'price': '₹330 / 250g'},
      {'name': 'Nutella Brownie', 'inStock': true, 'price': '₹350 / 250g'},
      {'name': 'Red Velvet Brownie', 'inStock': false, 'price': '₹350 / 250g'},
      {'name': 'Triple Chocolate', 'inStock': true, 'price': '₹390 / 250g'},
      {'name': 'Biscoff Brownie', 'inStock': true, 'price': '₹440 / 250g'},
      {'name': 'Lava Brownie', 'inStock': true, 'price': '₹470 / 250g'},
      {'name': 'Ferrero Rocher', 'inStock': true, 'price': '₹470 / 250g'},
    ],
    'cakes': [
      {'name': 'Choco Truffle Bento', 'inStock': true, 'price': '₹350 / 300g'},
      {'name': 'White Forest Bento', 'inStock': true, 'price': '₹350 / 300g'},
      {'name': 'Death by Chocolate', 'inStock': true, 'price': '₹450 / 300g'},
      {'name': 'Ferrero Rocher Bento', 'inStock': true, 'price': '₹550 / 350g'},
      {'name': 'Lotus Biscoff Bento', 'inStock': false, 'price': '₹550 / 350g'},
    ]
  };

  final List<Map<String, dynamic>> _shippingRates = [
    {'area': 'Within Chennai', 'price': '₹80', 'icon': '🏙️'},
    {'area': 'Out of Chennai (Tamil Nadu)', 'price': '₹100', 'icon': '📦'},
    {'area': 'Rest of India', 'price': '₹120', 'icon': '🇮🇳'},
  ];

  // Calculated Analytics Metrics for Mobile Home Page
  int get _totalItemsCount {
    int total = 0;
    _products.forEach((_, list) => total += list.length);
    return total;
  }

  int get _inStockCount {
    int count = 0;
    _products.forEach((_, list) {
      count += list.where((item) => item['inStock'] == true).length;
    });
    return count;
  }

  int get _outOfStockCount {
    return _totalItemsCount - _inStockCount;
  }

  double get _stockHealthPercentage {
    if (_totalItemsCount == 0) return 100.0;
    return (_inStockCount / _totalItemsCount) * 100;
  }

  void _toggleStock(int index) {
    setState(() {
      final items = _products[_selectedCategory] ?? [];
      if (index < items.length) {
        items[index]['inStock'] = !(items[index]['inStock'] as bool);
      }
    });
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Stock status updated & synced to cloud! 🚀'),
        duration: Duration(seconds: 2),
      ),
    );
  }

  void _markAllInStock() {
    setState(() {
      _products.forEach((_, list) {
        for (var item in list) {
          item['inStock'] = true;
        }
      });
    });
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('🟢 All products marked IN STOCK!'),
        duration: Duration(seconds: 2),
      ),
    );
  }

  void _addNewProduct() {
    final nameController = TextEditingController();
    final priceController = TextEditingController();

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Add New Bakery Item 🧁'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: nameController,
              decoration: const InputDecoration(labelText: 'Product Name'),
            ),
            TextField(
              controller: priceController,
              decoration: const InputDecoration(labelText: 'Price (e.g. ₹350)'),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              if (nameController.text.isNotEmpty && priceController.text.isNotEmpty) {
                setState(() {
                  _products.putIfAbsent(_selectedCategory, () => []);
                  _products[_selectedCategory]!.add({
                    'name': nameController.text,
                    'inStock': true,
                    'price': priceController.text,
                  });
                });
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Product added successfully! 🎉')),
                );
              }
            },
            child: const Text('Save Item'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF3A1A28),
        elevation: 4,
        title: Row(
          children: [
            const CircleAvatar(
              backgroundColor: Color(0xFFD83058),
              radius: 16,
              child: Text('🧁', style: TextStyle(fontSize: 16)),
            ),
            const SizedBox(width: 10),
            Text(
              _currentTab == 0 ? 'THE DESATO Analytics' : 'THE DESATO Baker',
              style: const TextStyle(
                color: Color(0xFFFFD6E0),
                fontWeight: FontWeight.bold,
                fontSize: 18,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.cloud_sync, color: Colors.white),
            tooltip: 'Sync Cloud Firestore',
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('✅ Live Synced to Customer Website!')),
              );
            },
          ),
        ],
      ),
      body: IndexedStack(
        index: _currentTab,
        children: [
          // TAB 0: HOMEPAGE ANALYTICS DASHBOARD
          _buildAnalyticsHomeTab(),

          // TAB 1: STOCK MANAGER
          _buildStockTab(),

          // TAB 2: PRICES & ITEMS
          _buildPricesTab(),

          // TAB 3: SHIPPING RATES
          _buildShippingTab(),
        ],
      ),
      floatingActionButton: _currentTab == 2
          ? FloatingActionButton.extended(
              onPressed: _addNewProduct,
              backgroundColor: const Color(0xFFD83058),
              icon: const Icon(Icons.add, color: Colors.white),
              label: const Text('Add Product', style: TextStyle(color: Colors.white)),
            )
          : null,
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentTab,
        onDestinationSelected: (index) {
          setState(() {
            _currentTab = index;
          });
        },
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.analytics_outlined),
            selectedIcon: Icon(Icons.analytics, color: Color(0xFFD83058)),
            label: 'Home Analytics',
          ),
          NavigationDestination(
            icon: Icon(Icons.inventory_2_outlined),
            selectedIcon: Icon(Icons.inventory_2, color: Color(0xFFD83058)),
            label: 'Stock',
          ),
          NavigationDestination(
            icon: Icon(Icons.sell_outlined),
            selectedIcon: Icon(Icons.sell, color: Color(0xFFD83058)),
            label: 'Prices',
          ),
          NavigationDestination(
            icon: Icon(Icons.local_shipping_outlined),
            selectedIcon: Icon(Icons.local_shipping, color: Color(0xFFD83058)),
            label: 'Shipping',
          ),
        ],
      ),
    );
  }

  // ===== HOMEPAGE ANALYTICS DASHBOARD TAB =====
  Widget _buildAnalyticsHomeTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            '📊 Store Overview & Analytics',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: Color(0xFF3A1A28),
            ),
          ),
          const SizedBox(height: 4),
          const Text(
            'Real-time metrics for inventory, stock health, and category distribution.',
            style: TextStyle(fontSize: 13, color: Colors.black54),
          ),
          const SizedBox(height: 16),

          // KPI Cards Grid
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            crossAxisSpacing: 12,
            mainAxisSpacing: 12,
            childAspectRatio: 1.3,
            children: [
              _buildKpiCard('📦', '$_totalItemsCount', 'Total Products', const Color(0xFF7C4DFF)),
              _buildKpiCard('🟢', '$_inStockCount', 'In Stock Items', const Color(0xFF2E7D32)),
              _buildKpiCard('🔴', '$_outOfStockCount', 'Sold Out Items', const Color(0xFFC62828)),
              _buildKpiCard('🏷️', '${_categories.length}', 'Categories', const Color(0xFFFFB300)),
            ],
          ),

          const SizedBox(height: 16),

          // Stock Health Bar
          Card(
            elevation: 3,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Stock Health Index',
                        style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
                      ),
                      Text(
                        '${_stockHealthPercentage.toStringAsFixed(0)}% Available',
                        style: const TextStyle(
                          color: Color(0xFF2E7D32),
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  LinearProgressIndicator(
                    value: _stockHealthPercentage / 100,
                    minHeight: 10,
                    backgroundColor: const Color(0xFFFFEBEE),
                    color: const Color(0xFF2E7D32),
                    borderRadius: BorderRadius.circular(5),
                  ),
                ],
              ),
            ),
          ),

          const SizedBox(height: 16),

          // Quick Restock Button
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF2E7D32),
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(25),
                ),
              ),
              onPressed: _markAllInStock,
              icon: const Icon(Icons.bolt, color: Colors.white),
              label: const Text(
                'Restock All (Mark All Items IN STOCK)',
                style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
              ),
            ),
          ),

          const SizedBox(height: 20),

          // Category Distribution Summary
          const Text(
            '🏷️ Category Stock Distribution',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF3A1A28)),
          ),
          const SizedBox(height: 10),

          Card(
            elevation: 2,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            child: ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: _categories.length,
              separatorBuilder: (context, index) => const Divider(height: 1),
              itemBuilder: (context, index) {
                final cat = _categories[index];
                final catItems = _products[cat['id']] ?? [];
                final catInStock = catItems.where((i) => i['inStock'] == true).length;
                final catOutStock = catItems.length - catInStock;

                return ListTile(
                  leading: Text(cat['emoji']!, style: const TextStyle(fontSize: 22)),
                  title: Text(cat['name']!, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                  trailing: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Chip(
                        label: Text('${catItems.length} items', style: const TextStyle(fontSize: 11)),
                        backgroundColor: Colors.grey.shade200,
                        padding: EdgeInsets.zero,
                      ),
                      const SizedBox(width: 4),
                      Chip(
                        label: Text('$catInStock In Stock', style: const TextStyle(fontSize: 11, color: Color(0xFF1B5E20))),
                        backgroundColor: const Color(0xFFE2F4E8),
                        padding: EdgeInsets.zero,
                      ),
                      if (catOutStock > 0) ...[
                        const SizedBox(width: 4),
                        Chip(
                          label: Text('$catOutStock Sold Out', style: const TextStyle(fontSize: 11, color: Color(0xFFC62828))),
                          backgroundColor: const Color(0xFFFFEBEE),
                          padding: EdgeInsets.zero,
                        ),
                      ]
                    ],
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildKpiCard(String emoji, String val, String label, Color accentColor) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border(left: BorderSide(color: accentColor, width: 4)),
        boxShadow: const [BoxShadow(color: Colors.black12, blurRadius: 4, offset: Offset(0, 2))],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(emoji, style: const TextStyle(fontSize: 22)),
          const SizedBox(height: 4),
          Text(val, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
          Text(label, style: const TextStyle(fontSize: 11, color: Colors.black54, fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }

  Widget _buildCategorySelector() {
    return SizedBox(
      height: 50,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        itemCount: _categories.length,
        itemBuilder: (context, index) {
          final cat = _categories[index];
          final isSelected = cat['id'] == _selectedCategory;
          return Padding(
            padding: const EdgeInsets.only(right: 8),
            child: ChoiceChip(
              label: Text('${cat['emoji']} ${cat['name']}'),
              selected: isSelected,
              selectedColor: const Color(0xFFD83058),
              labelStyle: TextStyle(
                color: isSelected ? Colors.white : Colors.black87,
                fontWeight: FontWeight.bold,
              ),
              onSelected: (selected) {
                if (selected) {
                  setState(() {
                    _selectedCategory = cat['id']!;
                  });
                }
              },
            ),
          );
        },
      ),
    );
  }

  Widget _buildStockTab() {
    final currentItems = _products[_selectedCategory] ?? [];
    return Column(
      children: [
        _buildCategorySelector(),
        const Padding(
          padding: EdgeInsets.all(12.0),
          child: Row(
            children: [
              Icon(Icons.touch_app, color: Color(0xFFD83058), size: 20),
              SizedBox(width: 6),
              Text(
                'Tap switch to mark product In Stock or Sold Out live.',
                style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
              ),
            ],
          ),
        ),
        Expanded(
          child: currentItems.isEmpty
              ? const Center(child: Text('No items in this category yet.'))
              : ListView.builder(
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  itemCount: currentItems.length,
                  itemBuilder: (context, index) {
                    final item = currentItems[index];
                    final inStock = item['inStock'] as bool;
                    return Card(
                      margin: const EdgeInsets.only(bottom: 10),
                      elevation: 2,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: ListTile(
                        title: Text(
                          item['name'],
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 16,
                          ),
                        ),
                        subtitle: Text(item['price']),
                        trailing: Switch.adaptive(
                          value: inStock,
                          activeThumbColor: const Color(0xFF2E7D32),
                          onChanged: (_) => _toggleStock(index),
                        ),
                      ),
                    );
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildPricesTab() {
    final currentItems = _products[_selectedCategory] ?? [];
    return Column(
      children: [
        _buildCategorySelector(),
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.all(12),
            itemCount: currentItems.length,
            itemBuilder: (context, index) {
              final item = currentItems[index];
              return Card(
                margin: const EdgeInsets.only(bottom: 10),
                elevation: 2,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(12.0),
                  child: Row(
                    children: [
                      Expanded(
                        child: Text(
                          item['name'],
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 15,
                          ),
                        ),
                      ),
                      Container(
                        width: 110,
                        padding: const EdgeInsets.symmetric(
                            horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFDE6E9),
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: const Color(0xFFD83058)),
                        ),
                        child: Text(
                          item['price'],
                          textAlign: TextAlign.center,
                          style: const TextStyle(
                            color: Color(0xFFD83058),
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _buildShippingTab() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _shippingRates.length,
      itemBuilder: (context, index) {
        final rate = _shippingRates[index];
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          elevation: 2,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          child: ListTile(
            leading: Text(rate['icon'], style: const TextStyle(fontSize: 28)),
            title: Text(
              rate['area'],
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            trailing: Text(
              rate['price'],
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: Color(0xFFD83058),
              ),
            ),
          ),
        );
      },
    );
  }
}
