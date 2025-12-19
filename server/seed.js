const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Goal = require('./models/Goal');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
const envPath = path.resolve(__dirname, '.env');
dotenv.config({ path: envPath });

const categories = ['frontend', 'backend', 'fullstack', 'devops', 'data-science', 'mobile', 'ai-ml', 'cybersecurity', 'cloud'];
const priorities = ['low', 'medium', 'high'];

const sampleMilestones = [
  {
    title: 'Learn basics',
    description: 'Complete introductory tutorials',
    completed: true,
    order: 0
  },
  {
    title: 'Build small project',
    description: 'Create a simple application',
    completed: true,
    order: 1
  },
  {
    title: 'Advanced concepts',
    description: 'Study advanced topics and patterns',
    completed: false,
    order: 2
  },
  {
    title: 'Final project',
    description: 'Build a complete application',
    completed: false,
    order: 3
  }
];

const sampleGoals = [
  {
    title: 'Master React',
    description: 'Become proficient in React and its ecosystem',
    category: 'frontend',
    priority: 'high'
  },
  {
    title: 'Learn Node.js Backend',
    description: 'Build scalable backend services with Node.js',
    category: 'backend',
    priority: 'medium'
  },
  {
    title: 'AWS Certification',
    description: 'Prepare for AWS Solutions Architect exam',
    category: 'cloud',
    priority: 'high'
  },
  {
    title: 'Data Science Fundamentals',
    description: 'Learn Python, pandas, and machine learning basics',
    category: 'data-science',
    priority: 'medium'
  }
];

async function seedDatabase() {
  try {
    console.log('MONGODB_URI:', process.env.MONGODB_URI);
    
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in .env file');
    }
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to database for seeding');

    // Clear existing data
    await User.deleteMany({});
    await Goal.deleteMany({});
    console.log('Cleared existing data');

    // Create demo user with pre-hashed password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('demo123', salt);
    
    const demoUser = new User({
      username: 'demo',
      email: 'demo@example.com',
      password: hashedPassword,
      streak: {
        current: 7,
        lastUpdated: new Date(),
        longest: 14
      },
      badges: [
        {
          name: 'First Step',
          description: 'Completed your first goal',
          icon: '🚀',
          category: 'completion'
        },
        {
          name: 'Weekly Warrior',
          description: '7-day streak',
          icon: '🔥',
          category: 'streak'
        }
      ],
      profile: {
        bio: 'Passionate learner on a journey to master full-stack development.',
        skills: ['JavaScript', 'React', 'Node.js', 'Python'],
        experienceLevel: 'intermediate'
      }
    });

    await demoUser.save();
    console.log('Demo user created:', demoUser.username);

    // Create sample goals
    const goals = await Promise.all(
      sampleGoals.map(async (goalData, index) => {
        const goal = new Goal({
          userId: demoUser._id,
          ...goalData,
          milestones: sampleMilestones.map((milestone, i) => ({
            ...milestone,
            completed: i < 2 // First two milestones completed
          })),
          progress: 50,
          tags: ['learning', 'development', 'tech'],
          startDate: new Date(Date.now() - (index * 7 * 24 * 60 * 60 * 1000)), // Stagger start dates
          targetDate: new Date(Date.now() + (30 * 24 * 60 * 60 * 1000)), // 30 days from now
          isPublic: true
        });

        goal.calculateProgress();
        return await goal.save();
      })
    );

    console.log(`Created ${goals.length} sample goals`);
    console.log('Database seeded successfully!');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();