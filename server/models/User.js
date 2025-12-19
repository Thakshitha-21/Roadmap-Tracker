const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  streak: {
    current: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
    longest: { type: Number, default: 0 }
  },
  badges: [{
    name: String,
    description: String,
    earnedDate: { type: Date, default: Date.now },
    icon: String,
    category: String
  }],
  profile: {
    bio: { type: String, default: '' },
    avatar: { type: String, default: '' },
    skills: [String],
    experienceLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'beginner'
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// FIXED: Simple password hashing that works
userSchema.pre('save', async function() {
  // Only hash if password is modified AND not already hashed
  if (this.isModified('password') && !this.password.startsWith('$2a$')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Update streak method
userSchema.methods.updateStreak = function() {
  const now = new Date();
  const lastUpdated = new Date(this.streak.lastUpdated);
  const diffDays = Math.floor((now - lastUpdated) / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return; // Already updated today
  } else if (diffDays === 1) {
    this.streak.current += 1;
  } else {
    this.streak.current = 1;
  }
  
  this.streak.lastUpdated = now;
  if (this.streak.current > this.streak.longest) {
    this.streak.longest = this.streak.current;
  }
  
  return this.streak.current;
};

const User = mongoose.model('User', userSchema);

module.exports = User;