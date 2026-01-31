import React from 'react';
import { Order, OrderStatus } from '../types';
import { CheckCircle, ChefHat, BellRing } from 'lucide-react';

interface AdminAppProps {
  orders: Order[];
  updateStatus: (orderId: string, status: OrderStatus) => void;
}

export const AdminApp: React.FC<AdminAppProps> = ({ orders, updateStatus }) => {
  // Sort order: PENDING paling atas, sisanya berdasarkan waktu
  const sortedOrders = [...orders].sort((a, b) => {
    if (a.status === OrderStatus.PENDING && b.status !== OrderStatus.PENDING) return -1;
    if (a.status !== OrderStatus.PENDING && b.status === OrderStatus.PENDING) return 1;
    return b.timestamp - a.timestamp;
  });

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return 'bg-red-100 text-red-800 border-red-200'; // Menunggu
      case OrderStatus.PROCESSING: return 'bg-orange-100 text-orange-800 border-orange-200'; // Diproses
      case OrderStatus.READY: return 'bg-green-100 text-green-800 border-green-200'; // Siap Saji
      case OrderStatus.COMPLETED: return 'bg-gray-100 text-gray-600 border-gray-200'; // Selesai
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2 text-gray-800">
            <ChefHat className="text-primary" /> 
            Dapur & Bar Monitor
        </h1>

        <div className="grid grid-cols-1 gap-4">
          {sortedOrders.length === 0 ? (
              <div className="text-center py-20 text-gray-400 bg-white rounded-xl border border-dashed">
                Belum ada pesanan masuk.
              </div>
          ) : (
            sortedOrders.map(order => (
                <div key={order.id} className={`bg-white rounded-xl shadow-sm border overflow-hidden ${order.status === OrderStatus.PENDING ? 'ring-2 ring-primary ring-offset-2' : ''}`}>
                <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <span className="bg-gray-800 text-white px-3 py-1 rounded-lg font-bold text-lg">
                          Meja {order.tableNumber}
                        </span>
                        <span className="text-gray-500 text-xs font-mono">#{order.id}</span>
                    </div>
                    <div className="text-right">
                        <div className="text-sm font-bold text-gray-700">{order.customerName}</div>
                        <div className="text-xs text-gray-400">{new Date(order.timestamp).toLocaleTimeString()}</div>
                    </div>
                </div>
                
                <div className="p-4">
                    {/* List Menu */}
                    <ul className="space-y-3 mb-6">
                    {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between items-start border-b border-gray-100 pb-2 last:border-0">
                          <div>
                            <span className="font-bold text-lg text-gray-800">{item.quantity}x</span> 
                            <span className="ml-2 text-gray-700">{item.name}</span>
                            {item.notes && <div className="text-xs text-red-500 italic ml-6 mt-1">Catatan: "{item.notes}"</div>}
                          </div>
                        </li>
                    ))}
                    </ul>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 justify-between items-center pt-4 border-t">
                        <div className={`px-4 py-2 rounded-full text-sm font-bold border flex items-center gap-2 ${getStatusColor(order.status)}`}>
                            {order.status === OrderStatus.PENDING && <BellRing size={14} className="animate-pulse"/>}
                            {order.status}
                        </div>

                        <div className="flex gap-2 w-full sm:w-auto">
                            {/* Tombol Logika: Menunggu -> Diproses */}
                            {order.status === OrderStatus.PENDING && (
                                <button 
                                    onClick={() => updateStatus(order.id, OrderStatus.PROCESSING)}
                                    className="flex-1 sm:flex-none bg-orange-500 text-white px-6 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors shadow-lg shadow-orange-200"
                                >
                                    <ChefHat size={18}/> Mulai Masak
                                </button>
                            )}

                            {/* Tombol Logika: Diproses -> Siap Saji */}
                            {order.status === OrderStatus.PROCESSING && (
                                <button 
                                    onClick={() => updateStatus(order.id, OrderStatus.READY)}
                                    className="flex-1 sm:flex-none bg-green-600 text-white px-6 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-green-700 transition-colors shadow-lg shadow-green-200"
                                >
                                    <CheckCircle size={18}/> Siap Saji
                                </button>
                            )}
                            
                            {/* Tombol Logika: Siap Saji -> Selesai */}
                             {order.status === OrderStatus.READY && (
                                <button 
                                    onClick={() => updateStatus(order.id, OrderStatus.COMPLETED)}
                                    className="flex-1 sm:flex-none bg-gray-800 text-white px-6 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-gray-900 transition-colors"
                                >
                                    <CheckCircle size={18}/> Selesai
                                </button>
                            )}
                        </div>
                    </div>
                </div>
                </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};