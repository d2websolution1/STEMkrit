import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useRealtime } from '../../hooks/useRealtime';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  const load = () => api.get('/orders').then((r) => setOrders(r.data));
  useEffect(() => {
    load();
  }, []);
  useRealtime(load, ['orders']);

  const updateStatus = async (id, orderStatus) => {
    await api.put(`/orders/${id}/status`, { orderStatus });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#16163B]">Orders &amp; Payments</h1>
        <p className="text-xs text-slate-500">Track Razorpay transactions and order fulfillment</p>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">Order #</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Items</th>
              <th className="p-4">Payment ID</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="p-4 font-bold text-[#16163B]">{o.orderNumber}</td>
                <td className="p-4">
                  <div className="font-bold text-xs">{o.customerName}</div>
                  <div className="text-[11px] text-slate-500">{o.customerEmail}</div>
                </td>
                <td className="p-4 text-xs text-slate-600">
                  {o.items?.map((i) => `${i.title} (x${i.quantity})`).join(', ')}
                </td>
                <td className="p-4 text-xs font-mono text-slate-500">{o.razorpayPaymentId}</td>
                <td className="p-4 font-extrabold text-[#4F35D6]">₹{o.totalAmount}</td>
                <td className="p-4">
                  <select
                    value={o.orderStatus}
                    onChange={(e) => updateStatus(o._id, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold capitalize"
                  >
                    {['processing', 'shipped', 'delivered', 'completed'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
