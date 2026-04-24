import React, { useState } from 'react';
import useAuthStore from '../store/authStore';
import { auth } from '../firebase';

const MOCK_SERVICES = [
  { id: 'water_bill', name: 'Water Bill', amount: 500, icon: '💧' },
  { id: 'electric_bill', name: 'Electricity Bill', amount: 1200, icon: '⚡' },
  { id: 'transport_pass', name: 'Monthly Transport Pass', amount: 800, icon: '🚌' }
];

export default function Booking() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleBook = async (service) => {
    setLoading(true);
    try {
      const res = await loadRazorpay();
      if (!res) {
        alert('Razorpay SDK failed to load. Are you online?');
        return;
      }

      // Step 1: Create Order
      const token = await auth.currentUser?.getIdToken() || '';
      const orderRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/payment/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: service.amount,
          currency: 'INR',
          receipt: `receipt_${service.id}_${Date.now()}`
        })
      });
      
      const order = await orderRes.json();

      // Step 2: Open Razorpay checkout
      const rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_mock';
      
      if(rzpKey.includes('mock')) {
         alert(`[MOCK MODE] Payment for ${service.name} (Amount: ₹${service.amount}). Order ID: ${order.id}. This would normally open the Razorpay modal.`);
         setLoading(false);
         return;
      }

      const options = {
        key: rzpKey,
        amount: order.amount.toString(),
        currency: order.currency,
        name: 'SmartHub City App',
        description: `Payment for ${service.name}`,
        order_id: order.id,
        handler: async function (response) {
          // Step 3: Verify Payment
          const verifyRes = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/payment/verify-signature`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(response)
          });
          const verifyData = await verifyRes.json();
          if(verifyData.status === 'ok') {
            alert('Payment Successful!');
          } else {
            alert('Payment verification failed.');
          }
        },
        prefill: {
          name: user?.displayName,
          email: user?.email,
          contact: '9999999999'
        },
        theme: {
          color: '#4f46e5'
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      console.error(error);
      alert('Error initiating checkout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50 p-8 m-4 rounded-2xl border border-slate-200">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 text-3xl font-bold text-slate-800">City Services</h1>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {MOCK_SERVICES.map(service => (
            <div key={service.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md hover:-translate-y-1">
              <div className="mb-4 text-4xl bg-slate-50 w-16 h-16 rounded-xl flex items-center justify-center border border-slate-100">{service.icon}</div>
              <h3 className="mb-2 text-xl font-semibold text-slate-800">{service.name}</h3>
              <p className="mb-6 text-3xl font-bold text-slate-900">₹{service.amount}</p>
              <button 
                onClick={() => handleBook(service)}
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Pay Now'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
