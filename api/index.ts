import express from 'express';
import cors from 'cors';
import type {
  LoginRequest,
  LoginResponse,
  StudentPlan,
  StudentMajorInfo,
  PlanCalculationRequest,
  PlanCalculationResponse,
  PlanReviewRequest,
  StatisticsData,
  PlanStatus
} from '../shared/types';
import { sampleMajorInfo, sampleProjects, samplePlans, sampleUsers, sampleStatistics } from '../src/data/mockData';
import { PlanCalculator } from '../src/utils/planCalculator';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

let plans: StudentPlan[] = [...samplePlans];

app.post('/api/auth/login', (req, res) => {
  const { username, password, role }: LoginRequest = req.body;
  
  const user = sampleUsers.find(u => u.username === username && u.role === role);
  
  if (user) {
    const response: LoginResponse = {
      token: `token_${Date.now()}`,
      userInfo: user
    };
    res.json(response);
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.get('/api/student/major-info', (req, res) => {
  const majorInfo: StudentMajorInfo = sampleMajorInfo;
  res.json(majorInfo);
});

app.get('/api/projects', (req, res) => {
  const { type } = req.query;
  let projects = sampleProjects;
  
  if (type && typeof type === 'string') {
    projects = projects.filter(p => p.type === type);
  }
  
  res.json(projects);
});

app.get('/api/projects/:id', (req, res) => {
  const { id } = req.params;
  const project = sampleProjects.find(p => p.id === id);
  
  if (project) {
    res.json(project);
  } else {
    res.status(404).json({ error: 'Project not found' });
  }
});

app.post('/api/plans/calculate', (req, res) => {
  const { projectIds, majorInfo }: PlanCalculationRequest = req.body;
  
  const result: PlanCalculationResponse = PlanCalculator.calculate(
    projectIds,
    sampleProjects,
    majorInfo
  );
  
  res.json(result);
});

app.post('/api/plans', (req, res) => {
  const plan: StudentPlan = req.body;
  const newPlan: StudentPlan = {
    ...plan,
    id: `PLAN_${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1
  };
  
  plans.push(newPlan);
  res.json({ planId: newPlan.id, status: newPlan.status });
});

app.get('/api/plans', (req, res) => {
  const { studentId, status } = req.query;
  let filteredPlans = plans;
  
  if (studentId && typeof studentId === 'string') {
    filteredPlans = filteredPlans.filter(p => p.studentId === studentId);
  }
  
  if (status && typeof status === 'string') {
    filteredPlans = filteredPlans.filter(p => p.status === status);
  }
  
  res.json(filteredPlans);
});

app.get('/api/plans/:id', (req, res) => {
  const { id } = req.params;
  const plan = plans.find(p => p.id === id);
  
  if (plan) {
    res.json(plan);
  } else {
    res.status(404).json({ error: 'Plan not found' });
  }
});

app.put('/api/plans/:id', (req, res) => {
  const { id } = req.params;
  const updatedPlan: StudentPlan = req.body;
  
  const planIndex = plans.findIndex(p => p.id === id);
  
  if (planIndex === -1) {
    return res.status(404).json({ error: 'Plan not found' });
  }
  
  plans[planIndex] = {
    ...updatedPlan,
    updatedAt: new Date().toISOString(),
    version: plans[planIndex].version + 1
  };
  
  res.json({ success: true, plan: plans[planIndex] });
});

app.post('/api/plans/:id/review', (req, res) => {
  const { id } = req.params;
  const { action, feedback }: PlanReviewRequest = req.body;
  
  const planIndex = plans.findIndex(p => p.id === id);
  
  if (planIndex === -1) {
    return res.status(404).json({ error: 'Plan not found' });
  }
  
  const newStatus: PlanStatus = action === 'approve' ? 'approved' : 'needs_revision';
  
  plans[planIndex] = {
    ...plans[planIndex],
    status: newStatus,
    advisorFeedback: feedback,
    reviewedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  res.json({ success: true, newStatus });
});

app.get('/api/statistics', (req, res) => {
  const statistics: StatisticsData = sampleStatistics;
  res.json(statistics);
});

app.get('/api/statistics/export', (req, res) => {
  const { format } = req.query;
  const data = JSON.stringify(sampleStatistics, null, 2);
  
  res.setHeader('Content-Type', format === 'csv' ? 'text/csv' : 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="statistics.${format || 'json'}"`);
  res.send(data);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
