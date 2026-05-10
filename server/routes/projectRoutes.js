const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createProject,
  getUserProjects,
  getProject,
  addMember,
  removeMember,
  deleteProject,
} = require('../controllers/projectController');

// Protected routes
router.post('/', auth, createProject);
router.get('/', auth, getUserProjects);
router.get('/:id', auth, getProject);
router.post('/:id/members', auth, addMember);
router.delete('/:id/members', auth, removeMember);
router.delete('/:id', auth, deleteProject);

module.exports = router;
