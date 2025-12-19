// client/src/components/GoalVisualization.jsx
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const GoalVisualization = ({ goals }) => {
  // Calculate progress data
  const progressData = goals.map(goal => ({
    name: goal.title,
    progress: goal.progress,
    completed: goal.completed ? 100 : goal.progress
  }));

  return (
    <div className="visualization-container">
      <h3>Goal Progress Overview</h3>
      <BarChart width={600} height={300} data={progressData}>
        <Bar dataKey="progress" fill="#8884d8" />
      </BarChart>
      
      <h4>Category Distribution</h4>
      <PieChart width={400} height={400}>
        <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%">
          {categoryData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
      </PieChart>
    </div>
  );
};