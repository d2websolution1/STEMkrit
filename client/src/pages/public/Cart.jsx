import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';
import RazorpayModal from '../../components/RazorpayModal';

export default function Cart() {
  const { items, updateQty, removeItem, clearCart, totalAmount } = useCart();
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const discountAmount = appliedCoupon?.discountAmount || 0;
  const hasPhysical = items.some((i) => i.itemType === 'product');
  const shippingCharge = hasPhysical && totalAmount - discountAmount < 1000 ? 79 : 0;
  const finalAmount = Math.max(0, totalAmount - discountAmount) + shippingCharge;

  const applyCoupon = async () => {
    try {
      const { data } = await api.post('/academy/coupons/validate', { code: couponInput, amount: totalAmount });
      setAppliedCoupon(data);
      showToast(`Coupon ${data.coupon.code} applied! Saved ₹${data.discountAmount}`);
    } catch (err) {
      setAppliedCoupon(null);
      showToast(err.response?.data?.message || 'Invalid coupon code', 'error');
    }
  };

  const handleCheckout = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setCheckoutOpen(true);
  };

  return (
    <div className="py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <h1 className="text-3xl font-extrabold text-[#16163B]">Shopping Cart</h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-card border border-slate-100 space-y-4">
            <ShoppingBag className="w-12 h-12 text-brand-300 mx-auto" />
            <h2 className="text-lg font-bold text-[#16163B]">Your cart is empty</h2>
            <p className="text-sm text-slate-500">Explore our courses and 50+ STEAM kits to get started.</p>
            <div className="flex justify-center gap-3">
              <Link to="/courses" className="px-5 py-2.5 rounded-xl bg-[#4F35D6] text-white text-xs font-bold">
                Browse Courses
              </Link>
              <Link to="/store" className="px-5 py-2.5 rounded-xl border border-slate-200 text-[#16163B] text-xs font-bold">
                Visit Store
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-3">
              {items.map((item) => (
                <div
                  key={`${item.itemType}-${item.itemId}`}
                  className="bg-white rounded-2xl p-4 shadow-card border border-slate-100 flex items-center gap-4"
                >
                  <img src={item.image} alt={item.title} className="w-20 h-16 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase text-[#4F35D6]">{item.itemType}</span>
                    <h3 className="font-bold text-sm text-[#16163B] truncate">{item.title}</h3>
                    <div className="text-sm font-extrabold text-[#4F35D6] mt-0.5">₹{item.price}</div>
                  </div>
                  {item.itemType === 'product' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQty(item.itemId, item.itemType, -1)}
                        className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-bold w-5 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.itemId, item.itemType, 1)}
                        className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  <button
                    onClick={() => removeItem(item.itemId, item.itemType)}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4">
              <div className="bg-white rounded-3xl p-6 shadow-card border border-slate-100 space-y-4">
                <h2 className="font-extrabold text-lg text-[#16163B]">Order Summary</h2>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon (STEM20)"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-mono uppercase"
                    />
                  </div>
                  <button type="button" onClick={applyCoupon} className="px-3.5 py-2 rounded-xl bg-[#16163B] text-white text-xs font-bold">
                    Apply
                  </button>
                </div>
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#16163B]">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-600 font-bold">
                    <span>Discount ({appliedCoupon?.coupon?.code})</span>
                    <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Shipping</span>
                  <span className="font-bold text-emerald-600">{shippingCharge === 0 ? 'FREE' : `₹${shippingCharge}`}</span>
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-between text-base font-extrabold text-[#16163B]">
                  <span>Total (incl. GST)</span>
                  <span>₹{finalAmount.toLocaleString('en-IN')}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full py-3.5 rounded-xl bg-[#4F35D6] hover:bg-[#4128B8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-soft"
                >
                  Proceed to Razorpay <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <RazorpayModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={items}
        totalAmount={finalAmount}
        onSuccess={async () => {
          clearCart();
          setCheckoutOpen(false);
          await refreshUser();
          navigate('/student/orders');
        }}
      />
    </div>
  );
}
