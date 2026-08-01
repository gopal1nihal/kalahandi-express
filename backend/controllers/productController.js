// Helper to calculate variant selling price based on merchant cost price & margin
const processVariants = (variants) => {
  if (!Array.isArray(variants)) return [];
  return variants.map(v => {
    const costPrice = Number(v.costPrice) || Number(v.price) || 0;
    const marginPercentage = Number(v.marginPercentage) !== undefined ? Number(v.marginPercentage) : 10;
    // Calculate final selling price (cost price + margin %)
    const calculatedPrice = costPrice > 0 ? Math.round(costPrice * (1 + marginPercentage / 100)) : Number(v.price) || 0;
    
    return {
      name: v.name,
      costPrice,
      marginPercentage,
      price: calculatedPrice,
      discountPrice: Number(v.discountPrice) || 0,
      stock: Number(v.stock) !== undefined ? Number(v.stock) : 99
    };
  });
};

// @desc    Add a product to a store
// @route   POST /api/products
// @access  Private (Merchant/Admin)
export const addProduct = async (req, res) => {
  try {
    const { storeId, name, description, image, images, category, variants, isPrescriptionRequired, foodType } = req.body;

    const store = await Store.findById(storeId);
    if (!store) {
      return res.status(404).json({ status: 'error', message: 'Store not found' });
    }

    // Check ownership
    if (store.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Not authorized to manage products for this store' });
    }

    const imageList = Array.isArray(images) && images.length > 0 ? images : (image ? [image] : []);
    const mainImage = image || (imageList.length > 0 ? imageList[0] : '');

    const processedVariants = processVariants(variants);

    const product = await Product.create({
      store: storeId,
      name,
      description: description || '',
      image: mainImage,
      images: imageList,
      category,
      variants: processedVariants,
      isPrescriptionRequired: isPrescriptionRequired || false,
      foodType: foodType || 'none'
    });

    res.status(201).json({ status: 'success', data: product });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Get products by store catalog
// @route   GET /api/products/store/:storeId
// @access  Public
export const getProductsByStore = async (req, res) => {
  try {
    const { category } = req.query;
    let query = { store: req.params.storeId, isActive: true };

    if (category) {
      query.category = category;
    }

    const products = await Product.find(query);
    res.json({ status: 'success', count: products.length, data: products });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Update product details
// @route   PUT /api/products/:id
// @access  Private (Merchant/Admin)
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    const store = await Store.findById(product.store);
    // Check ownership
    if (store.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Not authorized to modify this product' });
    }

    const updateData = { ...req.body };
    if (updateData.variants) {
      updateData.variants = processVariants(updateData.variants);
    }
    if (Array.isArray(updateData.images) && updateData.images.length > 0) {
      if (!updateData.image) {
        updateData.image = updateData.images[0];
      }
    }

    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json({ status: 'success', data: updatedProduct });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc    Delete (deactivate) product
// @route   DELETE /api/products/:id
// @access  Private (Merchant/Admin)
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    const store = await Store.findById(product.store);
    if (store.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Not authorized to delete this product' });
    }

    product.isActive = false;
    await product.save();

    res.json({ status: 'success', message: 'Product deactivated successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
