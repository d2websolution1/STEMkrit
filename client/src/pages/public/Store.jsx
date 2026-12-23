import { useEffect, useState } from 'react';
import { Search, ShoppingCart, Star, Package } from 'lucide-react';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import { useRealtime } from '../../hooks/useRealtime';

const CATEGORIES = [
  'All',
  'Robotics Kits',
  'Microcontrollers & IoT',
  'Drones & Aeromodelling',
  '3D Printing & Prototyping',
  'AI & Coding Books',
  'Science & STEM Kits',
  'Sensors & Modules',
  'Lab Equipment',
];

export default function Store() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  const fetchProducts = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());
    api
      .get(`/products?${params.toString()}`)
      .then((r) => setProducts(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, [category, search]);

  useRealtime(fetchProducts, ['products', 'orders']);

  return (
    <div className="py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="store-banner-gradient rounded-3xl p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold mb-3">
              <Package className="w-3.5 h-3.5" /> 50+ Starter STEAM Products
            </span>
            <h1 className="text-3xl font-extrabold">STEMkrit Online Store</h1>
            <p className="text-sm text-brand-100 mt-1">
              Robotics Kits, Arduino/ESP32 Boards, Drones, 3D Pens &amp; Lab Equipment
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search kits, sensors, SKU..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white text-[#16163B] text-sm focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                category === c
                  ? 'bg-[#4F35D6] text-white shadow-soft'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-[#4F35D6]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="text-xs font-semibold text-slate-500">
          Showing {products.length} products
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 bg-white rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <div
                key={product._id}
                className="bg-white rounded-2xl overflow-hidden shadow-card border border-slate-100 flex flex-col justify-between hover:-translate-y-1 transition"
              >
                <div>
                  <div className="relative h-40">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    {product.badge && (
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-[#4F35D6] text-white text-[10px] font-bold">
                        {product.badge}
                      </span>
                    )}
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-white/90 text-[10px] font-bold text-slate-600">
                      {product.sku}
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="text-[11px] font-semibold text-[#4F35D6]">{product.category}</div>
                    <h3 className="font-bold text-sm text-[#16163B] line-clamp-2">{product.name}</h3>
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                      <span className="flex items-center gap-1 font-bold text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-current" /> {product.rating}
                      </span>
                      <span className={product.stock > 0 ? 'text-emerald-600 font-semibold' : 'text-rose-500'}>
                        {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-base font-extrabold text-[#16163B]">₹{product.price}</span>
                    {product.originalPrice > product.price && (
                      <span className="ml-1.5 text-xs text-slate-400 line-through">₹{product.originalPrice}</span>
                    )}
                  </div>
                  <button
                    onClick={() =>
                      addItem({
                        itemType: 'product',
                        itemId: product._id,
                        title: product.name,
                        price: product.price,
                        image: product.image,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white text-xs font-bold transition"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
