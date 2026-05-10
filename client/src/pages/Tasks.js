import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { taskAPI, projectAPI } from '../services/api';
import Modal from '../components/Modal';
import './Tasks.css';

const Tasks = ({ user }) => {
  const { projectId } = useParams();
  const [tasks, setTasks] = useState([]);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'Medium',
    dueDate: '',
  });
  const [projectMembers, setProjectMembers] = useState([]);

  const fetchProjectAndTasks = useCallback(async () => {
    try {
      const [projectRes, tasksRes] = await Promise.all([
        projectAPI.getProject(projectId),
        taskAPI.getProjectTasks(projectId),
      ]);
      setProject(projectRes.data);
      setTasks(tasksRes.data);
      setProjectMembers(projectRes.data.members);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      fetchProjectAndTasks();
    }
  }, [projectId, fetchProjectAndTasks]);

  const handleCreateOrUpdateTask = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await taskAPI.updateTask(editingTask._id, formData);
      } else {
        await taskAPI.createTask({ ...formData, projectId });
      }
      setFormData({
        title: '',
        description: '',
        assignedTo: '',
        priority: 'Medium',
        dueDate: '',
      });
      setEditingTask(null);
      setShowModal(false);
      fetchProjectAndTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save task');
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      assignedTo: task.assignedTo._id,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
    });
    setShowModal(true);
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskAPI.deleteTask(taskId);
        fetchProjectAndTasks();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete task');
      }
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      await taskAPI.updateTask(task._id, { status: newStatus });
      fetchProjectAndTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task status');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
    setFormData({
      title: '',
      description: '',
      assignedTo: '',
      priority: 'Medium',
      dueDate: '',
    });
  };

  if (loading) return <div className="loading">Loading tasks...</div>;

  return (
    <div className="tasks-container">
      <div className="tasks-header">
        <h1>{project?.name} - Tasks</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + New Task
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <Modal
        isOpen={showModal}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
        onClose={closeModal}
      >
        <form onSubmit={handleCreateOrUpdateTask}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>
          <div className="form-group">
            <label>Assign To</label>
            <select
              value={formData.assignedTo}
              onChange={(e) =>
                setFormData({ ...formData, assignedTo: e.target.value })
              }
              required
            >
              <option value="">Select a member</option>
              {projectMembers.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Priority</label>
              <select
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
                }
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData({ ...formData, dueDate: e.target.value })
                }
              />
            </div>
          </div>
          <div className="modal-actions">
            <button type="submit" className="btn-primary">
              {editingTask ? 'Update Task' : 'Create Task'}
            </button>
            <button type="button" className="btn-secondary" onClick={closeModal}>
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <div className="tasks-board">
        {['To Do', 'In Progress', 'Done'].map((status) => (
          <div key={status} className="task-column">
            <h2>{status}</h2>
            <div className="tasks-list">
              {tasks
                .filter((task) => task.status === status)
                .map((task) => (
                  <div key={task._id} className="task-card">
                    <h3>{task.title}</h3>
                    {task.description && (
                      <p className="task-description">{task.description}</p>
                    )}
                    <div className="task-meta">
                      <span className="assigned-to">
                        👤 {task.assignedTo.name}
                      </span>
                      <span className={`priority priority-${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </div>
                    {task.dueDate && (
                      <p className="task-due-date">
                        📅 {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                    )}
                    <div className="task-actions">
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task, e.target.value)}
                        className="status-select"
                      >
                        <option>To Do</option>
                        <option>In Progress</option>
                        <option>Done</option>
                      </select>
                      <button
                        className="btn-secondary btn-sm"
                        onClick={() => handleEditTask(task)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-danger btn-sm"
                        onClick={() => handleDeleteTask(task._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Tasks;
