import React, { useState, useMemo } from 'react';
import { MENU_DATA, VOUCHERS } from '../constants';
import { CartItem, MenuCategory, MenuItem, PaymentMethod } from '../types';
import { ShoppingCart, Plus, Minus, X, Percent, QrCode, Banknote } from 'lucide-react';

interface CustomerAppProps {
  onPlaceOrder: (
    items: CartItem[], 
    total: number, 
    discount: number, 
    voucherCode: string | undefined, 
    payment: PaymentMethod, 
    customerName: string, 
    tableNumber: string
  ) => void;
  existingOrders: any[];
}

export const CustomerApp: React.FC<CustomerAppProps> = ({ onPlaceOrder }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | 'ALL'>('ALL');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<any>(null);
  
  // State untuk metode pembayaran
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [showQrisModal, setShowQrisModal] = useState(false);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1, notes: '' }];
    });
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === itemId) {
        const newQty = Math.max(0, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }).filter(i => i.quantity > 0));
  };

  const updateNotes = (itemId: string, newNotes: string) => {
    setCart(prev => prev.map(i => i.id === itemId ? { ...i, notes: newNotes } : i));
  };

  const handleApplyVoucher = () => {
    const voucher = VOUCHERS.find(v => v.code === voucherCode);
    if (voucher) {
      setAppliedVoucher(voucher);
      alert(`Voucher ${voucher.code} berhasil dipasang!`);
    } else {
      alert('Voucher tidak ditemukan');
      setAppliedVoucher(null);
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  const discount = useMemo(() => {
    if (!appliedVoucher) return 0;
    if (appliedVoucher.type === 'DISCOUNT') {
        const targetItem = cart.find(i => i.id === appliedVoucher.targetMenuItemId);
        if(targetItem) {
            return (targetItem.price * targetItem.quantity) * appliedVoucher.value;
        }
    }
    return 0;
  }, [cart, appliedVoucher]);

  const total = subtotal - discount;

  const handlePreSubmit = () => {
    if (!customerName || !tableNumber) {
      alert('Mohon isi nama dan nomor meja');
      return;
    }
    if (cart.length === 0) {
        alert('Keranjang masih kosong');
        return;
    }

    if (paymentMethod === PaymentMethod.QRIS) {
        setShowQrisModal(true);
    } else {
        confirmOrder();
    }
  };

  const confirmOrder = () => {
    // 1. Kirim Data ke Backend (Google Sheet)
    onPlaceOrder(cart, total, discount, appliedVoucher?.code, paymentMethod, customerName, tableNumber);
    
    // 2. LOGIKA BARU: Kirim WA jika bayar pakai QRIS
    if (paymentMethod === PaymentMethod.QRIS) {
        // --- NOMOR WA ADMIN (SUDAH DIUPDATE) ---
        const nomorAdmin = "6285854203343"; 
        // ---------------------------------------

        // Format Rincian Pesanan
        const itemsList = cart.map(item => 
            `- ${item.name} (${item.quantity}x) ${item.notes ? `_Catatan: ${item.notes}_` : ''}`
        ).join('%0A');

        const pesan = `Halo Admin Fantasteak!%0A%0ASaya sudah melakukan pembayaran QRIS.%0A` +
                      `Nama: *${customerName}*%0A` +
                      `Meja: *${tableNumber}*%0A%0A` +
                      `*Detail Pesanan:*%0A${itemsList}%0A%0A` +
                      `Total: *Rp ${total.toLocaleString()}*%0A%0A` +
                      `⚠️ *PENTING:* Saya akan melampirkan BUKTI PEMBAYARAN (Screenshot/Foto) setelah pesan ini. Mohon diproses. Terima kasih!`;
        
        // Buka WhatsApp di tab baru
        window.open(`https://wa.me/${nomorAdmin}?text=${pesan}`, '_blank');
    }

    // 3. Reset Aplikasi
    setCart([]);
    setIsCartOpen(false);
    setShowQrisModal(false);
    setAppliedVoucher(null);
    setCustomerName('');
    setTableNumber('');
    setVoucherCode('');
    
    alert('Pesanan berhasil dibuat! Mohon lanjutkan konfirmasi di WhatsApp.');
  };

  const filteredMenu = selectedCategory === 'ALL' 
    ? MENU_DATA 
    : MENU_DATA.filter(item => item.category === selectedCategory);

  return (
    <div className="pb-32 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white p-4 sticky top-0 z-10 shadow-sm">
        <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-bold text-gray-800">Fantasteak Menu</h1>
            {appliedVoucher && <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full flex items-center gap-1"><Percent size={10}/> Hemat aktif</span>}
        </div>
        
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <button onClick={() => setSelectedCategory('ALL')} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${selectedCategory === 'ALL' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>Semua</button>
          {Object.values(MenuCategory).map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${selectedCategory === cat ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>{cat}</button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredMenu.map(item => (
          <div key={item.id} className="bg-white rounded-xl overflow-hidden shadow-sm flex border border-gray-100">
            <div className="w-28 h-28 bg-gray-200 relative">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                {!item.available && <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-xs font-bold">HABIS</div>}
            </div>
            <div className="p-3 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-gray-800 line-clamp-1">{item.name}</h3>
                <p className="text-xs text-gray-500 line-clamp-2 mt-1">{item.description}</p>
              </div>
              <div className="flex justify-between items-end mt-2">
                <span className="font-bold text-primary">Rp {item.price.toLocaleString()}</span>
                <button 
                  onClick={() => addToCart(item)}
                  disabled={!item.available}
                  className="bg-primary text-white w-8 h-8 rounded-lg disabled:bg-gray-300 flex items-center justify-center shadow-lg shadow-red-200 active:scale-95 transition"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Cart Button */}
      {cart.length > 0 && (
        <div className="fixed bottom-6 left-4 right-4 z-20">
          <button 
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-gray-900 text-white p-4 rounded-xl shadow-2xl flex justify-between items-center animate-in slide-in-from-bottom-5"
          >
            <div className="flex items-center gap-3">
              <div className="bg-primary w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">
                {cart.reduce((a, b) => a + b.quantity, 0)}
              </div>
              <div className="text-left">
                  <div className="font-bold text-sm">Keranjang</div>
                  <div className="text-xs text-gray-400">{cart.length} item</div>
              </div>
            </div>
            <span className="font-bold text-lg">Rp {total.toLocaleString()}</span>
          </button>
        </div>
      )}

      {/* Cart Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md h-[90vh] sm:h-auto sm:rounded-2xl rounded-t-2xl flex flex-col shadow-2xl animate-in slide-in-from-bottom-10">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-2xl">
              <h2 className="text-lg font-bold flex items-center gap-2"><ShoppingCart size={20}/> Konfirmasi Pesanan</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-gray-200 rounded-full"><X size={20}/></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
                {/* Input Data Diri */}
                <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                        <label className="text-xs font-bold text-gray-500 mb-1 block">Nama Pemesan</label>
                        <input 
                            type="text" 
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500 mb-1 block">Meja</label>
                        <input 
                            type="number" 
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-center font-bold focus:ring-2 focus:ring-primary focus:outline-none"
                            value={tableNumber}
                            onChange={(e) => setTableNumber(e.target.value)}
                        />
                    </div>
                </div>

              {/* Cart Items */}
              <div className="space-y-4">
                {cart.map(item => (
                    <div key={item.id} className="flex flex-col gap-2 border-b border-dashed pb-4 last:border-0">
                        <div className="flex justify-between items-start">
                            <div className="flex-1">
                                <h4 className="font-bold text-gray-800">{item.name}</h4>
                                <p className="text-sm text-primary font-medium">Rp {item.price.toLocaleString()}</p>
                            </div>
                            <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1">
                                <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-white rounded shadow-sm"><Minus size={14}/></button>
                                <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                                <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-white rounded shadow-sm"><Plus size={14}/></button>
                            </div>
                        </div>
                        <input 
                            type="text" 
                            placeholder="Catatan (pedas, tanpa es, dll)..."
                            className="text-sm p-2 bg-gray-50 rounded border border-gray-100 w-full"
                            value={item.notes}
                            onChange={(e) => updateNotes(item.id, e.target.value)}
                        />
                    </div>
                ))}
              </div>
              
              {/* Voucher Section */}
              <div className="bg-orange-50 p-3 rounded-xl border border-orange-100">
                  <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Punya Kode Promo?" 
                        className="border border-orange-200 p-2 rounded-lg flex-1 uppercase text-sm"
                        value={voucherCode}
                        onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                      />
                      <button onClick={handleApplyVoucher} className="bg-orange-500 text-white px-4 rounded-lg text-sm font-bold shadow-md shadow-orange-200">Pakai</button>
                  </div>
              </div>

               {/* PAYMENT METHOD SELECTION */}
               <div className="bg-white p-3 rounded-xl border border-gray-200">
                  <label className="text-xs font-bold text-gray-500 mb-2 block">Metode Pembayaran</label>
                  <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => setPaymentMethod(PaymentMethod.CASH)}
                        className={`p-3 rounded-lg border flex flex-col items-center gap-2 transition-all ${paymentMethod === PaymentMethod.CASH ? 'bg-primary/10 border-primary text-primary' : 'bg-gray-50 border-gray-200 text-gray-400 hover:bg-gray-100'}`}
                      >
                          <Banknote size={20} />
                          <span className="text-sm font-bold">Bayar di Kasir</span>
                      </button>
                      <button 
                        onClick={() => setPaymentMethod(PaymentMethod.QRIS)}
                        className={`p-3 rounded-lg border flex flex-col items-center gap-2 transition-all ${paymentMethod === PaymentMethod.QRIS ? 'bg-primary/10 border-primary text-primary' : 'bg-gray-50 border-gray-200 text-gray-400 hover:bg-gray-100'}`}
                      >
                          <QrCode size={20} />
                          <span className="text-sm font-bold">Scan QRIS</span>
                      </button>
                  </div>
              </div>

            </div>

            <div className="p-4 border-t bg-gray-50 space-y-3 rounded-b-2xl">
                <div className="space-y-1">
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Subtotal</span>
                        <span>Rp {subtotal.toLocaleString()}</span>
                    </div>
                    {discount > 0 && (
                        <div className="flex justify-between text-sm text-green-600 font-medium">
                            <span>Diskon ({appliedVoucher?.code})</span>
                            <span>- Rp {discount.toLocaleString()}</span>
                        </div>
                    )}
                </div>
                <div className="flex justify-between font-black text-xl text-gray-800 border-t pt-2 border-dashed border-gray-300">
                    <span>Total Bayar</span>
                    <span>Rp {total.toLocaleString()}</span>
                </div>
              <button 
                onClick={handlePreSubmit}
                className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-red-200 hover:bg-red-700 transition transform active:scale-98"
              >
                Pesan Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QRIS MODAL */}
      {showQrisModal && (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4">
            <div className="bg-white p-6 rounded-2xl w-full max-w-sm text-center space-y-4 animate-in zoom-in">
                <div className="flex justify-between items-center">
                     <h3 className="font-bold text-lg">Scan QRIS</h3>
                     <button onClick={() => setShowQrisModal(false)}><X /></button>
                </div>
               
                {/* TAMPILAN GAMBAR QRIS */}
                <div className="bg-white p-2 rounded-xl border border-gray-200 flex items-center justify-center h-auto">
                    <img 
                      src="/qris.jpeg" 
                      alt="Scan QRIS" 
                      className="w-full max-h-96 object-contain rounded-lg" 
                    />
                </div>

                <div className="text-left bg-blue-50 p-3 rounded-lg text-sm text-blue-800">
                    <p className="font-bold">Total: Rp {total.toLocaleString()}</p>
                    <p className="text-xs mt-1">Silakan scan dan tunjukkan bukti bayar ke kasir.</p>
                </div>

                <button 
                    onClick={confirmOrder}
                    className="w-full bg-primary text-white py-3 rounded-xl font-bold shadow-lg"
                >
                    Saya Sudah Bayar
                </button>
            </div>
        </div>
      )}

    </div>
  );
};