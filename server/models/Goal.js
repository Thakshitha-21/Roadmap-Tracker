const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  completed: {
    type: Boolean,
    default: false
  },
  completedDate: {
    type: Date
  },
  deadline: {
    type: Date
  },
  order: {
    type: Number,
    required: true
  },
  resources: [{
    title: String,
    url: String,
    type: {
      type: String,
      enum: ['article', 'video', 'course', 'book', 'documentation']
    }
  }],
  notes: [{
    content: String,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

const goalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    enum: [
      'frontend', 
      'backend', 
      'fullstack', 
      'devops', 
      'data-science', 
      'mobile', 
      'ai-ml', 
      'cybersecurity',
      'cloud',
      'other'
    ],
    default: 'other'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  milestones: [milestoneSchema],
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  completed: {
    type: Boolean,
    default: false
  },
  completedDate: {
    type: Date
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  targetDate: {
    type: Date
  },
  tags: [{
    type: String,
    trim: true
  }],
  color: {
    type: String,
    default: '#3B82F6'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  collaborators: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['viewer', 'editor', 'mentor'],
      default: 'viewer'
    },
    invitedAt: {
      type: Date,
      default: Date.now
    }
  }],
  feedback: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    comment: String,
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Calculate progress based on completed milestones
goalSchema.methods.calculateProgress = function() {
  if (this.milestones.length === 0) {
    this.progress = 0;
    return 0;
  }
  
  const completedMilestones = this.milestones.filter(m => m.completed).length;
  this.progress = Math.round((completedMilestones / this.milestones.length) * 100);
  
  // Update completion status
  if (this.progress === 100 && !this.completed) {
    this.completed = true;
    this.completedDate = new Date();
  } else if (this.progress < 100 && this.completed) {
    this.completed = false;
    this.completedDate = null;
  }
  
  return this.progress;
};

// Add milestone with automatic ordering
goalSchema.methods.addMilestone = function(milestoneData) {
  const order = this.milestones.length;
  this.milestones.push({ ...milestoneData, order });
  this.calculateProgress();
  return this.milestones[this.milestones.length - 1];
};

const Goal = mongoose.model('Goal', goalSchema);

module.exports = Goal;