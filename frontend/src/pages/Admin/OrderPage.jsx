import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';

const OrderPage = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    }
  };

  const fetchOrderDetails = async (orderId) => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      setSelectedOrder(response.data);
    } catch (error) {
      console.error("Failed to fetch order details:", error);
    }
  };

  const cancelOrder = async (orderId) => {
    if (!window.confirm('Apakah Anda yakin ingin membatalkan pesanan ini?')) return;

    try {
      await api.put(`/orders/${orderId}/cancel`);
      alert('Pesanan berhasil dibatalkan.');
      fetchOrders(); // Refresh list
      setSelectedOrder(null);
    } catch (error) {
      alert(`Gagal membatalkan pesanan: ${error.response?.data?.message || error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-gray-800">Manajemen Pesanan</h2>
          <Link
            to="/admin/products"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
          >
            Kelola Produk
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daftar Pesanan */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">Daftar Pesanan</h3>
            <div className="overflow-x-auto">
              <table className="w-full table-auto border-collapse">
                <thead>
                  <tr className="bg-blue-50">
                    <th className="border border-gray-200 p-3 text-left text-sm font-medium text-gray-700">ID</th>
                    <th className="border border-gray-200 p-3 text-left text-sm font-medium text-gray-700">Tanggal</th>
                    <th className="border border-gray-200 p-3 text-left text-sm font-medium text-gray-700">Total</th>
                    <th className="border border-gray-200 p-3 text-left text-sm font-medium text-gray-700">Status</th>
                    <th className="border border-gray-200 p-3 text-left text-sm font-medium text-gray-700">Customer</th>
                    <th className="border border-gray-200 p-3 text-left text-sm font-medium text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.order_id} className="hover:bg-gray-50 transition-colors">
                      <td className="border border-gray-200 p-3 text-sm text-gray-900">{order.order_id}</td>
                      <td className="border border-gray-200 p-3 text-sm text-gray-900">{new Date(order.order_date).toLocaleString()}</td>
                      <td className="border border-gray-200 p-3 text-sm font-semibold text-green-600">Rp {order.total_amount}</td>
                      <td className="border border-gray-200 p-3 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          order.status === 'completed' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="border border-gray-200 p-3 text-sm text-gray-900">{order.customer_name || 'N/A'}</td>
                      <td className="border border-gray-200 p-3 text-sm space-x-2">
                        <button
                          onClick={() => fetchOrderDetails(order.order_id)}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-xs font-medium transition-colors"
                        >
                          Detail
                        </button>
                        {order.status === 'pending' && (
                          <button
                            onClick={() => cancelOrder(order.order_id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-xs font-medium transition-colors"
                          >
                            Batal
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detail Pesanan */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">Detail Pesanan</h3>
            {selectedOrder ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-3 rounded-md">
                    <p className="text-sm text-gray-600">ID Pesanan</p>
                    <p className="font-semibold text-gray-900">{selectedOrder.order_id}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-md">
                    <p className="text-sm text-gray-600">Tanggal</p>
                    <p className="font-semibold text-gray-900">{new Date(selectedOrder.order_date).toLocaleString()}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-md">
                    <p className="text-sm text-gray-600">Total</p>
                    <p className="font-semibold text-green-600">Rp {selectedOrder.total_amount}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-md">
                    <p className="text-sm text-gray-600">Status</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      selectedOrder.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      selectedOrder.status === 'completed' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {selectedOrder.status}
                    </span>
                  </div>
                </div>
                <div>
                  <h4 className="text-lg font-medium text-gray-700 mb-3">Item Pesanan</h4>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded-md">
                        <div>
                          <p className="font-medium text-gray-900">{item.product_name}</p>
                          <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold text-gray-900">Rp {item.price}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">Pilih pesanan untuk melihat detail.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderPage;