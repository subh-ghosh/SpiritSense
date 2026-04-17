const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const adminController = require('./controllers/AdminController');
const adminDashboardController = require('./controllers/AdminDashboardController');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// ── Admin Routes ──
app.post('/api/admin/login', (req, res) => adminController.loginAdmin(req, res));

// ── Dashboard Routes ──
const dashboardRouter = express.Router();

// USERS
dashboardRouter.get('/users', (req, res) => adminDashboardController.getAllUsers(req, res));
dashboardRouter.put('/users/:userId', (req, res) => adminDashboardController.updateUser(req, res));
dashboardRouter.delete('/users/:userId', (req, res) => adminDashboardController.deleteUser(req, res));

// PROJECTS
dashboardRouter.get('/projects', (req, res) => adminDashboardController.getAllProjects(req, res));

// MEMBERS
dashboardRouter.get('/projects/:projectId/members', (req, res) => adminDashboardController.getProjectMembers(req, res));
dashboardRouter.put('/projects/:projectId/members/:userId/role', (req, res) => adminDashboardController.updateRole(req, res));
dashboardRouter.delete('/projects/:projectId/members/:userId', (req, res) => adminDashboardController.removeMember(req, res));

// SPRINTS & TASKS
dashboardRouter.get('/projects/:projectId/sprints', (req, res) => adminDashboardController.getProjectSprints(req, res));
dashboardRouter.get('/projects/:projectId/sprints/:sprintId/tasks', (req, res) => adminDashboardController.getSprintTasks(req, res));

app.use('/api/admin/dashboard', dashboardRouter);

module.exports = app;
