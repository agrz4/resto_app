// pages/Admin/ProductManagement.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    categoryid: '',
    price: '',
    stock: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product.product_id);
    setFormData({
      name: product.name,
      categoryid: product.category_id,
      price: product.price,
      stock: product.stock
    });
  };

  const handleSave = async () => {
    try {
      await api.put(`/products/${editingProduct}`, formData);
      alert('Produk berhasil diperbarui.');
      setEditingProduct(null);
      fetchProducts();
    } catch (error) {
      alert(`Gagal memperbarui produk: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus produk ini?')) return;

    try {
      await api.delete(`/products/${productId}`);
      alert('Produk berhasil dihapus.');
      fetchProducts();
    } catch (error) {
      alert(`Gagal menghapus produk: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleAdd = async () => {
    try {
      await api.post('/products', formData);
      alert('Produk berhasil ditambahkan.');
      setFormData({
        name: '',
        categoryid: '',
        price: '',
        stock: ''
      });
      fetchProducts();
    } catch (error) {
      alert(`Gagal menambahkan produk: ${error.response?.data?.message || error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-gray-800">Manajemen Produk</h2>
          <Link
            to="/admin/orders"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
          >
            Kelola Pesanan
          </Link>
        </div>

        {/* Form Tambah/Edit */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h3 className="text-xl font-semibold text-gray-700 mb-4">{editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Produk</label>
              <input
                type="text"
                placeholder="Nama Produk"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ID Kategori</label>
              <input
                type="number"
                placeholder="ID Kategori"
                value={formData.categoryid}
                onChange={(e) => setFormData({ ...formData, categoryid: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Harga</label>
              <input
                type="number"
                placeholder="Harga"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stok</label>
              <input
                type="number"
                placeholder="Stok"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="mt-4 flex space-x-2">
            <button
              onClick={editingProduct ? handleSave : handleAdd}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-md font-medium transition-colors"
            >
              {editingProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
            </button>
            {editingProduct && (
              <button
                onClick={() => setEditingProduct(null)}
                className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-md font-medium transition-colors"
              >
                Batal
              </button>
            )}
          </div>
        </div>

        {/* Tabel Produk */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="bg-blue-50">
                  <th className="border border-gray-200 p-4 text-left text-sm font-medium text-gray-700">ID</th>
                  <th className="border border-gray-200 p-4 text-left text-sm font-medium text-gray-700">Nama</th>
                  <th className="border border-gray-200 p-4 text-left text-sm font-medium text-gray-700">Kategori</th>
                  <th className="border border-gray-200 p-4 text-left text-sm font-medium text-gray-700">Harga</th>
                  <th className="border border-gray-200 p-4 text-left text-sm font-medium text-gray-700">Stok</th>
                  <th className="border border-gray-200 p-4 text-left text-sm font-medium text-gray-700">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.product_id} className="hover:bg-gray-50 transition-colors">
                    <td className="border border-gray-200 p-4 text-sm text-gray-900">{product.product_id}</td>
                    <td className="border border-gray-200 p-4 text-sm font-medium text-gray-900">{product.name}</td>
                    <td className="border border-gray-200 p-4 text-sm text-gray-700">{product.category_name}</td>
                    <td className="border border-gray-200 p-4 text-sm font-semibold text-green-600">Rp {product.price}</td>
                    <td className="border border-gray-200 p-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        product.stock > 10 ? 'bg-green-100 text-green-800' :
                        product.stock > 0 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="border border-gray-200 p-4 text-sm space-x-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-md text-xs font-medium transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product.product_id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-xs font-medium transition-colors"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductManagement;