import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function AdminStore() {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: 'Robotics Kits',
    price: 999,
    originalPrice: 1299,
    stock: 25,
    description: 'STEMkrit educational hardware kit',
    image: 'https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?auto=format&fit=crop&w=600&q=80',
  });

  const load = () => api.get('/products').then((r) => setProducts(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['products', 'orders']);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/products', form);
    setShowForm(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete product?')) return;
    await api.delete(`/products/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16163B]">Manage Store Products ({products.length})</h1>
          <p className="text-xs text-slate-500">Add, update inventory, or remove STEMkrit hardware kits</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100 grid sm:grid-cols-2 gap-4">
          <input
            required
            placeholder="Product Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          >
            {[
              'Robotics Kits',
              'Microcontrollers & IoT',
              'Drones & Aeromodelling',
              '3D Printing & Prototyping',
              'AI & Coding Books',
              'Science & STEM Kits',
              'Sensors & Modules',
              'Lab Equipment',
            ].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="number"
            required
            placeholder="Price (INR)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="number"
            required
            placeholder="Stock"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <div className="sm:col-span-2 flex gap-2">
            <button className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">Save Product</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 rounded-xl border text-xs font-bold">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">SKU</th>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p._id} className="hover:bg-slate-50/50">
                <td className="p-4 text-xs font-bold text-slate-500">{p.sku}</td>
                <td className="p-4 font-bold text-[#16163B]">{p.name}</td>
                <td className="p-4 text-xs text-slate-600">{p.category}</td>
                <td className="p-4 font-bold text-[#4F35D6]">₹{p.price}</td>
                <td className="p-4 text-xs font-semibold">{p.stock}</td>
                <td className="p-4">
                  <button onClick={() => handleDelete(p._id)} className="p-2 rounded-lg bg-rose-50 text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
