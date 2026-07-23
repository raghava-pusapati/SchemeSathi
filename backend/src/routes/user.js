/**
 * User profile routes
 */
import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { users } from '../data/users.js';

const router = express.Router();

/**
 * GET /api/user/profile
 * Get user profile
 */
router.get('/profile', authenticate, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt
  });
});

/**
 * PUT /api/user/profile
 * Update user profile
 */
router.put('/profile', authenticate, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { name } = req.body;

  if (name) {
    user.name = name;
  }

  res.json({
    message: 'Profile updated successfully',
    user: {
      id: user.id,
      email: user.email,
      name: user.name
    }
  });
});

export default router;
