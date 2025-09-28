const express = require('express');
const db = require('../config/db');
const router = express.Router();

// LOGIN Route (Demo version)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Untuk demo, hardcode users
    const demoUsers = [
      { user_id: 1, name: 'Admin User', email: 'admin@pos.com', password: 'password123', role: 'admin' },
      { user_id: 2, name: 'Kasir User', email: 'kasir@pos.com', password: 'password123', role: 'kasir' }
    ];

    const user = demoUsers.find(u => u.email === email && u.password === password);

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Dummy token
    const token = 'demo_token_' + user.role;

    res.status(200).json({
      message: 'Login successful',
      token,
      role: user.role,
      user: { id: user.user_id, name: user.name, email: user.email }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

module.exports = router;