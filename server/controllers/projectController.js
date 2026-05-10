const Project = require('../models/Project');
const User = require('../models/User');

// Create Project
exports.createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Please provide a project name' });
    }

    const project = new Project({
      name,
      description,
      admin: req.userId,
      members: [req.userId], // Creator is automatically a member
    });

    await project.save();
    await project.populate('admin members', 'name email');

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all projects for current user
exports.getUserProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [{ admin: req.userId }, { members: req.userId }],
    }).populate('admin members', 'name email');

    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single project
exports.getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('admin members', 'name email');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is admin or member
    const isAdminOrMember =
      project.admin._id.toString() === req.userId ||
      project.members.some((m) => m._id.toString() === req.userId);

    if (!isAdminOrMember) {
      return res.status(403).json({ message: 'Not authorized to view this project' });
    }

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add member to project (only admin)
exports.addMember = async (req, res) => {
  try {
    const { memberId, memberEmail } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is admin
    if (project.admin.toString() !== req.userId) {
      return res.status(403).json({ message: 'Only admin can add members' });
    }

    if (!memberId && !memberEmail) {
      return res.status(400).json({ message: 'Please provide memberId or memberEmail' });
    }

    let member;
    if (memberEmail) {
      member = await User.findOne({ email: memberEmail.toLowerCase() });
    } else {
      member = await User.findById(memberId);
    }

    if (!member) {
      return res.status(404).json({ message: 'User not found' });
    }

    const memberIdToAdd = member._id.toString();
    const alreadyMember = project.members.some((m) => m.toString() === memberIdToAdd);
    if (alreadyMember) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    project.members.push(member._id);
    await project.save();
    await project.populate('admin members', 'name email');

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Remove member from project (only admin)
exports.removeMember = async (req, res) => {
  try {
    const { memberId } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is admin
    if (project.admin.toString() !== req.userId) {
      return res.status(403).json({ message: 'Only admin can remove members' });
    }

    project.members = project.members.filter((m) => m.toString() !== memberId);
    await project.save();
    await project.populate('admin members', 'name email');

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete project (only admin)
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.admin.toString() !== req.userId) {
      return res.status(403).json({ message: 'Only admin can delete project' });
    }

    await Project.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
