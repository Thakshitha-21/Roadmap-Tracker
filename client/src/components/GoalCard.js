import React from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Box,
  Chip,
  LinearProgress,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Circle as CircleIcon,
  CalendarToday as CalendarIcon,
  Flag as FlagIcon
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const GoalCard = ({ goal, onEdit, onDelete, onToggleComplete }) => {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    event.stopPropagation();
    event.preventDefault();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    e.preventDefault();
    handleClose();
    onEdit(goal);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    e.preventDefault();
    handleClose();
    onDelete(goal._id);
  };

  const handleToggleComplete = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onToggleComplete(goal._id, !goal.completed);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      frontend: '#3B82F6',
      backend: '#10B981',
      fullstack: '#8B5CF6',
      devops: '#F59E0B',
      'data-science': '#EF4444',
      mobile: '#EC4899',
      'ai-ml': '#06B6D4',
      cybersecurity: '#84CC16',
      cloud: '#6366F1',
      other: '#6B7280'
    };
    return colors[category] || colors.other;
  };

  const completedMilestones = goal.milestones?.filter(m => m.completed).length || 0;
  const totalMilestones = goal.milestones?.length || 0;

  return (
    <Card
      component={Link}
      to={`/goals/${goal._id}`}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        textDecoration: 'none',
        position: 'relative',
        overflow: 'visible',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 8,
        }
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          bgcolor: getCategoryColor(goal.category),
          borderTopLeftRadius: 8,
          borderTopRightRadius: 8,
        }}
      />
      
      <CardContent sx={{ flexGrow: 1, pt: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <Typography variant="h6" component="div" gutterBottom sx={{ fontWeight: 600 }}>
              {goal.title}
              {goal.completed && (
                <CheckCircleIcon 
                  sx={{ 
                    ml: 1, 
                    fontSize: 20, 
                    color: 'success.main',
                    verticalAlign: 'middle'
                  }} 
                />
              )}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {goal.description?.substring(0, 100)}
              {goal.description?.length > 100 ? '...' : ''}
            </Typography>
          </Box>
          
          <IconButton
            size="small"
            onClick={handleClick}
            sx={{ mt: -1, mr: -1 }}
          >
            <MoreVertIcon />
          </IconButton>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          onClick={(e) => e.stopPropagation()}
        >
          <MenuItem onClick={handleToggleComplete}>
            {goal.completed ? <CircleIcon fontSize="small" sx={{ mr: 1 }} /> : <CheckCircleIcon fontSize="small" sx={{ mr: 1 }} />}
            {goal.completed ? 'Mark Incomplete' : 'Mark Complete'}
          </MenuItem>
          <MenuItem onClick={handleEdit}>
            <EditIcon fontSize="small" sx={{ mr: 1 }} />
            Edit
          </MenuItem>
          <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
            <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
            Delete
          </MenuItem>
        </Menu>

        <Box sx={{ mb: 2 }}>
          <Chip 
            label={goal.category} 
            size="small" 
            sx={{ 
              mr: 1, 
              mb: 1,
              bgcolor: getCategoryColor(goal.category),
              color: 'white',
              fontWeight: 500
            }}
          />
          <Chip 
            label={goal.priority} 
            size="small" 
            color={getPriorityColor(goal.priority)}
            variant="outlined"
            sx={{ mb: 1 }}
          />
          {goal.tags?.map((tag, index) => (
            <Chip 
              key={index}
              label={tag} 
              size="small" 
              variant="outlined"
              sx={{ mr: 0.5, mb: 0.5 }}
            />
          ))}
        </Box>

        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2" color="text.secondary">
              Progress
            </Typography>
            <Typography variant="body2" color="text.secondary" fontWeight="medium">
              {goal.progress}%
            </Typography>
          </Box>
          <LinearProgress 
            variant="determinate" 
            value={goal.progress} 
            sx={{ 
              height: 8, 
              borderRadius: 4,
              bgcolor: 'grey.200'
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <FlagIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              {completedMilestones}/{totalMilestones}
            </Typography>
          </Box>
          
          {goal.targetDate && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <CalendarIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                {format(new Date(goal.targetDate), 'MMM dd')}
              </Typography>
            </Box>
          )}
        </Box>
      </CardContent>

      <CardActions sx={{ pt: 0, justifyContent: 'space-between' }}>
        <Typography variant="caption" color="text.secondary">
          Started {format(new Date(goal.startDate), 'MMM dd, yyyy')}
        </Typography>
        {goal.completed && goal.completedDate && (
          <Typography variant="caption" color="success.main" fontWeight="medium">
            Completed ✓
          </Typography>
        )}
      </CardActions>
    </Card>
  );
};

export default GoalCard;