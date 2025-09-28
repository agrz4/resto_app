// Middleware untuk melindungi rute yang memerlukan autentikasi (Demo version tanpa JWT)
const protect = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]; // Bearer token

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  // Untuk demo, asumsikan token valid dan set user dummy
  // Dalam produksi, verifikasi JWT
  req.user = { user_id: 1, role: 'admin' }; // Dummy user
  next();
};

module.exports = { protect };