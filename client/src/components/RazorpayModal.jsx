import { useState } from 'react';
import { ShieldCheck, CreditCard, Smartphone, Landmark, X, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';

export default function RazorpayModal({ open, onClose, items, totalAmount, onSuccess }) {
  const [method, setMethod] = useState('upi');
  const [processing, setProcessing] = useState(false);
  const [paid, setPaid] = useState(false);
  const [address, setAddress] = useState('Sector 62, Noida, Uttar Pradesh');

  if (!open) return null;

  const handlePay = async () => {
    setProcessing(true);
    try {
      const { data: rzpOrder } = await api.post('/orders/create-razorpay-order', { amount: totalAmount });
      await new Promise((r) => setTimeout(r, 900));
      const { data: order } = await api.post('/orders', {
        items,
        shippingAddress: address,
        razorpayOrderId: rzpOrder.id,
        razorpayPaymentId: `pay_rzp_${Date.now()}`,
      });
      setPaid(true);
      setTimeout(() => {
        setPaid(false);
        onSuccess(order);
      }, 1200);
    } catch (err) {
      alert(err.response?.data?.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-100">
        {/* Razorpay Header */}
        <div className="bg-[#1D1B4B] text-white p-5 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wider text-brand-200 font-semibold">Razorpay Trusted Checkout</div>
            <div className="text-lg font-bold mt-0.5">STEMkrit Academy</div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xl font-extrabold">₹{totalAmount.toLocaleString('en-IN')}</span>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {paid ? (
          <div className="p-10 text-center space-y-3">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto" />
            <h3 className="text-xl font-bold text-[#16163B]">Payment Successful!</h3>
            <p className="text-sm text-slate-500">Your order & enrollment have been confirmed.</p>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Delivery / Center Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F35D6]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase block mb-2">Select Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'upi', label: 'UPI / QR', icon: Smartphone },
                  { id: 'card', label: 'Card', icon: CreditCard },
                  { id: 'netbanking', label: 'Netbanking', icon: Landmark },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition ${
                      method === m.id
                        ? 'border-[#4F35D6] bg-brand-50 text-[#4F35D6]'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <m.icon className="w-5 h-5" />
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              256-bit SSL encrypted payment powered by Razorpay Test Mode
            </div>

            <button
              onClick={handlePay}
              disabled={processing}
              className="w-full py-3 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white font-bold text-sm transition disabled:opacity-60"
            >
              {processing ? 'Processing Payment...' : `Pay ₹${totalAmount.toLocaleString('en-IN')} Now`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
