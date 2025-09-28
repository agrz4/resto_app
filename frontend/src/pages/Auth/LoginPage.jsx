// pages/Auth/LoginPage.jsx
import React, { useState } from 'react';
import api from '../../api/axiosConfig';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Daftar Contoh Pengguna untuk mempermudah testing
  const exampleUsers = [
    { role: 'Admin', email: 'admin@pos.com', password: 'password123' },
    { role: 'Kasir', email: 'kasir@pos.com', password: 'password123' },
    // CATATAN: Pastikan kredensial ini sudah dimasukkan ke database MySQL Anda.
  ];

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      // Mengirim kredensial ke API backend
      const response = await api.post('/auth/login', { email, password });
      
      // Simpan token dan peran
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('role', response.data.role);
      
      // Redirect berdasarkan peran (Role-based access)
      if (response.data.role === 'admin') {
        navigate('/admin/products');
      } else if (response.data.role === 'kasir') {
        navigate('/kasir/pos');
      }

    } catch (err) {
      // Menampilkan pesan error dari backend
      setError(err.response?.data?.message || 'Login gagal. Cek koneksi server atau kredensial.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">POS System Login</h2>
          <p className="text-gray-600">Masuk ke sistem Point of Sale</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="Masukkan email Anda"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="Masukkan password Anda"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-md transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Masuk
          </button>
        </form>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-800 text-sm text-center">{error}</p>
          </div>
        )}

        {/* Tampilan Daftar Pengguna Contoh */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h4 className="text-lg font-medium text-gray-800 mb-4">Kredensial Cepat (Demo)</h4>
          <div className="overflow-x-auto">
            <table className="w-full table-auto border-collapse border border-gray-200 rounded-md">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Role</th>
                  <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Email</th>
                  <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Password</th>
                </tr>
              </thead>
              <tbody>
                {exampleUsers.map((user, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="border border-gray-200 px-4 py-2 text-sm font-medium text-blue-600">{user.role}</td>
                    <td
                      className="border border-gray-200 px-4 py-2 text-sm text-blue-600 hover:text-blue-800 cursor-pointer transition-colors"
                      onClick={() => setEmail(user.email)}
                    >
                      {user.email}
                    </td>
                    <td
                      className="border border-gray-200 px-4 py-2 text-sm text-blue-600 hover:text-blue-800 cursor-pointer transition-colors"
                      onClick={() => setPassword(user.password)}
                    >
                      {user.password}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500 mt-2">*Klik pada Email/Password untuk mengisi form secara otomatis.</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;