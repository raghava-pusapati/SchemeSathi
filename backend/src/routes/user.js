/**
 * User profile routes
 */
import express from 'express';
import { authenticate } from '../middleware/auth.js';
import User from '../models/User.js';
import { users } from '../data/users.js'; // Fallback for in-memory mode

const router = express.Router();

/**
 * GET /api/user/profile
 * Get user profile
 */
router.get('/profile', authenticate, async (req, res) => {
  try {
    // Try MongoDB first
    if (User.db && User.db.readyState === 1) {
      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.json({
        id: user._id,
        email: user.email,
        name: user.name,
        profile: user.profile || {},
        createdAt: user.createdAt
      });
    }

    // Fallback to in-memory storage
    const user = users.find(u => u.id === req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      profile: user.profile || {},
      createdAt: user.createdAt
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

/**
 * PUT /api/user/profile
 * Update user profile with demographic details
 */
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { name, profile } = req.body;

    // Try MongoDB first
    if (User.db && User.db.readyState === 1) {
      const updateData = {};
      if (name) updateData.name = name;
      if (profile) updateData.profile = profile;
      updateData.updatedAt = new Date();

      const user = await User.findByIdAndUpdate(
        req.user.userId,
        updateData,
        { new: true, runValidators: true }
      );

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.json({
        message: 'Profile updated successfully',
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          profile: user.profile
        }
      });
    }

    // Fallback to in-memory storage
    const user = users.find(u => u.id === req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (name) user.name = name;
    if (profile) {
      user.profile = { ...user.profile, ...profile };
    }

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        profile: user.profile
      }
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;
