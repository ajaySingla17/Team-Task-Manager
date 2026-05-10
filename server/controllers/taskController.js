const Task = require('../models/Task');
const Project = require('../models/Project');

// Create Task
exports.createTask = async (req, res) => {
  try {
    const { title, description, projectId, assignedTo, priority, dueDate } = req.body;

    if (!title || !projectId || !assignedTo) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check if user is admin or member of project
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const isMember = project.members.some((m) => m.toString() === req.userId);
    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized to create tasks in this project' });
    }

    const task = new Task({
      title,
      description,
      project: projectId,
      assignedTo,
      createdBy: req.userId,
      priority,
      dueDate,
    });

    await task.save();
    await task.populate('assignedTo createdBy', 'name email');

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get tasks for a project
exports.getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Check if user is member of project
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const isMember = project.members.some((m) => m.toString() === req.userId);
    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized to view tasks in this project' });
    }

    const tasks = await Task.find({ project: projectId })
      .populate('assignedTo createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get user's assigned tasks
exports.getUserTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.userId })
      .populate('assignedTo createdBy project', 'name email title')
      .sort({ createdAt: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Task
exports.updateTask = async (req, res) => {
  try {
    const { status, priority, dueDate, title, description } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user is assigned to task or is member of project
    const project = await Project.findById(task.project);
    const isAssignedOrMember =
      task.assignedTo.toString() === req.userId ||
      project.members.some((m) => m.toString() === req.userId);

    if (!isAssignedOrMember) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (dueDate) task.dueDate = dueDate;

    await task.save();
    await task.populate('assignedTo createdBy', 'name email');

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Task
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user is creator or admin
    const project = await Project.findById(task.project);
    const isCreatorOrAdmin =
      task.createdBy.toString() === req.userId ||
      project.admin.toString() === req.userId;

    if (!isCreatorOrAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Dashboard Stats
exports.getDashboardStats = async (req, res) => {
  try {
    // Get all projects for user
    const projects = await Project.find({
      $or: [{ admin: req.userId }, { members: req.userId }],
    });

    const projectIds = projects.map((p) => p._id);

    // Get all tasks in user's projects
    const allTasks = await Task.find({ project: { $in: projectIds } });

    // Get user's assigned tasks
    const assignedTasks = await Task.find({ assignedTo: req.userId });

    // Calculate stats
    const totalTasks = allTasks.length;
    const tasksByStatus = {
      'To Do': allTasks.filter((t) => t.status === 'To Do').length,
      'In Progress': allTasks.filter((t) => t.status === 'In Progress').length,
      Done: allTasks.filter((t) => t.status === 'Done').length,
    };

    const overdueTasks = allTasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Done'
    ).length;

    const tasksPerUser = {};
    projects.forEach((project) => {
      project.members.forEach((memberId) => {
        const count = allTasks.filter(
          (t) => t.project.toString() === project._id.toString() &&
                 t.assignedTo.toString() === memberId.toString()
        ).length;
        tasksPerUser[memberId] = (tasksPerUser[memberId] || 0) + count;
      });
    });

    res.status(200).json({
      totalTasks,
      tasksByStatus,
      overdueTasks,
      tasksPerUser,
      assignedTasksCount: assignedTasks.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
