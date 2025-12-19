const express = require('express');
const router = express.Router();
const Goal = require('../models/Goal');
const authMiddleware = require('../middleware/authMiddleware');

// Get all goals for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('collaborators.userId', 'username profile.avatar');
    
    res.json(goals);
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single goal
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      $or: [
        { userId: req.user._id },
        { 'collaborators.userId': req.user._id }
      ]
    })
    .populate('userId', 'username profile.avatar')
    .populate('collaborators.userId', 'username profile.avatar')
    .populate('feedback.userId', 'username profile.avatar');
    
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    
    res.json(goal);
  } catch (error) {
    console.error('Get goal error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new goal
router.post('/', authMiddleware, async (req, res) => {
  try {
    const goalData = {
      ...req.body,
      userId: req.user._id
    };
    
    const goal = new Goal(goalData);
    await goal.save();
    
    res.status(201).json(goal);
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update goal
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    
    // Recalculate progress if milestones were updated
    if (req.body.milestones || req.body.milestones === []) {
      goal.calculateProgress();
      await goal.save();
    }
    
    res.json(goal);
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete goal
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    
    res.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Toggle milestone completion
router.put('/:id/milestones/:milestoneId/toggle', authMiddleware, async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      $or: [
        { userId: req.user._id },
        { 'collaborators.userId': req.user._id, 'collaborators.role': { $in: ['editor', 'mentor'] } }
      ]
    });
    
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    
    const milestone = goal.milestones.id(req.params.milestoneId);
    if (!milestone) {
      return res.status(404).json({ error: 'Milestone not found' });
    }
    
    milestone.completed = !milestone.completed;
    milestone.completedDate = milestone.completed ? new Date() : null;
    
    goal.calculateProgress();
    await goal.save();
    
    res.json({ goal, milestone });
  } catch (error) {
    console.error('Toggle milestone error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add milestone
router.post('/:id/milestones', authMiddleware, async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      $or: [
        { userId: req.user._id },
        { 'collaborators.userId': req.user._id, 'collaborators.role': { $in: ['editor', 'mentor'] } }
      ]
    });
    
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    
    const newMilestone = goal.addMilestone(req.body);
    await goal.save();
    
    res.status(201).json(newMilestone);
  } catch (error) {
    console.error('Add milestone error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get public goals
router.get('/public/explore', async (req, res) => {
  try {
    const goals = await Goal.find({ isPublic: true })
      .populate('userId', 'username profile.avatar profile.bio')
      .sort({ createdAt: -1 })
      .limit(20);
    
    res.json(goals);
  } catch (error) {
    console.error('Get public goals error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;