import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  IconButton,
  Divider,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Autocomplete
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { useNavigate } from 'react-router-dom';
import { goalAPI } from '../utils/api';
import toast from 'react-hot-toast';

const categories = [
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
];

const priorities = [
  { value: 'low', label: 'Low', color: 'success' },
  { value: 'medium', label: 'Medium', color: 'warning' },
  { value: 'high', label: 'High', color: 'error' },
  { value: 'critical', label: 'Critical', color: 'error' }
];

const tagOptions = [
  'React',
  'Node.js',
  'Python',
  'JavaScript',
  'TypeScript',
  'AWS',
  'Docker',
  'Kubernetes',
  'Machine Learning',
  'Data Science',
  'Web Development',
  'Mobile Development',
  'DevOps',
  'Cloud Computing',
  'Cybersecurity'
];

const NewGoal = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const [goalData, setGoalData] = useState({
    title: '',
    description: '',
    category: 'frontend',
    priority: 'medium',
    targetDate: null,
    tags: [],
    color: '#3B82F6',
    isPublic: false
  });
  
  const [milestones, setMilestones] = useState([
    { title: '', description: '', deadline: null, order: 0 }
  ]);

  const handleGoalChange = (field, value) => {
    setGoalData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleMilestoneChange = (index, field, value) => {
    const updatedMilestones = [...milestones];
    updatedMilestones[index] = {
      ...updatedMilestones[index],
      [field]: value
    };
    setMilestones(updatedMilestones);
  };

  const addMilestone = () => {
    setMilestones([
      ...milestones,
      { title: '', description: '', deadline: null, order: milestones.length }
    ]);
  };

  const removeMilestone = (index) => {
    if (milestones.length > 1) {
      const updatedMilestones = milestones.filter((_, i) => i !== index);
      // Reorder milestones
      const reordered = updatedMilestones.map((milestone, i) => ({
        ...milestone,
        order: i
      }));
      setMilestones(reordered);
    }
  };

  const handleNext = () => {
    if (activeStep === 0 && (!goalData.title || !goalData.category)) {
      toast.error('Please fill in required fields');
      return;
    }
    if (activeStep === 1 && milestones.some(m => !m.title)) {
      toast.error('Please fill in all milestone titles');
      return;
    }
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      // Filter out empty milestones
      const validMilestones = milestones.filter(m => m.title.trim() !== '');
      
      const goalWithMilestones = {
        ...goalData,
        milestones: validMilestones
      };
      
      const response = await goalAPI.create(goalWithMilestones);
      
      toast.success('Goal created successfully!');
      navigate(`/goals/${response.data._id}`);
    } catch (error) {
      console.error('Failed to create goal:', error);
      toast.error(error.response?.data?.error || 'Failed to create goal');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    {
      label: 'Goal Details',
      description: 'Define your learning goal'
    },
    {
      label: 'Milestones',
      description: 'Break down your goal into achievable steps'
    },
    {
      label: 'Review',
      description: 'Review and create your goal'
    }
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/goals')}
          sx={{ mb: 2 }}
        >
          Back to Goals
        </Button>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Create New Goal
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Plan your learning journey step by step
        </Typography>
      </Box>

      <Paper
        elevation={0}
        sx={{
          p: 4,
          border: 1,
          borderColor: 'divider',
          borderRadius: 2
        }}
      >
        <Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepLabel>
                <Typography variant="h6">{step.label}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {step.description}
                </Typography>
              </StepLabel>
              <StepContent>
                {index === 0 && (
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Goal Title"
                        value={goalData.title}
                        onChange={(e) => handleGoalChange('title', e.target.value)}
                        required
                        helperText="What do you want to achieve?"
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Description"
                        value={goalData.description}
                        onChange={(e) => handleGoalChange('description', e.target.value)}
                        multiline
                        rows={4}
                        helperText="Describe your goal in detail"
                      />
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth>
                        <InputLabel>Category</InputLabel>
                        <Select
                          value={goalData.category}
                          onChange={(e) => handleGoalChange('category', e.target.value)}
                          label="Category"
                        >
                          {categories.map((category) => (
                            <MenuItem key={category} value={category}>
                              {category.charAt(0).toUpperCase() + category.slice(1)}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth>
                        <InputLabel>Priority</InputLabel>
                        <Select
                          value={goalData.priority}
                          onChange={(e) => handleGoalChange('priority', e.target.value)}
                          label="Priority"
                        >
                          {priorities.map((priority) => (
                            <MenuItem key={priority.value} value={priority.value}>
                              <Chip 
                                label={priority.label} 
                                size="small" 
                                color={priority.color}
                                variant="outlined"
                              />
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <DatePicker
                          label="Target Date"
                          value={goalData.targetDate}
                          onChange={(date) => handleGoalChange('targetDate', date)}
                          renderInput={(params) => <TextField {...params} fullWidth />}
                        />
                      </LocalizationProvider>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Autocomplete
                        multiple
                        freeSolo
                        options={tagOptions}
                        value={goalData.tags}
                        onChange={(event, newValue) => handleGoalChange('tags', newValue)}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Tags"
                            placeholder="Add tags"
                          />
                        )}
                        renderTags={(value, getTagProps) =>
                          value.map((option, index) => (
                            <Chip
                              label={option}
                              size="small"
                              {...getTagProps({ index })}
                            />
                          ))
                        }
                      />
                    </Grid>
                  </Grid>
                )}

                {index === 1 && (
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Milestones ({milestones.length})
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      Break your goal into smaller, achievable steps
                    </Typography>
                    
                    {milestones.map((milestone, index) => (
                      <Paper
                        key={index}
                        elevation={0}
                        sx={{
                          p: 3,
                          mb: 2,
                          border: 1,
                          borderColor: 'divider',
                          borderRadius: 1
                        }}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Typography variant="subtitle1" fontWeight="medium">
                            Milestone {index + 1}
                          </Typography>
                          {milestones.length > 1 && (
                            <IconButton
                              size="small"
                              onClick={() => removeMilestone(index)}
                              color="error"
                            >
                              <DeleteIcon />
                            </IconButton>
                          )}
                        </Box>
                        
                        <Grid container spacing={2}>
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label={`Milestone ${index + 1} Title`}
                              value={milestone.title}
                              onChange={(e) => handleMilestoneChange(index, 'title', e.target.value)}
                              required
                            />
                          </Grid>
                          
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label="Description"
                              value={milestone.description}
                              onChange={(e) => handleMilestoneChange(index, 'description', e.target.value)}
                              multiline
                              rows={2}
                            />
                          </Grid>
                          
                          <Grid item xs={12} md={6}>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                              <DatePicker
                                label="Deadline (Optional)"
                                value={milestone.deadline}
                                onChange={(date) => handleMilestoneChange(index, 'deadline', date)}
                                renderInput={(params) => <TextField {...params} fullWidth />}
                              />
                            </LocalizationProvider>
                          </Grid>
                        </Grid>
                      </Paper>
                    ))}
                    
                    <Button
                      startIcon={<AddIcon />}
                      onClick={addMilestone}
                      variant="outlined"
                      sx={{ mt: 2 }}
                    >
                      Add Another Milestone
                    </Button>
                  </Box>
                )}

                {index === 2 && (
                  <Box>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        mb: 3,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Goal Summary
                      </Typography>
                      
                      <Grid container spacing={2}>
                        <Grid item xs={12}>
                          <Typography variant="body2" color="text.secondary">
                            Title
                          </Typography>
                          <Typography variant="body1" fontWeight="medium">
                            {goalData.title || 'Not set'}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Category
                          </Typography>
                          <Chip 
                            label={goalData.category} 
                            size="small"
                            sx={{ mt: 0.5 }}
                          />
                        </Grid>
                        
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Priority
                          </Typography>
                          <Chip 
                            label={goalData.priority} 
                            size="small"
                            color={priorities.find(p => p.value === goalData.priority)?.color}
                            variant="outlined"
                            sx={{ mt: 0.5 }}
                          />
                        </Grid>
                        
                        <Grid item xs={12}>
                          <Typography variant="body2" color="text.secondary">
                            Description
                          </Typography>
                          <Typography variant="body1">
                            {goalData.description || 'No description provided'}
                          </Typography>
                        </Grid>
                        
                        {goalData.targetDate && (
                          <Grid item xs={12}>
                            <Typography variant="body2" color="text.secondary">
                              Target Date
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                              <CalendarIcon fontSize="small" sx={{ mr: 1 }} />
                              <Typography variant="body1">
                                {new Date(goalData.targetDate).toLocaleDateString()}
                              </Typography>
                            </Box>
                          </Grid>
                        )}
                        
                        {goalData.tags.length > 0 && (
                          <Grid item xs={12}>
                            <Typography variant="body2" color="text.secondary">
                              Tags
                            </Typography>
                            <Box sx={{ mt: 0.5 }}>
                              {goalData.tags.map((tag, idx) => (
                                <Chip
                                  key={idx}
                                  label={tag}
                                  size="small"
                                  variant="outlined"
                                  sx={{ mr: 0.5, mb: 0.5 }}
                                />
                              ))}
                            </Box>
                          </Grid>
                        )}
                      </Grid>
                    </Paper>
                    
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        Milestones ({milestones.filter(m => m.title).length})
                      </Typography>
                      
                      {milestones.filter(m => m.title).map((milestone, index) => (
                        <Box key={index} sx={{ mb: 2, pb: 2, borderBottom: index < milestones.length - 1 ? 1 : 0, borderColor: 'divider' }}>
                          <Typography variant="subtitle1" fontWeight="medium">
                            {index + 1}. {milestone.title}
                          </Typography>
                          {milestone.description && (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                              {milestone.description}
                            </Typography>
                          )}
                          {milestone.deadline && (
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                              <CalendarIcon fontSize="small" sx={{ mr: 1, fontSize: 14 }} />
                              <Typography variant="caption" color="text.secondary">
                                Due: {new Date(milestone.deadline).toLocaleDateString()}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      ))}
                    </Paper>
                  </Box>
                )}

                <Box sx={{ mt: 3 }}>
                  <Button
                    variant="contained"
                    onClick={index === steps.length - 1 ? handleSubmit : handleNext}
                    disabled={loading}
                    sx={{ mr: 1 }}
                  >
                    {loading ? 'Creating...' : index === steps.length - 1 ? 'Create Goal' : 'Continue'}
                  </Button>
                  <Button
                    disabled={index === 0 || loading}
                    onClick={handleBack}
                    sx={{ mr: 1 }}
                  >
                    Back
                  </Button>
                </Box>
              </StepContent>
            </Step>
          ))}
        </Stepper>
      </Paper>
    </Container>
  );
};

export default NewGoal;