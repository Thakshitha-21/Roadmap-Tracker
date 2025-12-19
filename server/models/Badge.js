const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: '🏆'
  },
  category: {
    type: String,
    enum: ['streak', 'completion', 'collaboration', 'speed', 'quality'],
    default: 'completion'
  },
  requirement: {
    type: {
      type: String,
      enum: ['streak_days', 'goals_completed', 'milestones_completed', 'collaborations'],
      required: true
    },
    value: {
      type: Number,
      required: true
    }
  },
  rarity: {
    type: String,
    enum: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
    default: 'common'
  },
  xpReward: {
    type: Number,
    default: 10
  }
}, {
  timestamps: true
});

const Badge = mongoose.model('Badge', badgeSchema);

module.exports = Badge;