import React, { useState, useEffect } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Tooltip,
  ToggleButton,
  ToggleButtonGroup,
  LinearProgress,
  alpha
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  GridView as GridViewIcon,
  ViewList as ViewListIcon,
  Sort as SortIcon,
  Download as DownloadIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  AccessTime as AccessTimeIcon
} from '@mui/icons-material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { goalAPI } from '../utils/api';
import GoalCard from '../components/GoalCard';
import toast from 'react-hot-toast';

// Light blue color palette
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
  blue50: '#F0F9FF',
  blue100: '#E0F2FE',
  blue200: '#BAE6FD',
  blue300: '#7DD3FC',
  grey100: '#f1f5f9',
  grey200: '#e2e8f0',
  grey300: '#cbd5e1',
  grey400: '#94a3b8',
  grey700: '#334155',
  white: '#FFFFFF',
  gradient: 'linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%)'
};

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [filteredGoals, setFilteredGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    fetchGoals();
    
    const params = new URLSearchParams(location.search);
    const searchQuery = params.get('search');
    if (searchQuery) {
      setSearchTerm(searchQuery);
    }
  }, [location]);

  useEffect(() => {
    filterAndSortGoals();
  }, [goals, searchTerm, categoryFilter, statusFilter, sortBy]);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const response = await goalAPI.getAll();
      setGoals(response.data);
    } catch (error) {
      console.error('Failed to fetch goals:', error);
      toast.error('Failed to load goals');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortGoals = () => {
    let filtered = [...goals];

    if (searchTerm) {
      filtered = filtered.filter(goal =>
        goal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        goal.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        goal.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(goal => goal.category === categoryFilter);
    }

    if (statusFilter === 'completed') {
      filtered = filtered.filter(goal => goal.completed);
    } else if (statusFilter === 'active') {
      filtered = filtered.filter(goal => !goal.completed);
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'created':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'progress':
          return b.progress - a.progress;
        case 'deadline':
          if (!a.targetDate) return 1;
          if (!b.targetDate) return -1;
          return new Date(a.targetDate) - new Date(b.targetDate);
        case 'priority':
          const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        default:
          return 0;
      }
    });

    setFilteredGoals(filtered);
  };

  const handleDeleteGoal = async (goalId) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
      try {
        await goalAPI.delete(goalId);
        setGoals(goals.filter(goal => goal._id !== goalId));
        toast.success('Goal deleted successfully');
      } catch (error) {
        console.error('Failed to delete goal:', error);
        toast.error('Failed to delete goal');
      }
    }
  };

  const handleToggleComplete = async (goalId, completed) => {
    try {
      await goalAPI.update(goalId, { completed });
      setGoals(goals.map(goal => 
        goal._id === goalId ? { ...goal, completed } : goal
      ));
      toast.success(`Goal marked as ${completed ? 'completed' : 'incomplete'}`);
    } catch (error) {
      console.error('Failed to update goal:', error);
      toast.error('Failed to update goal');
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(goals, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `goals-export-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    toast.success('Goals exported successfully');
  };

  const getStats = () => {
    const total = goals.length;
    const completed = goals.filter(g => g.completed).length;
    const active = total - completed;
    const avgProgress = goals.length > 0 
      ? Math.round(goals.reduce((sum, goal) => sum + goal.progress, 0) / goals.length)
      : 0;

    return { total, completed, active, avgProgress };
  };

  const stats = getStats();
  const categories = [...new Set(goals.map(g => g.category))];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <Typography>Loading goals...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      bgcolor: COLORS.blue50,
      minHeight: '100vh',
      p: 3
    }}>
      {/* Header Section */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography 
            variant="h4" 
            component="h1" 
            fontWeight="700"
            sx={{ color: COLORS.primary }}
          >
            My Learning Goals
          </Typography>
          <Button
            variant="contained"
            component={Link}
            to="/goals/new"
            startIcon={<AddIcon />}
            sx={{
              background: COLORS.gradient,
              '&:hover': {
                background: COLORS.gradient,
                opacity: 0.9
              }
            }}
          >
            New Goal
          </Button>
        </Box>
        <Typography variant="body1" sx={{ color: COLORS.grey400 }}>
          Track and manage your learning objectives
        </Typography>
      </Box>

      {/* Stats Summary */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={6} sm={3}>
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
                boxShadow: '0 8px 24px rgba(14, 165, 233, 0.15)'
              }
            }}
          >
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h3" fontWeight="800" color={COLORS.primary}>
                {stats.total}
              </Typography>
              <Typography variant="body2" sx={{ color: COLORS.grey400, fontWeight: 500 }}>
                Total Goals
              </Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={3}>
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
                boxShadow: '0 8px 24px rgba(16, 185, 129, 0.15)'
              }
            }}
          >
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h3" fontWeight="800" color={COLORS.success}>
                {stats.completed}
              </Typography>
              <Typography variant="body2" sx={{ color: COLORS.grey400, fontWeight: 500 }}>
                Completed
              </Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={3}>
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
                boxShadow: '0 8px 24px rgba(14, 165, 233, 0.15)'
              }
            }}
          >
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h3" fontWeight="800" color={COLORS.secondary}>
                {stats.active}
              </Typography>
              <Typography variant="body2" sx={{ color: COLORS.grey400, fontWeight: 500 }}>
                Active
              </Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={3}>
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
                boxShadow: '0 8px 24px rgba(139, 92, 246, 0.15)'
              }
            }}
          >
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h3" fontWeight="800" color={COLORS.info}>
                {stats.avgProgress}%
              </Typography>
              <Typography variant="body2" sx={{ color: COLORS.grey400, fontWeight: 500 }}>
                Avg Progress
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters and Controls */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 4,
          borderRadius: 3,
          bgcolor: COLORS.white,
          border: `1px solid ${COLORS.blue200}`,
          boxShadow: '0 4px 12px rgba(14, 165, 233, 0.08)'
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search goals by title, description, or tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': {
                    borderColor: COLORS.primary,
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: COLORS.primary,
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: COLORS.grey400 }} />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          
          <Grid item xs={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: COLORS.grey400 }}>Category</InputLabel>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                label="Category"
                sx={{
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: COLORS.blue200,
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: COLORS.primary,
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: COLORS.primary,
                  },
                }}
              >
                <MenuItem value="all">All Categories</MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: COLORS.grey400 }}>Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Status"
                sx={{
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: COLORS.blue200,
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: COLORS.primary,
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: COLORS.primary,
                  },
                }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: COLORS.grey400 }}>Sort By</InputLabel>
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                label="Sort By"
                sx={{
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: COLORS.blue200,
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: COLORS.primary,
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: COLORS.primary,
                  },
                }}
              >
                <MenuItem value="created">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AccessTimeIcon fontSize="small" />
                    Recently Created
                  </Box>
                </MenuItem>
                <MenuItem value="progress">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TrendingUpIcon fontSize="small" />
                    Progress
                  </Box>
                </MenuItem>
                <MenuItem value="deadline">Deadline</MenuItem>
                <MenuItem value="priority">Priority</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={6} md={2}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={(e, newView) => newView && setViewMode(newView)}
                size="small"
              >
                <ToggleButton 
                  value="grid"
                  sx={{
                    borderColor: COLORS.blue200,
                    '&.Mui-selected': {
                      bgcolor: COLORS.primaryLighter,
                      color: COLORS.primary,
                      borderColor: COLORS.primary,
                      '&:hover': {
                        bgcolor: COLORS.primaryLighter,
                      }
                    }
                  }}
                >
                  <GridViewIcon />
                </ToggleButton>
                <ToggleButton 
                  value="list"
                  sx={{
                    borderColor: COLORS.blue200,
                    '&.Mui-selected': {
                      bgcolor: COLORS.primaryLighter,
                      color: COLORS.primary,
                      borderColor: COLORS.primary,
                      '&:hover': {
                        bgcolor: COLORS.primaryLighter,
                      }
                    }
                  }}
                >
                  <ViewListIcon />
                </ToggleButton>
              </ToggleButtonGroup>
              
              <Tooltip title="Export Goals">
                <IconButton 
                  onClick={handleExport}
                  sx={{
                    border: `1px solid ${COLORS.blue200}`,
                    color: COLORS.grey400,
                    '&:hover': {
                      bgcolor: COLORS.primaryLighter,
                      color: COLORS.primary,
                      borderColor: COLORS.primary
                    }
                  }}
                >
                  <DownloadIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Goals List */}
      {filteredGoals.length > 0 ? (
        viewMode === 'grid' ? (
          <Grid container spacing={3}>
            {filteredGoals.map((goal) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={goal._id}>
                <GoalCard
                  goal={goal}
                  onEdit={() => navigate(`/goals/${goal._id}`)}
                  onDelete={handleDeleteGoal}
                  onToggleComplete={handleToggleComplete}
                />
              </Grid>
            ))}
          </Grid>
        ) : (
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              bgcolor: COLORS.white,
              border: `1px solid ${COLORS.blue200}`,
              boxShadow: '0 4px 12px rgba(14, 165, 233, 0.08)',
              overflow: 'hidden'
            }}
          >
            {filteredGoals.map((goal, index) => (
              <Box
                key={goal._id}
                sx={{
                  p: 3,
                  borderBottom: index < filteredGoals.length - 1 ? `1px solid ${COLORS.blue200}` : 0,
                  transition: 'all 0.2s ease',
                  '&:hover': { 
                    bgcolor: COLORS.blue50,
                    transform: 'translateX(4px)'
                  },
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  cursor: 'pointer'
                }}
                onClick={() => navigate(`/goals/${goal._id}`)}
              >
                <Box sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                    <Typography variant="h6" sx={{ color: COLORS.grey700, mr: 2 }}>
                      {goal.title}
                    </Typography>
                    <Chip
                      label={goal.category}
                      size="small"
                      sx={{ 
                        bgcolor: `${COLORS.primary}15`,
                        color: COLORS.primary,
                        fontWeight: 500,
                        border: `1px solid ${alpha(COLORS.primary, 0.2)}`
                      }}
                    />
                    <Chip
                      label={goal.priority}
                      size="small"
                      sx={{ 
                        bgcolor: 
                          goal.priority === 'high' ? `${COLORS.error}15` :
                          goal.priority === 'medium' ? `${COLORS.warning}15` :
                          `${COLORS.success}15`,
                        color: 
                          goal.priority === 'high' ? COLORS.error :
                          goal.priority === 'medium' ? COLORS.warning :
                          COLORS.success,
                        fontWeight: 500,
                        border: `1px solid ${alpha(
                          goal.priority === 'high' ? COLORS.error :
                          goal.priority === 'medium' ? COLORS.warning :
                          COLORS.success, 0.2
                        )}`
                      }}
                    />
                  </Box>
                  <Typography variant="body2" sx={{ color: COLORS.grey400, mb: 3 }}>
                    {goal.description?.substring(0, 200)}
                    {goal.description?.length > 200 ? '...' : ''}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Box>
                      <Typography variant="caption" sx={{ color: COLORS.grey400, fontWeight: 500, display: 'block', mb: 0.5 }}>
                        Progress
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <LinearProgress 
                          variant="determinate" 
                          value={goal.progress} 
                          sx={{ 
                            width: 100, 
                            height: 8, 
                            borderRadius: 4,
                            bgcolor: COLORS.blue100,
                            '& .MuiLinearProgress-bar': {
                              background: COLORS.gradient,
                              borderRadius: 4
                            }
                          }}
                        />
                        <Typography variant="body2" fontWeight="600" sx={{ color: COLORS.primary }}>
                          {goal.progress}%
                        </Typography>
                      </Box>
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ color: COLORS.grey400, fontWeight: 500, display: 'block', mb: 0.5 }}>
                        Milestones
                      </Typography>
                      <Typography variant="body2" sx={{ color: COLORS.grey700 }}>
                        {goal.milestones?.filter(m => m.completed).length || 0}/{goal.milestones?.length || 0}
                      </Typography>
                    </Box>
                    {goal.targetDate && (
                      <Box>
                        <Typography variant="caption" sx={{ color: COLORS.grey400, fontWeight: 500, display: 'block', mb: 0.5 }}>
                          Deadline
                        </Typography>
                        <Typography variant="body2" sx={{ color: COLORS.grey700 }}>
                          {new Date(goal.targetDate).toLocaleDateString()}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
                <Box>
                  {goal.completed && (
                    <Chip
                      label="Completed"
                      size="small"
                      icon={<CheckCircleIcon />}
                      sx={{ 
                        bgcolor: COLORS.successLight,
                        color: COLORS.success,
                        fontWeight: 500,
                        border: `1px solid ${alpha(COLORS.success, 0.2)}`
                      }}
                    />
                  )}
                </Box>
              </Box>
            ))}
          </Paper>
        )
      ) : (
        <Paper
          elevation={0}
          sx={{
            p: 8,
            borderRadius: 3,
            bgcolor: COLORS.white,
            border: `1px solid ${COLORS.blue200}`,
            boxShadow: '0 4px 12px rgba(14, 165, 233, 0.08)',
            textAlign: 'center'
          }}
        >
          <SearchIcon sx={{ fontSize: 60, color: COLORS.blue300, mb: 3 }} />
          <Typography variant="h6" sx={{ color: COLORS.grey700, mb: 1 }}>
            {searchTerm ? 'No goals found' : 'No goals yet'}
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.grey400, mb: 4 }}>
            {searchTerm 
              ? 'Try adjusting your search or filters to find what you\'re looking for'
              : 'Start your learning journey by creating your first goal'
            }
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default Goals;