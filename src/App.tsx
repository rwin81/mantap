import React, { useState, useEffect } from 'react';
import { CustomerApp } from './components/CustomerApp';
import { AdminApp } from './components/AdminApp';
import { CartItem, Order, OrderStatus, PaymentMethod } from './types';
import { QrCode, ClipboardList, UtensilsCrossed } from 'lucide-react';

const App: React.FC = () => {
  // Simulating Routing using state
  const [currentView, setCurrentView] = useState<'landing' | 'customer' | 'admin'>('landing');
  
  // Simulating Database (Lifted State)
  const [orders, setOrders] = useState<Order[]>([]);

  // Effect to simulate hash routing for demo purposes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#admin') setCurrentView('admin');
      else if (hash === '#customer') setCurrentView('customer');
      else setCurrentView('landing');
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Check on load

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // --- Actions ---

  const handlePlaceOrder = (items: CartItem[], total: number, discount: number, voucherCode: string | undefined, payment: PaymentMethod, customerName: string, tableNumber: string) => {
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      tableNumber: tableNumber,
      customerName: customerName,
      items: items,
      totalAmount: total,
      discountAmount: discount,
      appliedVoucherCode: voucherCode,
      status: OrderStatus.PENDING,
      paymentMethod: payment,
      timestamp: Date.now(),
      isPaid: false
    };

    // 1. Update Local State (Optimistic UI)
    setOrders(prev => [...prev, newOrder]);
    
    // Simulate Sound Notification for Admin
    console.log("DING! New Order Received");

    // 2. Send to Google Apps Script (Database)
    // PERBAIKAN: Penulisan const sudah benar dan URL hardcode
    const GAS_URL = "https://script.google.com/macros/s/AKfycbxMu05Z6_9dr89TC3WXebY1LYWQ7vqxgPSn5etb83pYQ_F8MwXfgEn4MEk9bawKDDZZ/exec";

    fetch(GAS_URL, {
      method: 'POST',
      mode: 'no-cors', // Penting agar tidak terkena blokir CORS dari browser saat hit Google Script
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newOrder)
    })
    .then(() => {
        console.log("✅ Data berhasil dikirim ke Google Sheet");
    })
    .catch((error) => {
        console.error("❌ Gagal mengirim data ke Google Sheet:", error);
    });
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  };

  // --- Views ---

  if (currentView === 'landing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary to-red-900 flex items-center justify-center p-6 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute top-10 left-10 transform -rotate-12"><UtensilsCrossed size={100} color="white"/></div>
            <div className="absolute bottom-10 right-10 transform rotate-12"><UtensilsCrossed size={150} color="white"/></div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md text-center z-10 relative animate-in fade-in zoom-in duration-500">
          <div className="mb-6 flex justify-center">
            <div className="w-24 h-24 bg-red-100 rounded-2xl flex items-center justify-center shadow-inner transform rotate-3">
              <QrCode className="w-12 h-12 text-primary" />
            </div>
          </div>
          
          <h1 className="text-4xl font-black text-gray-800 mb-2 tracking-tighter">FANTASTEAK</h1>
          <p className="text-gray-500 mb-8 text-sm">Selamat Datang! Silakan scan menu untuk memesan makanan lezat kami.</p>

          <div className="space-y-4">
            <button 
              onClick={() => window.location.hash = '#customer'}
              className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-red-700 transition shadow-lg shadow-red-200 animate-pulse"
            >
              Buka Buku Menu
            </button>

            <div className="relative flex py-5 items-center">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="flex-shrink-0 mx-4 text-gray-400 text-[10px] tracking-widest">KARYAWAN RESTO</span>
                <div className="flex-grow border-t border-gray-200"></div>
            </div>

            <button 
              onClick={() => window.location.hash = '#admin'}
              className="w-full bg-white border border-gray-200 text-gray-600 py-3 rounded-xl font-bold text-sm hover:bg-gray-50 transition flex items-center justify-center gap-2"
            >
              <ClipboardList className="w-4 h-4" /> Dashboard Dapur
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'customer') {
    return (
      <CustomerApp 
        onPlaceOrder={handlePlaceOrder}
        existingOrders={orders}
      />
    );
  }

  if (currentView === 'admin') {
    return (
      <AdminApp 
        orders={orders} 
        updateStatus={updateOrderStatus} 
      />
    );
  }

  return null;
};

export default App;