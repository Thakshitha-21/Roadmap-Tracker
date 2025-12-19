const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Goal = require('../models/Goal');
const authMiddleware = require('../middleware/authMiddleware');

// Get user profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get user's goals statistics
    const goals = await Goal.find({ userId: req.user._id });
    const completedGoals = goals.filter(g => g.completed).length;
    const totalMilestones = goals.reduce((sum, goal) => sum + goal.milestones.length, 0);
    const completedMilestones = goals.reduce((sum, goal) => 
      sum + goal.milestones.filter(m => m.completed).length, 0
    );
    
    const stats = {
      totalGoals: goals.length,
      completedGoals,
      totalMilestones,
      completedMilestones,
      completionRate: goals.length > 0 ? Math.round((completedGoals / goals.length) * 100) : 0,
      avgProgress: goals.length > 0 ? 
        Math.round(goals.reduce((sum, goal) => sum + goal.progress, 0) / goals.length) : 0
    };
    
    res.json({ user, stats });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update user profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const updates = req.body;
    
    // Don't allow password update via this route
    if (updates.password) {
      delete updates.password;
    }
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');
    
    res.json(user);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update streak manually
router.put('/streak/update', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const currentStreak = user.updateStreak();
    await user.save();
    
    res.json({ 
      streak: user.streak,
      message: `Streak updated to ${currentStreak} days`
    });
  } catch (error) {
    console.error('Update streak error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's badges
router.get('/badges', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('badges');
    
    // Check and award badges based on achievements
    const goals = await Goal.find({ userId: req.user._id });
    const completedGoals = goals.filter(g => g.completed).length;
    
    let badgesToAdd = [];
    
    // First goal badge
    if (completedGoals >= 1 && !user.badges.some(b => b.name === 'First Step')) {
      badgesToAdd.push({
        name: 'First Step',
        description: 'Completed your first goal',
        icon: '🚀',
        category: 'completion'
      });
    }
    
    // Five goals badge
    if (completedGoals >= 5 && !user.badges.some(b => b.name === 'Goal Getter')) {
      badgesToAdd.push({
        name: 'Goal Getter',
        description: 'Completed 5 goals',
        icon: '🎯',
        category: 'completion'
      });
    }
    
    // Streak badges
    if (user.streak.current >= 7 && !user.badges.some(b => b.name === 'Weekly Warrior')) {
      badgesToAdd.push({
        name: 'Weekly Warrior',
        description: '7-day streak',
        icon: '🔥',
        category: 'streak'
      });
    }
    
    // Add new badges
    if (badgesToAdd.length > 0) {
      user.badges.push(...badgesToAdd);
      await user.save();
    }
    
    res.json(user.badges);
  } catch (error) {
    console.error('Get badges error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Search users for collaboration
router.get('/search', authMiddleware, async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query || query.length < 2) {
      return res.json([]);
    }
    
    const users = await User.find({
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { 'profile.skills': { $regex: query, $options: 'i' } }
      ],
      _id: { $ne: req.user._id }
    })
    .select('username email profile.avatar profile.bio profile.skills profile.experienceLevel')
    .limit(10);
    
    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;