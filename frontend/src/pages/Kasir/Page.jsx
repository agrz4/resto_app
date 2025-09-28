// pages/Kasir/POSPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';

const POSPage = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [activeOrder, setActiveOrder] = useState(null); // Menyimpan ID pesanan jika sudah dibuat
  const [paymentMethod, setPaymentMethod] = useState('TUNAI');
  const [amountPaid, setAmountPaid] = useState(0);
  const [transactionMessage, setTransactionMessage] = useState('');
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    email: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    // Hitung ulang total setiap kali keranjang berubah
    const newTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setTotal(newTotal);
    setAmountPaid(newTotal); // Set default paid amount to total
  }, [cart]);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    }
  };

  const addToCart = (product) => {
    // Jika sudah ada di keranjang, tambahkan kuantitas
    const existingItem = cart.find(item => item.product_id === product.product_id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.product_id === product.product_id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      // Tambahkan item baru
      setCart([...cart, { 
        product_id: product.product_id, 
        name: product.name, 
        price: parseFloat(product.price), 
        quantity: 1 
      }]);
    }
  };

  const handleUpdateQuantity = (productId, change) => {
    setCart(prevCart => {
      const updatedCart = prevCart.map(item => {
        if (item.product_id === productId) {
          const newQuantity = item.quantity + change;
          if (newQuantity <= 0) return null; // Akan difilter
          return { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(item => item !== null);

      return updatedCart;
    });
  };

  const createOrder = async () => {
    if (cart.length === 0) return alert('Keranjang kosong!');

    const itemsPayload = cart.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity
    }));

    const payload = {
      items: itemsPayload,
      customer: customer
    };

    try {
        const response = await api.post('/orders', payload);
        setActiveOrder(response.data.orderId);
        setTransactionMessage(`Pesanan #${response.data.orderId} dibuat. Lanjutkan ke Pembayaran.`);
    } catch (error) {
        alert(`Gagal membuat pesanan: ${error.response?.data?.message || error.message}`);
    }
  };

  const processPayment = async () => {
    if (!activeOrder) return alert('Buat pesanan terlebih dahulu.');
    if (amountPaid < total) return alert('Jumlah dibayar kurang dari total!');

    try {
        const payload = {
            payment_method: paymentMethod,
            amount_paid: amountPaid,
            non_cash_detail: paymentMethod !== 'TUNAI' ? prompt(`Masukkan detail ${paymentMethod} (misal: Bank/E-wallet):`) : null
        };

        const response = await api.post(`/orders/${activeOrder}/pay`, payload);
        
        setTransactionMessage(`Pembayaran Selesai! Kembalian: ${response.data.change} (Total: ${response.data.total_amount})`);
        // Reset POS setelah pembayaran
        setTimeout(resetPOS, 3000); 

    } catch (error) {
        alert(`Gagal memproses pembayaran: ${error.response?.data?.message || error.message}`);
    }
  };

  const resetPOS = () => {
    setCart([]);
    setTotal(0);
    setActiveOrder(null);
    setTransactionMessage('');
    setPaymentMethod('TUNAI');
    setAmountPaid(0);
    setCustomer({ name: '', phone: '', email: '' });
    fetchProducts(); // Refresh stok
  }

  // Tampilan POS dengan styling Tailwind CSS
  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Point of Sale</h1>
          <Link
            to="/kasir/orders"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
          >
            Riwayat Pesanan
          </Link>
        </div>

        {/* Customer Information */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Informasi Pelanggan</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
              <input
                type="text"
                value={customer.name}
                onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Nama pelanggan"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
              <input
                type="tel"
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Nomor telepon"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Email pelanggan"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Kolom 1: Produk Menu */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">Pilih Produk</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-h-96 overflow-y-auto">
              {products.map(p => (
                <button
                  key={p.product_id}
                  onClick={() => addToCart(p)}
                  className="bg-white border border-gray-200 rounded-lg p-4 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200 text-left shadow-sm hover:shadow-md"
                >
                  <div className="font-medium text-gray-900 mb-1">{p.name}</div>
                  <div className="text-lg font-bold text-green-600 mb-1">Rp {p.price}</div>
                  <div className="text-sm text-gray-500">Stok: {p.stock}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Kolom 2: Keranjang & Pembayaran */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">Keranjang Pesanan</h3>

            {/* Cart Items */}
            <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-4">Keranjang kosong</p>
              ) : (
                cart.map(item => (
                  <div key={item.product_id} className="flex justify-between items-center bg-gray-50 p-3 rounded-md">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600">Rp {item.price}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleUpdateQuantity(item.product_id, -1)}
                        className="w-8 h-8 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.product_id, 1)}
                        className="w-8 h-8 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right ml-2">
                      <p className="font-semibold text-gray-900">Rp {(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Total */}
            <div className="border-t pt-4 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-700">TOTAL:</span>
                <span className="text-2xl font-bold text-green-600">Rp {total.toFixed(2)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 mb-4">
              <button
                onClick={createOrder}
                disabled={activeOrder !== null || cart.length === 0}
                className={`w-full py-3 rounded-md font-medium transition-colors ${
                  activeOrder !== null || cart.length === 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-green-500 hover:bg-green-600 text-white'
                }`}
              >
                {activeOrder ? `Pesanan Dibuat (#${activeOrder})` : '1. Buat Pesanan'}
              </button>
              <button
                onClick={resetPOS}
                className="w-full py-2 bg-red-500 hover:bg-red-600 text-white rounded-md font-medium transition-colors"
              >
                Batalkan / Reset
              </button>
            </div>

            {/* Payment Section */}
            {activeOrder && (
              <div className="border-t pt-4 space-y-4">
                <h4 className="text-lg font-semibold text-gray-700">2. Pembayaran</h4>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Metode Pembayaran</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="TUNAI">TUNAI</option>
                    <option value="DEBIT">NON_TUNAI - DEBIT</option>
                    <option value="KREDIT">NON_TUNAI - KREDIT</option>
                    <option value="EWALLET">NON_TUNAI - EWALLET</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Jumlah Dibayar</label>
                  <input
                    type="number"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(parseFloat(e.target.value))}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min={total}
                  />
                </div>

                <div className="bg-gray-50 p-3 rounded-md">
                  <p className="text-sm text-gray-600">Kembalian:</p>
                  <p className="text-lg font-semibold text-blue-600">
                    Rp {(amountPaid > total ? amountPaid - total : 0).toFixed(2)}
                  </p>
                </div>

                <button
                  onClick={processPayment}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors"
                >
                  Bayar Sekarang
                </button>

                {transactionMessage && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                    <p className="text-green-800 font-medium text-center">{transactionMessage}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default POSPage;