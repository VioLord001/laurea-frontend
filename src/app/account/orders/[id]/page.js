'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { Package, ArrowLeft, MapPin, CreditCard, CheckCircle, Clock, Truck } from 'lucide-react';
import useAuthStore from '@/store/useAuthStore';

const STATUS_STYLES = {
  pending:    { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', label: 'Pending', icon: Clock },
  confirmed:  { bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200',   label: 'Confirmed', icon: CheckCircle },
  processing: { bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200',   label: 'Processing', icon: CheckCircle },
  shipped:    { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', label: 'Shipped', icon: Truck },
  delivered:  { bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200',  label: 'Delivered', icon: CheckCircle },
  cancelled:  { bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200',    label: 'Cancelled', icon: Clock },
};

export default function OrderDetailPage() {
  const [mounted, setMounted] = useState(false);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuthStore();
  const router = useRouter();
  const params = useParams();
  const api = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!token) { router.push('/auth/login'); return; }
    fetch(`${api}/orders/${params.id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        if (data.success) setOrder(data.order);
        else setError('Order not found.');
        setLoading(false);
      })
      .catch(() => { setError('Failed to load order.'); setLoading(false); });
  }, [mounted, token, params.id]);

  if (!mounted || loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-stone-400 text-sm">Loading order...</p>
    </div>
  );

  if (error || !order) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-stone-500 mb-4">{error || 'Order not found.'}</p>
        <Link href="/account/orders" className="text-sm text-gold underline">← Back to orders</Link>
      </div>
    </div>
  );

  const s = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
  const StatusIcon = s.icon;
  const shipping = typeof order.shipping_address === 'string'
    ? JSON.parse(order.shipping_address || '{}')
    : (order.shipping_address || {});
  const items = Array.isArray(order.items) ? order.items : [];

  const PAYMENT_LABELS = {
    card: '💳 Debit / Credit Card',
    bank: '🏦 Bank Transfer',
    third_party: '💬 WhatsApp Agent',
    gift: '🎁 Gift Card',
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {/* Back */}
      <Link href="/account/orders" className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 mb-6 no-underline">
        <ArrowLeft size={14} /> Back to orders
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-serif font-light text-stone-900">Order #{order.id?.slice(-8).toUpperCase()}</h1>
          <p className="text-xs text-stone-500 mt-1">{new Date(order.created_at).toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
          {order.order_number && <p className="text-[10px] text-stone-400 mt-0.5">Ref: {order.order_number}</p>}
        </div>
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${s.bg} ${s.border}`}>
          <StatusIcon size={14} className={s.text} />
          <span className={`text-xs font-semibold ${s.text}`}>{s.label}</span>
        </div>
      </div>

      {/* Bank transfer reminder */}
      {order.payment_method === 'bank' && order.status === 'pending' && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
          <p className="text-xs font-semibold text-amber-800 mb-1">⏳ Awaiting Bank Transfer</p>
          <p className="text-xs text-amber-700 leading-relaxed">
            Your order is waiting for your bank transfer to be received and confirmed. This usually takes 1–3 business days.
            Once we confirm receipt, your order status will update to &quot;Confirmed&quot;.
          </p>
        </div>
      )}

      {/* Card payment pending */}
      {order.payment_method === 'card' && order.status === 'pending' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-xs font-semibold text-blue-800 mb-1">🔄 Payment Processing</p>
          <p className="text-xs text-blue-700 leading-relaxed">
            Your card payment is being verified. This usually updates within a few minutes. If it stays pending after 10 minutes, please contact us.
          </p>
        </div>
      )}

      {/* Items */}
      <div className="border border-stone-200 rounded-lg overflow-hidden mb-5">
        <div className="px-4 py-3 border-b border-stone-100 bg-stone-50">
          <p className="text-[10px] tracking-widest uppercase text-stone-500 font-medium">Items Ordered ({items.length})</p>
        </div>
        {items.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-stone-400">No item details available</div>
        ) : (
          <div className="divide-y divide-stone-100">
            {items.map((item, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3">
                <div className="w-14 h-14 bg-stone-100 flex-shrink-0 rounded overflow-hidden">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package size={16} className="text-stone-300" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-stone-900 font-medium truncate">{item.product_name}</p>
                  {(item.size || item.color) && (
                    <p className="text-[10px] text-stone-400 mt-0.5">
                      {[item.size && `Size: ${item.size}`, item.color && `Color: ${item.color}`].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  <p className="text-xs text-stone-500 mt-0.5">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-medium text-stone-900 flex-shrink-0">
                  ${parseFloat(item.total_price || (item.unit_price * item.quantity) || 0).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order summary */}
      <div className="border border-stone-200 rounded-lg overflow-hidden mb-5">
        <div className="px-4 py-3 border-b border-stone-100 bg-stone-50">
          <p className="text-[10px] tracking-widest uppercase text-stone-500 font-medium">Order Summary</p>
        </div>
        <div className="px-4 py-3 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">Subtotal</span>
            <span>${parseFloat(order.subtotal || 0).toFixed(2)}</span>
          </div>
          {parseFloat(order.discount_amount || 0) > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-stone-500">Discount{order.promo_code ? ` (${order.promo_code})` : ''}</span>
              <span className="text-green-600">−${parseFloat(order.discount_amount).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">Shipping</span>
            <span>{parseFloat(order.shipping_cost || 0) === 0 ? 'Free' : `$${parseFloat(order.shipping_cost).toFixed(2)}`}</span>
          </div>
          <div className="flex justify-between text-sm font-semibold text-stone-900 border-t border-stone-100 pt-2 mt-2">
            <span>Total</span>
            <span>${parseFloat(order.total_amount || 0).toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Shipping & payment info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="border border-stone-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <MapPin size={14} className="text-gold" />
            <p className="text-[10px] tracking-widest uppercase text-stone-500 font-medium">Shipping To</p>
          </div>
          <p className="text-sm text-stone-900">{shipping.firstName} {shipping.lastName}</p>
          <p className="text-xs text-stone-500 mt-1 leading-relaxed">
            {shipping.address}<br />
            {shipping.city}{shipping.state ? `, ${shipping.state}` : ''} {shipping.zip}<br />
            {shipping.country}
          </p>
          {shipping.phone && <p className="text-xs text-stone-400 mt-1">{shipping.phone}</p>}
        </div>

        <div className="border border-stone-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <CreditCard size={14} className="text-gold" />
            <p className="text-[10px] tracking-widest uppercase text-stone-500 font-medium">Payment</p>
          </div>
          <p className="text-sm text-stone-900">{PAYMENT_LABELS[order.payment_method] || order.payment_method}</p>
          <p className="text-xs text-stone-500 mt-1">
            Status: <span className={`font-medium ${order.payment_status === 'paid' ? 'text-green-600' : 'text-amber-600'}`}>
              {order.payment_status === 'paid' ? 'Paid' : 'Pending'}
            </span>
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/account/orders" className="flex-1 text-center border border-stone-200 text-stone-700 py-3 text-xs tracking-widest uppercase hover:border-stone-400 transition-colors no-underline">
          ← All Orders
        </Link>
        <Link href="/" className="flex-1 text-center bg-stone-900 text-white py-3 text-xs tracking-widest uppercase hover:bg-stone-800 transition-colors no-underline">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
