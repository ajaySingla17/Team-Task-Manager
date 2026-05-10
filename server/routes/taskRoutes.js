const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createTask,
  getProjectTasks,
  getUserTasks,
  updateTask,
  deleteTask,
  getDashboardStats,
} = require('../controllers/taskController');

// Protected routes
router.post('/', auth, createTask);
router.get('/project/:projectId', auth, getProjectTasks);
router.get('/user/assigned', auth, getUserTasks);
router.get('/dashboard/stats', auth, getDashboardStats);
router.put('/:id', auth, updateTask);
router.delete('/:id', auth, deleteTask);

module.exports = router;
