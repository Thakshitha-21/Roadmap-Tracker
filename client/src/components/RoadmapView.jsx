// client/src/components/RoadmapView.jsx
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap,
  ReactFlowProvider 
} from 'reactflow';
import 'reactflow/dist/style.css';

const RoadmapView = ({ milestones }) => {
  const nodes = milestones.map((milestone, index) => ({
    id: milestone._id,
    data: { label: milestone.title },
    position: { x: index * 200, y: 100 },
    style: {
      background: milestone.completed ? '#10b981' : '#e5e7eb',
      color: milestone.completed ? 'white' : 'black',
      padding: 10,
      borderRadius: 5,
    },
  }));

  const edges = milestones.slice(0, -1).map((milestone, index) => ({
    id: `e${index}-${index + 1}`,
    source: milestone._id,
    target: milestones[index + 1]._id,
  }));

  return (
    <div style={{ height: 400 }}>
      <ReactFlow nodes={nodes} edges={edges} fitView>
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
};