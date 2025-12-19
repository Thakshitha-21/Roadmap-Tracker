import React, { useState, useEffect } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  LinearProgress,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Avatar,
  AvatarGroup,
  Stack,
  alpha,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
  IconButton
} from '@mui/material';
import {
  Add as AddIcon,
  TrendingUp as TrendingUpIcon,
  Flag as FlagIcon,
  CalendarToday as CalendarIcon,
  EmojiEvents as BadgeIcon,
  Whatshot as StreakIcon,
  ArrowForward as ArrowForwardIcon,
  CheckCircle as CheckCircleIcon,
  PlayCircle as PlayCircleIcon,
  Edit as EditIcon,
  Settings as SettingsIcon,
  People as PeopleIcon,
  Analytics as AnalyticsIcon,
  Explore as ExploreIcon, // <-- IMPORTANT: Added ExploreIcon
  Download as DownloadIcon,
  Help as HelpIcon,
  Person as PersonIcon,
  Book as BookIcon,
  Launch as LaunchIcon,
  Schedule as ScheduleIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Cell,
  PieChart,
  Pie,
  Legend
} from 'recharts';
import { goalAPI, userAPI } from '../utils/api';
import toast from 'react-hot-toast';

// Professional color palette with light blue theme
const COLORS = {
  primary: '#2563EB',
  primaryLight: '#3B82F6',
  primaryLighter: '#EFF6FF',
  secondary: '#0EA5E9',
  secondaryLight: '#38BDF8',
  secondaryLighter: '#F0F9FF',
  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  info: '#8B5CF6',
  infoLight: '#EDE9FE',
  error: '#EF4444',
  blue50: '#F0F9FF',
  blue100: '#E0F2FE',
  blue200: '#BAE6FD',
  blue300: '#7DD3FC',
  grey50: '#f8fafc',
  grey100: '#f1f5f9',
  grey200: '#e2e8f0',
  grey300: '#cbd5e1',
  grey400: '#94a3b8',
  grey700: '#334155',
  white: '#FFFFFF',
  gradient: 'linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%)',
  gradientLight: 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)'
};

const Dashboard = () => {
  const [goals, setGoals] = useState([]);
  const [stats, setStats] = useState({});
  const [userProfile, setUserProfile] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // State for dialogs and features
  const [newGoalDialog, setNewGoalDialog] = useState(false);
  const [analyticsDialog, setAnalyticsDialog] = useState(false);
  const [exportDialog, setExportDialog] = useState(false);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium',
    targetDate: '',
    progress: 0
  });

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    fetchDashboardData();
    fetchCalendarEvents();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [goalsRes, profileRes] = await Promise.all([
        goalAPI.getAll(),
        userAPI.getProfile()
      ]);
      
      const goalsData = goalsRes.data;
      setGoals(goalsData.slice(0, 4));
      setStats(profileRes.data.stats || {});
      setUserProfile(profileRes.data.user || {});
      
      const activities = generateRecentActivities(goalsData);
      setRecentActivities(activities);
      
      const weeklyProgress = generateWeeklyData();
      setWeeklyData(weeklyProgress);
      
      const categoryProgress = generateCategoryData(goalsData);
      setCategoryData(categoryProgress);
      
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchCalendarEvents = async () => {
    try {
      const events = [
        { id: 1, title: 'Complete React tutorial', date: new Date(Date.now() + 86400000), type: 'goal' },
        { id: 2, title: 'Team meeting', date: new Date(Date.now() + 172800000), type: 'meeting' },
        { id: 3, title: 'Submit project', date: new Date(Date.now() + 259200000), type: 'deadline' },
      ];
      setCalendarEvents(events);
    } catch (error) {
      console.error('Failed to fetch calendar events:', error);
    }
  };

  // Generate recent activities from goals
  const generateRecentActivities = (goals) => {
    const activities = [];
    
    const completedGoals = goals
      .filter(g => g.completed)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 2);
    
    const recentGoals = goals
      .filter(g => !g.completed)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 2);
    
    completedGoals.forEach(goal => {
      const timeDiff = getTimeDifference(goal.updatedAt);
      activities.push({
        title: `Completed: ${goal.title}`,
        description: goal.description || 'Goal completed successfully',
        time: timeDiff,
        icon: <CheckCircleIcon sx={{ color: COLORS.success }} />
      });
    });
    
    recentGoals.forEach(goal => {
      const timeDiff = getTimeDifference(goal.updatedAt);
      activities.push({
        title: `Updated: ${goal.title}`,
        description: `Progress: ${goal.progress}% - ${goal.description || 'Goal updated'}`,
        time: timeDiff,
        icon: <EditIcon sx={{ color: COLORS.primary }} />
      });
    });
    
    return activities.sort((a, b) => {
      const timeA = getTimeInMinutes(a.time);
      const timeB = getTimeInMinutes(b.time);
      return timeA - timeB;
    }).slice(0, 4);
  };

  // Helper to get time difference in readable format
  const getTimeDifference = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffMins < 60) {
      return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    }
  };

  // Helper to convert time string to minutes for sorting
  const getTimeInMinutes = (timeStr) => {
    const match = timeStr.match(/(\d+)\s*(minute|hour|day)s?/);
    if (!match) return 0;
    
    const value = parseInt(match[1]);
    const unit = match[2];
    
    switch(unit) {
      case 'minute':
        return value;
      case 'hour':
        return value * 60;
      case 'day':
        return value * 60 * 24;
      default:
        return 0;
    }
  };

  // Generate weekly data
  const generateWeeklyData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    const dayOfWeek = today.getDay();
    
    return days.map((day, index) => {
      const baseHours = index < 5 ? 3 : 2;
      const randomFactor = 0.5 + Math.random();
      const hours = parseFloat((baseHours * randomFactor).toFixed(1));
      
      return {
        day,
        hours,
        target: 4
      };
    });
  };

  // Generate category data from goals
  const generateCategoryData = (goals) => {
    const categories = {};
    
    goals.forEach(goal => {
      if (!categories[goal.category]) {
        categories[goal.category] = {
          count: 0,
          totalProgress: 0
        };
      }
      categories[goal.category].count++;
      categories[goal.category].totalProgress += goal.progress;
    });
    
    const categoryColors = [COLORS.primary, COLORS.success, COLORS.info, COLORS.warning];
    let colorIndex = 0;
    
    return Object.entries(categories).map(([category, data], index) => {
      const avgProgress = Math.round(data.totalProgress / data.count);
      const color = categoryColors[colorIndex % categoryColors.length];
      colorIndex++;
      
      const displayName = category.length > 8 
        ? category.substring(0, 8) + (category.length > 8 ? '.' : '')
        : category;
      
      return {
        name: displayName,
        value: avgProgress,
        color: color,
        fullName: category
      };
    });
  };

  // Quick Access Items with actual functionality - INCLUDING EXPLORE
  const quickAccessItems = [
    { 
      title: 'New Goal', 
      icon: <AddIcon />, 
      color: COLORS.primary, 
      action: () => setNewGoalDialog(true),
      description: 'Create a new learning goal'
    },
    { 
      title: 'My Goals', 
      icon: <FlagIcon />, 
      color: COLORS.success, 
      action: () => navigate('/goals'),
      description: 'View and manage all your goals'
    },
    { 
      title: 'Settings', 
      icon: <SettingsIcon />, 
      color: COLORS.info, 
      action: () => navigate('/settings'),
      description: 'Account and app settings'
    },
    { 
      title: 'Community', 
      icon: <PeopleIcon />, 
      color: COLORS.primary, 
      action: () => navigate('/community'),
      description: 'Connect with other learners'
    },
    { 
      title: 'Analytics', 
      icon: <AnalyticsIcon />, 
      color: COLORS.success, 
      action: () => setAnalyticsDialog(true),
      description: 'Detailed progress analytics'
    },
    { 
      title: 'Explore', 
      icon: <ExploreIcon />, 
      color: COLORS.info, 
      action: () => navigate('/explore'),
      description: 'Discover new learning paths and resources'
    },
    { 
      title: 'Export Data', 
      icon: <DownloadIcon />, 
      color: COLORS.primary, 
      action: () => handleExportData(),
      description: 'Export your progress data'
    },
    { 
      title: 'Achievements', 
      icon: <BadgeIcon />, 
      color: COLORS.success, 
      action: () => navigate('/achievements'),
      description: 'View earned badges and achievements'
    },
    { 
      title: 'Profile', 
      icon: <PersonIcon />, 
      color: COLORS.info, 
      action: () => navigate('/profile'),
      description: 'View and edit your profile'
    },
    { 
      title: 'Resources', 
      icon: <BookIcon />, 
      color: COLORS.primary, 
      action: () => navigate('/resources'),
      description: 'Learning resources and materials'
    },
    { 
      title: 'Help', 
      icon: <HelpIcon />, 
      color: COLORS.success, 
      action: () => navigate('/help'),
      description: 'Get help and documentation'
    },
    { 
      title: 'Calendar', 
      icon: <CalendarIcon />, 
      color: COLORS.info, 
      action: () => navigate('/calendar'),
      description: 'View your learning schedule'
    }
  ];

  const handleQuickAccess = async (item) => {
    try {
      await item.action();
      showSnackbar(`${item.title} opened successfully`, 'success');
    } catch (error) {
      console.error(`Failed to open ${item.title}:`, error);
      showSnackbar(`Failed to open ${item.title}`, 'error');
    }
  };

  const handleExportData = async () => {
    try {
      setExportDialog(true);
      setTimeout(() => {
        const data = {
          user: userProfile,
          goals: goals,
          stats: stats,
          exportedAt: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `roadmap-tracker-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showSnackbar('Data exported successfully!', 'success');
        setExportDialog(false);
      }, 1500);
    } catch (error) {
      console.error('Export failed:', error);
      showSnackbar('Failed to export data', 'error');
    }
  };

  const handleCreateGoal = async () => {
    try {
      if (!newGoal.title.trim()) {
        showSnackbar('Please enter a goal title', 'error');
        return;
      }

      const goalData = {
        ...newGoal,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        milestones: []
      };

      await goalAPI.create(goalData);
      
      setNewGoal({
        title: '',
        description: '',
        category: '',
        priority: 'medium',
        targetDate: '',
        progress: 0
      });
      
      setNewGoalDialog(false);
      fetchDashboardData();
      showSnackbar('Goal created successfully!', 'success');
    } catch (error) {
      console.error('Failed to create goal:', error);
      showSnackbar('Failed to create goal', 'error');
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Active Roadmaps
  const activeRoadmaps = goals.map(goal => ({
    title: goal.title,
    subtitle: goal.category || 'General',
    description: goal.description || 'No description available',
    progress: goal.progress,
    steps: goal.milestones 
      ? `${goal.milestones.filter(m => m.completed).length}/${goal.milestones.length} steps`
      : '0/0 steps',
    time: getTimeDifference(goal.updatedAt),
    category: goal.category || 'General',
    color: goal.priority === 'high' ? COLORS.error :
           goal.priority === 'medium' ? COLORS.warning :
           goal.priority === 'low' ? COLORS.success : COLORS.primary
  }));

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <Typography>Loading dashboard...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      bgcolor: COLORS.blue50,
      minHeight: '100vh', 
      p: 3,
      backgroundImage: 'radial-gradient(ellipse at top, #F0F9FF 0%, #E0F2FE 100%)'
    }}>
      {/* Welcome Header */}
      <Box sx={{ mb: 4 }}>
        <Typography 
          variant="h4" 
          component="h1" 
          gutterBottom 
          fontWeight="700"
          sx={{ 
            color: COLORS.primary,
            mb: 1
          }}
        >
          Welcome back, {userProfile?.username || 'Learner'}! 👋
        </Typography>
        <Typography variant="body1" sx={{ color: COLORS.grey400 }}>
          Track your progress and continue your learning journey
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              background: COLORS.gradient,
              color: COLORS.white,
              boxShadow: '0 4px 20px rgba(37, 99, 235, 0.2)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 24px rgba(37, 99, 235, 0.3)'
              }
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h3" fontWeight="800">
                  {stats.streak || 0}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9, fontWeight: 500 }}>
                  Day Streak
                </Typography>
              </Box>
              <Box sx={{
                width: 48,
                height: 48,
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(255, 255, 255, 0.2)'
              }}>
                <StreakIcon sx={{ fontSize: 28 }} />
              </Box>
            </Box>
            <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mt: 1, fontWeight: 500 }}>
              {stats.longestStreak ? `🔥 Longest: ${stats.longestStreak} days` : 'Start your streak!'}
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: COLORS.white,
              border: `1px solid ${COLORS.blue200}`,
              boxShadow: '0 4px 12px rgba(14, 165, 233, 0.1)',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 24px rgba(14, 165, 233, 0.15)',
                borderColor: COLORS.primary
              }
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h3" fontWeight="700" sx={{ color: COLORS.grey700 }}>
                  {goals.length}
                </Typography>
                <Typography variant="body2" sx={{ color: COLORS.grey400, fontWeight: 500 }}>
                  Active Goals
                </Typography>
              </Box>
              <Box sx={{
                width: 48,
                height: 48,
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: COLORS.primaryLighter
              }}>
                <FlagIcon sx={{ fontSize: 28, color: COLORS.primary }} />
              </Box>
            </Box>
            <Typography variant="caption" sx={{ color: COLORS.grey400, display: 'block', mt: 1, fontWeight: 500 }}>
              {goals.filter(g => g.completed).length} completed
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: COLORS.white,
              border: `1px solid ${COLORS.blue200}`,
              boxShadow: '0 4px 12px rgba(14, 165, 233, 0.1)',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 24px rgba(16, 185, 129, 0.15)',
                borderColor: COLORS.success
              }
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h3" fontWeight="700" sx={{ color: COLORS.grey700 }}>
                  {goals.length > 0 ? Math.round(goals.reduce((acc, goal) => acc + goal.progress, 0) / goals.length) : 0}%
                </Typography>
                <Typography variant="body2" sx={{ color: COLORS.grey400, fontWeight: 500 }}>
                  Avg Progress
                </Typography>
              </Box>
              <Box sx={{
                width: 48,
                height: 48,
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: COLORS.successLight
              }}>
                <TrendingUpIcon sx={{ fontSize: 28, color: COLORS.success }} />
              </Box>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={goals.length > 0 ? Math.round(goals.reduce((acc, goal) => acc + goal.progress, 0) / goals.length) : 0} 
              sx={{ 
                mt: 2, 
                height: 6, 
                borderRadius: 3,
                bgcolor: COLORS.blue100,
                '& .MuiLinearProgress-bar': {
                  background: COLORS.gradient,
                  borderRadius: 3
                }
              }}
            />
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: COLORS.white,
              border: `1px solid ${COLORS.blue200}`,
              boxShadow: '0 4px 12px rgba(14, 165, 233, 0.1)',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 24px rgba(245, 158, 11, 0.15)',
                borderColor: COLORS.warning
              }
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h3" fontWeight="700" sx={{ color: COLORS.grey700 }}>
                  {userProfile?.badges?.length || 0}
                </Typography>
                <Typography variant="body2" sx={{ color: COLORS.grey400, fontWeight: 500 }}>
                  Badges Earned
                </Typography>
              </Box>
              <Box sx={{
                width: 48,
                height: 48,
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: COLORS.warningLight
              }}>
                <BadgeIcon sx={{ fontSize: 28, color: COLORS.warning }} />
              </Box>
            </Box>
            <AvatarGroup max={3} sx={{ mt: 1, justifyContent: 'flex-start' }}>
              {[...Array(Math.min(3, userProfile?.badges?.length || 0))].map((_, index) => (
                <Avatar 
                  key={index} 
                  sx={{ 
                    width: 32, 
                    height: 32, 
                    background: COLORS.gradient,
                    border: `2px solid ${COLORS.white}`,
                    boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)'
                  }}
                >
                  🏆
                </Avatar>
              ))}
            </AvatarGroup>
          </Paper>
        </Grid>
      </Grid>

      {/* Main Content Grid */}
      <Grid container spacing={3}>
        {/* Recent Activity */}
        <Grid item xs={12} lg={4}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: COLORS.white,
              border: `1px solid ${COLORS.blue200}`,
              height: '100%',
              boxShadow: '0 4px 12px rgba(14, 165, 233, 0.08)',
              transition: 'all 0.2s ease',
              '&:hover': {
                boxShadow: '0 8px 24px rgba(14, 165, 233, 0.12)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" fontWeight="600" sx={{ color: COLORS.grey700 }}>
                Recent Activity
              </Typography>
              <Button
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate('/goals')}
                sx={{ 
                  textTransform: 'none',
                  color: COLORS.primary,
                  fontWeight: 500,
                  '&:hover': {
                    bgcolor: COLORS.primaryLighter
                  }
                }}
              >
                View All
              </Button>
            </Box>

            {recentActivities.length > 0 ? (
              <List sx={{ width: '100%' }}>
                {recentActivities.map((activity, index) => (
                  <React.Fragment key={index}>
                    <ListItem 
                      alignItems="flex-start" 
                      sx={{ 
                        px: 0, 
                        py: 2,
                        borderRadius: 2,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          bgcolor: COLORS.blue50,
                          px: 2,
                          mx: -2
                        }
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        <Box sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: `${activity.icon.props.color}15`
                        }}>
                          {activity.icon}
                        </Box>
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Typography variant="subtitle2" fontWeight="600" sx={{ color: COLORS.grey700 }}>
                            {activity.title}
                          </Typography>
                        }
                        secondary={
                          <React.Fragment>
                            <Typography component="span" variant="body2" sx={{ color: COLORS.grey400, display: 'block' }}>
                              {activity.description}
                            </Typography>
                            <Typography component="span" variant="caption" sx={{ color: COLORS.grey400, display: 'block', mt: 0.5 }}>
                              <ScheduleIcon sx={{ fontSize: 12, verticalAlign: 'middle', mr: 0.5 }} />
                              {activity.time}
                            </Typography>
                          </React.Fragment>
                        }
                      />
                    </ListItem>
                    {index < recentActivities.length - 1 && (
                      <Divider component="li" sx={{ borderColor: COLORS.blue200 }} />
                    )}
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <CheckCircleIcon sx={{ fontSize: 48, color: COLORS.grey300, mb: 2 }} />
                <Typography variant="body2" sx={{ color: COLORS.grey400 }}>
                  No recent activity yet
                </Typography>
                <Button
                  variant="contained"
                  sx={{ mt: 2, background: COLORS.gradient }}
                  onClick={() => setNewGoalDialog(true)}
                >
                  Create Your First Goal
                </Button>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Active Goals */}
        <Grid item xs={12} lg={4}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: COLORS.white,
              border: `1px solid ${COLORS.blue200}`,
              height: '100%',
              boxShadow: '0 4px 12px rgba(14, 165, 233, 0.08)',
              transition: 'all 0.2s ease',
              '&:hover': {
                boxShadow: '0 8px 24px rgba(14, 165, 233, 0.12)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" fontWeight="600" sx={{ color: COLORS.grey700 }}>
                Active Goals
              </Typography>
              <Button
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate('/goals')}
                sx={{ 
                  textTransform: 'none',
                  color: COLORS.primary,
                  fontWeight: 500,
                  '&:hover': {
                    bgcolor: COLORS.primaryLighter
                  }
                }}
              >
                View All
              </Button>
            </Box>

            {activeRoadmaps.length > 0 ? (
              <Stack spacing={2}>
                {activeRoadmaps.map((roadmap, index) => (
                  <Card 
                    key={index} 
                    variant="outlined" 
                    sx={{ 
                      borderRadius: 2,
                      border: `1px solid ${COLORS.blue200}`,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        borderColor: roadmap.color,
                        boxShadow: `0 8px 24px ${alpha(roadmap.color, 0.15)}`
                      }
                    }}
                  >
                    <CardContent sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Box>
                          <Typography variant="subtitle1" fontWeight="600" sx={{ color: COLORS.grey700 }}>
                            {roadmap.title}
                          </Typography>
                          <Typography variant="caption" sx={{ color: roadmap.color, fontWeight: 500 }}>
                            {roadmap.subtitle}
                          </Typography>
                        </Box>
                        <Chip 
                          label={roadmap.category} 
                          size="small" 
                          sx={{ 
                            bgcolor: `${roadmap.color}15`,
                            color: roadmap.color,
                            fontWeight: 500,
                            height: 24,
                            border: `1px solid ${alpha(roadmap.color, 0.2)}`
                          }}
                        />
                      </Box>
                      
                      <Typography variant="body2" sx={{ color: COLORS.grey400, mb: 2, fontSize: '0.875rem' }}>
                        {roadmap.description}
                      </Typography>
                      
                      <Box sx={{ mb: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                          <Typography variant="caption" sx={{ color: COLORS.grey400, fontWeight: 500 }}>
                            Progress • {roadmap.steps}
                          </Typography>
                          <Typography variant="caption" fontWeight="600" sx={{ color: roadmap.color }}>
                            {roadmap.progress}%
                          </Typography>
                        </Box>
                        <LinearProgress 
                          variant="determinate" 
                          value={roadmap.progress} 
                          sx={{ 
                            height: 8, 
                            borderRadius: 4,
                            bgcolor: COLORS.blue100,
                            '& .MuiLinearProgress-bar': {
                              background: `linear-gradient(90deg, ${roadmap.color} 0%, ${alpha(roadmap.color, 0.7)} 100%)`,
                              borderRadius: 4
                            }
                          }}
                        />
                      </Box>
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                        <Typography variant="caption" sx={{ color: COLORS.grey400, display: 'flex', alignItems: 'center' }}>
                          <ScheduleIcon sx={{ fontSize: 12, mr: 0.5 }} />
                          {roadmap.time}
                        </Typography>
                        <Box>
                          <Button 
                            size="small"
                            onClick={() => navigate(`/goals/${goals[index]?._id}`)}
                            sx={{ 
                              mr: 1, 
                              color: COLORS.grey400,
                              '&:hover': {
                                color: COLORS.primary,
                                bgcolor: COLORS.primaryLighter
                              }
                            }}
                          >
                            <EditIcon fontSize="small" sx={{ mr: 0.5 }} />
                            Edit
                          </Button>
                          <Button 
                            size="small" 
                            variant="contained"
                            onClick={() => navigate(`/goals/${goals[index]?._id}`)}
                            sx={{ 
                              background: COLORS.gradient,
                              '&:hover': {
                                background: COLORS.gradient,
                                opacity: 0.9
                              }
                            }}
                          >
                            Continue
                          </Button>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <FlagIcon sx={{ fontSize: 48, color: COLORS.grey300, mb: 2 }} />
                <Typography variant="body2" sx={{ color: COLORS.grey400 }}>
                  No active goals yet
                </Typography>
                <Button
                  variant="contained"
                  sx={{ mt: 2, background: COLORS.gradient }}
                  onClick={() => setNewGoalDialog(true)}
                >
                  Create Your First Goal
                </Button>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Right Column - Quick Access & Charts */}
        <Grid item xs={12} lg={4}>
          <Grid container spacing={3}>
            {/* Quick Access Grid */}
            <Grid item xs={12}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: COLORS.white,
                  border: `1px solid ${COLORS.blue200}`,
                  boxShadow: '0 4px 12px rgba(14, 165, 233, 0.08)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    boxShadow: '0 8px 24px rgba(14, 165, 233, 0.12)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                <Typography variant="h6" fontWeight="600" sx={{ color: COLORS.grey700, mb: 3 }}>
                  Quick Access
                </Typography>
                
                <Grid container spacing={1.5}>
                  {quickAccessItems.map((item, index) => (
                    <Grid item xs={4} key={index}>
                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={() => handleQuickAccess(item)}
                        title={item.description}
                        sx={{
                          height: 72,
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textAlign: 'center',
                          p: 1.5,
                          borderRadius: 2,
                          borderColor: COLORS.blue200,
                          bgcolor: COLORS.blue50,
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            borderColor: item.color,
                            bgcolor: `${item.color}08`,
                            transform: 'translateY(-4px)',
                            boxShadow: `0 6px 16px ${alpha(item.color, 0.15)}`
                          }
                        }}
                      >
                        <Box sx={{ 
                          color: item.color, 
                          mb: 0.5,
                          '& svg': {
                            fontSize: '1.25rem'
                          }
                        }}>
                          {item.icon}
                        </Box>
                        <Typography variant="caption" sx={{ 
                          fontSize: '0.7rem', 
                          lineHeight: 1.2, 
                          color: COLORS.grey700,
                          fontWeight: 500 
                        }}>
                          {item.title}
                        </Typography>
                      </Button>
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            </Grid>

            {/* Weekly Progress Chart */}
            <Grid item xs={12}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: COLORS.white,
                  border: `1px solid ${COLORS.blue200}`,
                  boxShadow: '0 4px 12px rgba(14, 165, 233, 0.08)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    boxShadow: '0 8px 24px rgba(14, 165, 233, 0.12)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                <Typography variant="h6" fontWeight="600" sx={{ color: COLORS.grey700, mb: 3 }}>
                  Weekly Progress
                </Typography>
                {weeklyData.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={weeklyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.blue200} />
                        <XAxis 
                          dataKey="day" 
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: COLORS.grey400, fontSize: 12 }}
                        />
                        <YAxis 
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: COLORS.grey400, fontSize: 12 }}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            borderRadius: 8,
                            border: `1px solid ${COLORS.blue200}`,
                            background: COLORS.white,
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                          }}
                        />
                        <Bar 
                          dataKey="hours" 
                          fill="url(#colorGradient)"
                          radius={[4, 4, 0, 0]}
                        />
                        <defs>
                          <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={COLORS.primary} />
                            <stop offset="100%" stopColor={COLORS.secondary} />
                          </linearGradient>
                        </defs>
                      </BarChart>
                    </ResponsiveContainer>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                      <Typography variant="caption" sx={{ color: COLORS.grey400 }}>
                        Target: 4 hrs/day
                      </Typography>
                      <Typography variant="caption" sx={{ color: COLORS.primary, fontWeight: 500 }}>
                        Total: {weeklyData.reduce((sum, day) => sum + day.hours, 0).toFixed(1)} hrs
                      </Typography>
                    </Box>
                  </>
                ) : (
                  <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography variant="body2" sx={{ color: COLORS.grey400 }}>
                      No weekly data available
                    </Typography>
                  </Box>
                )}
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      {/* Category Progress */}
      <Grid container spacing={3} sx={{ mt: 3 }}>
        <Grid item xs={12}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: COLORS.white,
              border: `1px solid ${COLORS.blue200}`,
              boxShadow: '0 4px 12px rgba(14, 165, 233, 0.08)',
              transition: 'all 0.2s ease',
              '&:hover': {
                boxShadow: '0 8px 24px rgba(14, 165, 233, 0.12)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            <Typography variant="h6" fontWeight="600" sx={{ color: COLORS.grey700, mb: 3 }}>
              Progress by Category
            </Typography>
            {categoryData.length > 0 ? (
              <Grid container spacing={3}>
                {categoryData.map((category, index) => (
                  <Grid item xs={6} sm={3} key={index}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Box
                        sx={{
                          width: 120,
                          height: 120,
                          margin: '0 auto 16px',
                          position: 'relative',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <svg width="120" height="120" viewBox="0 0 120 120">
                          <circle
                            cx="60"
                            cy="60"
                            r="54"
                            fill="none"
                            stroke={COLORS.blue200}
                            strokeWidth="12"
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r="54"
                            fill="none"
                            stroke={category.color}
                            strokeWidth="12"
                            strokeDasharray={`${category.value * 3.39} 340`}
                            strokeLinecap="round"
                            transform="rotate(-90 60 60)"
                          />
                        </svg>
                        <Typography
                          variant="h4"
                          fontWeight="700"
                          sx={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            color: COLORS.grey700
                          }}
                        >
                          {category.value}%
                        </Typography>
                      </Box>
                      <Typography variant="subtitle2" fontWeight="600" sx={{ color: COLORS.grey700, mb: 0.5 }}>
                        {category.fullName || category.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: COLORS.grey400 }}>
                        Average Progress
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body2" sx={{ color: COLORS.grey400 }}>
                  No category data available. Create goals with different categories.
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* New Goal Dialog */}
      <Dialog open={newGoalDialog} onClose={() => setNewGoalDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" fontWeight="600">
              Create New Goal
            </Typography>
            <IconButton onClick={() => setNewGoalDialog(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Goal Title"
              fullWidth
              value={newGoal.title}
              onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
              required
              placeholder="e.g., Learn React Advanced Concepts"
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={2}
              value={newGoal.description}
              onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
              placeholder="Brief description of your goal"
            />
            <TextField
              label="Category"
              fullWidth
              value={newGoal.category}
              onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
              placeholder="e.g., Web Development, Career, Health"
            />
            <FormControl fullWidth>
              <InputLabel>Priority</InputLabel>
              <Select
                value={newGoal.priority}
                onChange={(e) => setNewGoal({ ...newGoal, priority: e.target.value })}
                label="Priority"
              >
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Target Date"
              type="date"
              fullWidth
              value={newGoal.targetDate}
              onChange={(e) => setNewGoal({ ...newGoal, targetDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewGoalDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleCreateGoal} 
            variant="contained" 
            sx={{ background: COLORS.gradient }}
          >
            Create Goal
          </Button>
        </DialogActions>
      </Dialog>

      {/* Export Dialog */}
      <Dialog open={exportDialog} onClose={() => setExportDialog(false)}>
        <DialogTitle>Exporting Data</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" alignItems="center" py={3}>
            <DownloadIcon sx={{ fontSize: 48, color: COLORS.primary, mb: 2 }} />
            <Typography>Preparing your data for export...</Typography>
            <LinearProgress sx={{ width: '100%', mt: 2 }} />
          </Box>
        </DialogContent>
      </Dialog>

      {/* Analytics Dialog */}
      <Dialog open={analyticsDialog} onClose={() => setAnalyticsDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" fontWeight="600">
              Progress Analytics
            </Typography>
            <IconButton onClick={() => setAnalyticsDialog(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                Goal Completion Rate
              </Typography>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLORS.blue200} />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="hours" stroke={COLORS.primary} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                Goals by Priority
              </Typography>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'High', value: goals.filter(g => g.priority === 'high').length },
                      { name: 'Medium', value: goals.filter(g => g.priority === 'medium').length },
                      { name: 'Low', value: goals.filter(g => g.priority === 'low').length }
                    ]}
                    cx="50%"
                    cy="50%"
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                    label
                  >
                    <Cell fill={COLORS.error} />
                    <Cell fill={COLORS.warning} />
                    <Cell fill={COLORS.success} />
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                Performance Metrics
              </Typography>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Average Progress
                  </Typography>
                  <Typography variant="h4">
                    {goals.length > 0 ? Math.round(goals.reduce((acc, goal) => acc + goal.progress, 0) / goals.length) : 0}%
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Completion Rate
                  </Typography>
                  <Typography variant="h4">
                    {goals.length > 0 ? Math.round((goals.filter(g => g.completed).length / goals.length) * 100) : 0}%
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Active Goals
                  </Typography>
                  <Typography variant="h4">
                    {goals.filter(g => !g.completed).length}
                  </Typography>
                </Box>
              </Stack>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAnalyticsDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar 
        open={snackbar.open} 
        autoHideDuration={3000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Dashboard;