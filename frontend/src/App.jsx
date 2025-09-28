  // App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/Auth/LoginPage';
import POSPage from './pages/Kasir/Page';
import KasirOrderPage from './pages/Kasir/OrderPage';
import ProductManagement from './pages/Admin/POSPage';
import OrderPage from './pages/Admin/OrderPage';

// Komponen untuk melindungi rute berdasarkan peran
const ProtectedRoute = ({ element: Element, allowedRoles }) => {
  const role = localStorage.getItem('role');
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }
  if (role && !allowedRoles.includes(role)) {
    return <div>Akses Ditolak (403 Forbidden)</div>;
  }

  return <Element />;
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        {/* Rute Kasir */}
        <Route
          path="/kasir/pos"
          element={<ProtectedRoute element={POSPage} allowedRoles={['kasir', 'admin']} />}
        />
        <Route
          path="/kasir/orders"
          element={<ProtectedRoute element={KasirOrderPage} allowedRoles={['kasir', 'admin']} />}
        />
        
        {/* Rute Admin */}
        <Route
          path="/admin/products"
          element={<ProtectedRoute element={ProductManagement} allowedRoles={['admin']} />}
        />
        <Route
          path="/admin/orders"
          element={<ProtectedRoute element={OrderPage} allowedRoles={['admin']} />}
        />
        {/* Tambahkan rute Admin lainnya: /admin/reports, /admin/users */}
        
        {/* Redirect default ke Login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Rute 404 sederhana */}
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </Router>
  );
};

export default App;