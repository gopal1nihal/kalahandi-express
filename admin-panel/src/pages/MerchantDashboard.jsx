import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useApp } from '../App';
import { 
  Package, ShoppingBag, BarChart3, Plus, Trash2, 
  CheckCircle, ArrowRight, Eye, RefreshCw, Clock, Sparkles, Store, Utensils
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function MerchantDashboard() {
  const { token, user } = useApp();
  const [activeTab, setActiveTab] = useState('orders'); // orders, menu, analytics
  const [loading, setLoading] = useState(false);
  const [store, setStore] = useState(null);

  // Menu items list
  const [products, setProducts] = useState([
    { _id: 'p1', name: 'Premium Basmati Rice', category: 'Groceries', variants: [{ name: '1kg', price: 90, stock: 50 }], foodType: 'none', isPrescriptionRequired: false },
    { _id: 'p2', name: 'Fresh Paneer', category: 'Dairy & Vegetables', variants: [{ name: '200g', price: 80, stock: 35 }], foodType: 'veg', isPrescriptionRequired: false },
    { _id: 'p3', name: 'Chicken Biryani', category: 'Main Course', variants: [{ name: 'Full Plate', price: 220, stock: 20 }], foodType: 'non-veg', isPrescriptionRequired: false }
  ]);

  // Orders pipeline
  const [orders, setOrders] = useState([
    { _id: 'ORD-98101', customer: { name: 'Manish Patra', phone: '+91 9439123456' }, items: [{ name: 'Chicken Biryani', variantName: 'Full Plate', quantity: 2, price: 220 }], pricingBreakdown: { finalTotal: 472 }, orderStatus: 'placed', createdAt: new Date().toISOString() },
    { _id: 'ORD-98102', customer: { name: 'Sweta Tripathy', phone: '+91 7008123456' }, items: [{ name: 'Premium Basmati Rice', variantName: '1kg', quantity: 3, price: 90 }], pricingBreakdown: { finalTotal: 302 }, orderStatus: 'preparing', createdAt: new Date().toISOString() }
  ]);

  // Product Form states
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('Groceries');
  const [costPrice, setCostPrice] = useState('');
  const [marginPercent, setMarginPercent] = useState('10');
  const [prodVariantName, setProdVariantName] = useState('Standard');
  const [prodStock, setProdStock] = useState('50');
  const [foodType, setFoodType] = useState('none');
  const [prescriptionRequired, setPrescriptionRequired] = useState(false);
  const [imageUrls, setImageUrls] = useState('');
  const [formMsg, setFormMsg] = useState('');

  // Auto-calculated customer selling price
  const calculatedSellingPrice = costPrice 
    ? Math.round(parseFloat(costPrice) * (1 + (parseFloat(marginPercent) || 0) / 100))
    : 0;

  const fetchStoreData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/stores', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.status === 'success' && res.data.data.length > 0) {
        setStore(res.data.data[0]);
      } else {
        setStore({ _id: 'mock_store_id', name: 'Blinkit & Royal Biryani Kalahandi', type: 'restaurant', address: 'Bhavanipatna Chowk, Kalahandi' });
      }
    } catch (e) {
      setStore({ _id: 'mock_store_id', name: 'Blinkit & Royal Biryani Kalahandi', type: 'restaurant', address: 'Bhavanipatna Chowk, Kalahandi' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreData();
  }, []);

  const handleUpdateStatus = async (orderId, nextStatus) => {
    try {
      await axios.put(`/api/orders/${orderId}/status`, { status: nextStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (e) {
      console.warn('Backend connection unavailable. Simulating order progression.');
    }
    setOrders(orders.map(o => o._id === orderId ? { ...o, orderStatus: nextStatus } : o));
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setFormMsg('');

    const cp = parseFloat(costPrice) || 0;
    const margin = parseFloat(marginPercent) || 10;
    const finalPrice = Math.round(cp * (1 + margin / 100));

    const parsedImages = imageUrls
      ? imageUrls.split(',').map(s => s.trim()).filter(Boolean)
      : ['https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500'];

    const newProd = {
      _id: 'p_new_' + Math.random().toString(36).substring(2, 6),
      name: prodName,
      category: prodCategory,
      image: parsedImages[0] || '',
      images: parsedImages,
      variants: [{ name: prodVariantName, costPrice: cp, marginPercentage: margin, price: finalPrice, stock: parseInt(prodStock) }],
      foodType,
      isPrescriptionRequired: prescriptionRequired
    };

    try {
      await axios.post('/api/products', {
        storeId: store?._id,
        name: prodName,
        category: prodCategory,
        image: parsedImages[0] || '',
        images: parsedImages,
        variants: [{ name: prodVariantName, costPrice: cp, marginPercentage: margin, price: finalPrice, stock: parseInt(prodStock) }],
        foodType,
        isPrescriptionRequired: prescriptionRequired
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.warn('Backend call failed. Logging locally to test interface.');
    }

    setProducts([newProd, ...products]);
    setFormMsg('Product added with auto-calculated profit margin!');
    setProdName('');
    setCostPrice('');
    setImageUrls('');
  };

  const handleDeleteProduct = async (prodId) => {
    try {
      await axios.delete(`/api/products/${prodId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (e) {
      console.warn('Backend call failed. Removing item locally.');
    }
    setProducts(products.filter(p => p._id !== prodId));
  };

  const barData = [
    { name: 'Basmati Rice', sales: 120 },
    { name: 'Paneer', sales: 240 },
    { name: 'Chicken Biryani', sales: 480 },
    { name: 'Egg Roll', sales: 150 },
    { name: 'Dal Fry', sales: 90 }
  ];

  if (!store) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="text-swiggy-orange font-bold text-lg animate-pulse flex items-center space-x-2">
          <RefreshCw size={20} className="animate-spin" />
          <span>Loading Merchant Partner Dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* Swiggy Partner Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-swiggy-orange via-rose-600 to-amber-500 p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex items-center justify-between flex-wrap gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/20 text-white font-bold text-xs backdrop-blur-md">
              <Store size={14} />
              <span>Merchant Partner Portal</span>
            </div>
            <h1 className="text-3xl font-black tracking-tight">{store.name}</h1>
            <p className="text-white/80 font-medium text-sm">{store.address} • Category: {store.type.toUpperCase()}</p>
          </div>

          {/* Navigation Pill Controls */}
          <div className="flex bg-slate-900/40 p-1.5 rounded-2xl backdrop-blur-md border border-white/20">
            <button 
              onClick={() => setActiveTab('orders')}
              className={`flex items-center space-x-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all ${activeTab === 'orders' ? 'bg-white text-swiggy-orange shadow-lg scale-105' : 'text-white/80 hover:text-white'}`}
            >
              <ShoppingBag size={15} />
              <span>Live Orders ({orders.length})</span>
            </button>

            <button 
              onClick={() => setActiveTab('menu')}
              className={`flex items-center space-x-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all ${activeTab === 'menu' ? 'bg-white text-swiggy-orange shadow-lg scale-105' : 'text-white/80 hover:text-white'}`}
            >
              <Package size={15} />
              <span>Menu Items ({products.length})</span>
            </button>

            <button 
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center space-x-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all ${activeTab === 'analytics' ? 'bg-white text-swiggy-orange shadow-lg scale-105' : 'text-white/80 hover:text-white'}`}
            >
              <BarChart3 size={15} />
              <span>Sales Insights</span>
            </button>
          </div>
        </div>
      </div>

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black tracking-tight flex items-center space-x-2">
              <ShoppingBag className="text-swiggy-orange" />
              <span>Incoming Live Orders</span>
            </h2>
            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-900/40 flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>Accepting New Orders</span>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-16 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800">
              <ShoppingBag size={48} className="mx-auto text-slate-300 dark:text-slate-700 mb-3" />
              <div className="font-bold text-slate-400">No active incoming orders</div>
              <div className="text-xs text-slate-400 mt-1">Orders placed by customers in Kalahandi will appear here in real-time.</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {orders.map(order => (
                <div key={order._id} className="rounded-3xl border bg-white dark:bg-slate-900 p-6 border-slate-200/80 dark:border-slate-800 flex flex-col justify-between hover-lift shadow-sm">
                  <div>
                    <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div>
                        <h4 className="font-extrabold text-sm text-swiggy-orange">ID: {order._id}</h4>
                        <p className="text-xs text-slate-400 font-medium flex items-center space-x-1 mt-0.5">
                          <Clock size={12} />
                          <span>{new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </p>
                      </div>

                      <span className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider ${
                        order.orderStatus === 'placed' 
                          ? 'bg-amber-100 text-amber-700 border border-amber-300' 
                          : order.orderStatus === 'preparing'
                          ? 'bg-blue-100 text-blue-700 border border-blue-300'
                          : 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                      }`}>
                        {order.orderStatus}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Customer Contact</p>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 mt-0.5">{order.customer.name} ({order.customer.phone})</h4>
                      </div>

                      <div>
                        <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">Items Ordered</p>
                        <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                          {order.items.map((item, idx) => (
                            <li key={idx} className="py-2 flex justify-between items-center">
                              <span className="font-medium text-slate-700 dark:text-slate-300">
                                {item.name} ({item.variantName}) <b className="text-swiggy-orange">x{item.quantity}</b>
                              </span>
                              <span className="font-bold">₹{item.price * item.quantity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400">Total Order Amount</p>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white">₹{order.pricingBreakdown.finalTotal}</h3>
                    </div>

                    <div className="flex space-x-2">
                      {order.orderStatus === 'placed' && (
                        <button 
                          onClick={() => handleUpdateStatus(order._id, 'preparing')}
                          className="flex items-center space-x-1.5 bg-swiggy-orange hover:bg-swiggy-darkOrange text-white font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-swiggy transition-all"
                        >
                          <span>Accept & Start Prep</span>
                          <ArrowRight size={14} />
                        </button>
                      )}

                      {order.orderStatus === 'preparing' && (
                        <button 
                          onClick={() => handleUpdateStatus(order._id, 'out_for_delivery')}
                          className="flex items-center space-x-1.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-glow transition-all"
                        >
                          <span>Handover to Rider</span>
                          <CheckCircle size={14} />
                        </button>
                      )}

                      {order.orderStatus === 'out_for_delivery' && (
                        <span className="text-xs text-emerald-600 font-extrabold flex items-center space-x-1 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-900">
                          <RefreshCw size={12} className="animate-spin" />
                          <span>Out for delivery</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Menu / Catalog Management Tab */}
      {activeTab === 'menu' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add product form */}
          <div className="rounded-3xl border bg-white dark:bg-slate-900 p-6 border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-extrabold text-lg flex items-center space-x-2">
              <Plus className="text-swiggy-orange" />
              <span>Add New Catalog Item</span>
            </h3>

            {formMsg && (
              <div className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl border border-emerald-200 dark:border-emerald-900">
                {formMsg}
              </div>
            )}

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Item Title</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={e => setProdName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-swiggy-orange transition-colors"
                  placeholder="e.g. Special Mutton Biryani / Basmati Rice"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category</label>
                <select
                  value={prodCategory}
                  onChange={e => setProdCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-swiggy-orange transition-colors"
                >
                  <option value="Groceries">Groceries & Staples</option>
                  <option value="Main Course">Main Course (Food)</option>
                  <option value="Dairy & Vegetables">Dairy & Vegetables</option>
                  <option value="Medicines">Pharmacy & Medicines</option>
                </select>
              </div>

              {/* Dynamic Pricing: Base Cost Price + Profit Margin % */}
              <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-amber-800 dark:text-amber-300">
                  <span>Dynamic Profit Pricing</span>
                  <span className="bg-amber-200/60 dark:bg-amber-900/50 px-2 py-0.5 rounded-full text-[10px]">Auto Markup</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">Merchant Price (₹)</label>
                    <input
                      type="number"
                      required
                      value={costPrice}
                      onChange={e => setCostPrice(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-swiggy-orange transition-colors"
                      placeholder="100"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">Margin (%)</label>
                    <input
                      type="number"
                      required
                      value={marginPercent}
                      onChange={e => setMarginPercent(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-swiggy-orange transition-colors"
                      placeholder="10"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs pt-1 border-t border-amber-200/60 dark:border-amber-900/40 font-bold">
                  <span className="text-slate-500">Customer Selling Price:</span>
                  <span className="text-swiggy-orange font-black text-sm">₹{calculatedSellingPrice}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Variant Name</label>
                  <input
                    type="text"
                    required
                    value={prodVariantName}
                    onChange={e => setProdVariantName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-swiggy-orange transition-colors"
                    placeholder="1kg / Full Plate"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    required
                    value={prodStock}
                    onChange={e => setProdStock(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-swiggy-orange transition-colors"
                    placeholder="50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Product Images (URLs separated by comma)</label>
                <input
                  type="text"
                  value={imageUrls}
                  onChange={e => setImageUrls(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-swiggy-orange transition-colors"
                  placeholder="https://img1.jpg, https://img2.jpg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Food Type</label>
                <select
                  value={foodType}
                  onChange={e => setFoodType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-swiggy-orange transition-colors"
                >
                  <option value="none">N/A (Grocery/Medicine)</option>
                  <option value="veg">Pure Veg 🟢</option>
                  <option value="non-veg">Non-Veg 🔴</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-swiggy-orange to-rose-600 text-white font-extrabold py-3 shadow-swiggy hover:opacity-95 transition-all text-xs uppercase tracking-wider"
              >
                + Add Item to Catalog
              </button>
            </form>
          </div>

          {/* Catalog products list */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-extrabold text-lg flex items-center space-x-2">
              <Utensils className="text-swiggy-orange" />
              <span>Current Active Items</span>
            </h3>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-3xl border bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
              {products.map(p => (
                <div key={p._id} className="p-4 flex items-center justify-between hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{p.name}</span>
                      {p.foodType === 'veg' && <span className="text-xs">🟢</span>}
                      {p.foodType === 'non-veg' && <span className="text-xs">🔴</span>}
                    </div>
                    <p className="text-xs text-slate-400 font-medium">{p.category} • Variant: {p.variants[0]?.name}</p>
                    {p.variants[0]?.costPrice && (
                      <p className="text-[11px] text-slate-500 font-bold">
                        Cost Price: ₹{p.variants[0]?.costPrice} (+{p.variants[0]?.marginPercentage || 10}% Margin)
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="font-extrabold text-sm text-swiggy-orange">Selling: ₹{p.variants[0]?.price}</div>
                      <div className="text-[10px] text-slate-400 font-medium">Stock: {p.variants[0]?.stock}</div>
                    </div>

                    <button 
                      onClick={() => handleDeleteProduct(p._id)}
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Delete Product"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <h2 className="text-xl font-extrabold tracking-tight">Best Selling Items Breakdown</h2>
          <div className="rounded-3xl border bg-white dark:bg-slate-900 p-6 border-slate-200/80 dark:border-slate-800 shadow-sm h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#fff' }}
                />
                <Bar dataKey="sales" fill="#FC8019" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
