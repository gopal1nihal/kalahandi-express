class StoreItem {
  final String id;
  final String name;
  final String type;
  final String image;
  final String address;
  final double rating;
  final String deliveryTime;

  StoreItem({
    required this.id,
    required this.name,
    required this.type,
    required this.image,
    required this.address,
    required this.rating,
    required this.deliveryTime,
  });

  factory StoreItem.fromJson(Map<String, dynamic> json) {
    return StoreItem(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      type: json['type'] ?? 'grocery',
      image: json['image'] ?? '',
      address: json['address'] ?? '',
      rating: (json['rating'] ?? 4.5).toDouble(),
      deliveryTime: json['deliveryTimeEstimation'] ?? '30 mins',
    );
  }
}

class ProductVariant {
  final String name;
  final double costPrice;
  final double marginPercentage;
  final double price;
  final double discountPrice;
  final int stock;

  ProductVariant({
    required this.name,
    this.costPrice = 0.0,
    this.marginPercentage = 10.0,
    required this.price,
    required this.discountPrice,
    required this.stock,
  });

  factory ProductVariant.fromJson(Map<String, dynamic> json) {
    return ProductVariant(
      name: json['name'] ?? '',
      costPrice: (json['costPrice'] ?? 0.0).toDouble(),
      marginPercentage: (json['marginPercentage'] ?? 10.0).toDouble(),
      price: (json['price'] ?? 0.0).toDouble(),
      discountPrice: (json['discountPrice'] ?? 0.0).toDouble(),
      stock: json['stock'] ?? 0,
    );
  }
}

class ProductItem {
  final String id;
  final String name;
  final String description;
  final String image;
  final List<String> images;
  final String category;
  final String foodType;
  final bool isPrescriptionRequired;
  final List<ProductVariant> variants;

  ProductItem({
    required this.id,
    required this.name,
    required this.description,
    required this.image,
    required this.images,
    required this.category,
    required this.foodType,
    required this.isPrescriptionRequired,
    required this.variants,
  });

  factory ProductItem.fromJson(Map<String, dynamic> json) {
    var varList = json['variants'] as List? ?? [];
    List<ProductVariant> parsedVariants =
        varList.map((v) => ProductVariant.fromJson(v)).toList();

    var imgListRaw = json['images'] as List? ?? [];
    List<String> parsedImages = imgListRaw.map((e) => e.toString()).toList();
    if (parsedImages.isEmpty && json['image'] != null && json['image'].toString().isNotEmpty) {
      parsedImages.add(json['image'].toString());
    }

    return ProductItem(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      image: json['image'] ?? (parsedImages.isNotEmpty ? parsedImages.first : ''),
      images: parsedImages,
      category: json['category'] ?? '',
      foodType: json['foodType'] ?? 'none',
      isPrescriptionRequired: json['isPrescriptionRequired'] ?? false,
      variants: parsedVariants,
    );
  }
}
