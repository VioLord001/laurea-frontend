'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order');
  const method = searchParams.get('method');

  return (
    <div style={{ minHeight: '100vh', background: '#faf8f5', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '480px', width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '1.5rem' }}>✅</div>
        <h1 style={{ fontSize: '24px', fontWeight: '300', color: '#1c1208', marginBottom: '0.75rem', letterSpacing: '1px' }}>
          Order Confirmed!
        </h1>
        <p style={{ fontSize: '14px', color: '#8a7a6a', marginBottom: '0.5rem', lineHeight: '1.7' }}>
          Thank you for shopping with Laurea Fashion House.
        </p>
        {orderId && (
          <p style={{ fontSize: '12px', color: '#b8966a', marginBottom: '0.5rem', fontWeight: '600', letterSpacing: '0.5px' }}>
            Order #{orderId}
          </p>
        )}
        {method === 'bank' && (
          <div style={{ background: '#f5f9ff', border: '1px solid #c8d8f0', borderRadius: '8px', padding: '1rem', margin: '1.25rem 0', textAlign: 'left' }}>
            <p style={{ fontSize: '13px', fontWeight: '600', color: '#1c1208', marginBottom: '6px' }}>Bank Transfer Reminder</p>
            <p style={{ fontSize: '12px', color: '#4a6080', lineHeight: '1.6', margin: 0 }}>
              Please complete your bank transfer. Your order will be shipped once payment is confirmed (1–3 business days).
            </p>
          </div>
        )}
        <p style={{ fontSize: '12px', color: '#8a7a6a', marginBottom: '2rem', lineHeight: '1.7' }}>
          Your order is being processed. You&apos;ll receive a confirmation email shortly.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {orderId && (
            <Link href={`/orders/${orderId}`} style={{ display: 'block', background: '#1c1208', color: '#f5ede0', padding: '14px 28px', textDecoration: 'none', fontSize: '12px', fontWeight: '600', letterSpacing: '1px', textTransform: 'uppercase', borderRadius: '6px' }}>
              View My Order
            </Link>
          )}
          <Link href="/orders" style={{ display: 'block', background: '#f5ede0', color: '#1c1208', padding: '14px 28px', textDecoration: 'none', fontSize: '12px', fontWeight: '600', letterSpacing: '1px', textTransform: 'uppercase', borderRadius: '6px', border: '1px solid #e0d8cc' }}>
            My Orders
          </Link>
          <Link href="/" style={{ display: 'block', color: '#8a7a6a', textDecoration: 'none', fontSize: '12px', letterSpacing: '0.5px', padding: '8px' }}>
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#faf8f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><p style={{ color: '#8a7a6a' }}>Loading...</p></div>}>
      <OrderConfirmationContent />
    </Suspense>
  );
}
