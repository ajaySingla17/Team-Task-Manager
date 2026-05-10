import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectAPI } from '../services/api';
import Modal from '../components/Modal';
import './Projects.css';

const Projects = ({ user }) => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [selectedProject, setSelectedProject] = useState(null);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [memberError, setMemberError] = useState('');
  const [memberLoading, setMemberLoading] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await projectAPI.getUserProjects();
      setProjects(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  const openManageMembers = (project) => {
    setSelectedProject(project);
    setMemberEmail('');
    setMemberError('');
    setShowMembersModal(true);
  };

  const closeManageMembers = () => {
    setSelectedProject(null);
    setMemberEmail('');
    setMemberError('');
    setMemberLoading(false);
    setShowMembersModal(false);
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setMemberError('');
    setMemberLoading(true);

    try {
      const response = await projectAPI.addMember(selectedProject._id, {
        memberEmail,
      });
      setSelectedProject(response.data);
      setMemberEmail('');
      fetchProjects();
    } catch (err) {
      setMemberError(err.response?.data?.message || 'Failed to add member');
    } finally {
      setMemberLoading(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    setMemberError('');
    setMemberLoading(true);

    try {
      const response = await projectAPI.removeMember(selectedProject._id, {
        memberId,
      });
      setSelectedProject(response.data);
      fetchProjects();
    } catch (err) {
      setMemberError(err.response?.data?.message || 'Failed to remove member');
    } finally {
      setMemberLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await projectAPI.createProject(formData);
      setFormData({ name: '', description: '' });
      setShowModal(false);
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project');
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await projectAPI.deleteProject(projectId);
        fetchProjects();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete project');
      }
    }
  };

  if (loading) return <div className="loading">Loading projects...</div>;

  return (
    <div className="projects-container">
      <div className="projects-header">
        <h1>Projects</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + New Project
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <Modal
        isOpen={showModal}
        title="Create New Project"
        onClose={() => setShowModal(false)}
      >
        <form onSubmit={handleCreateProject}>
          <div className="form-group">
            <label>Project Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
          <div className="modal-actions">
            <button type="submit" className="btn-primary">
              Create Project
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowModal(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showMembersModal}
        title={selectedProject ? `Manage Members - ${selectedProject.name}` : 'Manage Members'}
        onClose={closeManageMembers}
      >
        {selectedProject && (
          <>
            <div className="member-management">
              <div className="member-management-section">
                <h3>Current Members</h3>
                <div className="member-list">
                  {selectedProject.members.map((member) => (
                    <div key={member._id} className="member-item">
                      <div>
                        <p className="member-name">{member.name}</p>
                        <p className="member-email">{member.email}</p>
                      </div>
                      <div className="member-badge">
                        {selectedProject.admin._id.toString() === member._id.toString() ? 'Admin' : 'Member'}
                      </div>
                      {selectedProject.admin._id.toString() !== member._id.toString() && (
                        <button
                          className="btn-danger btn-sm"
                          onClick={() => handleRemoveMember(member._id)}
                          disabled={memberLoading}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <form className="member-management-section" onSubmit={handleAddMember}>
                <h3>Add a Member</h3>
                <div className="form-group">
                  <label>Member Email</label>
                  <input
                    type="email"
                    placeholder="user@example.com"
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    required
                  />
                </div>
                {memberError && <div className="alert alert-error">{memberError}</div>}
                <button type="submit" className="btn-primary" disabled={memberLoading}>
                  {memberLoading ? 'Adding...' : 'Add Member'}
                </button>
              </form>
            </div>
          </>
        )}
      </Modal>

      <div className="projects-grid">
        {projects.length === 0 ? (
          <p className="no-projects">No projects yet. Create one to get started!</p>
        ) : (
          projects.map((project) => (
            <div key={project._id} className="project-card">
              <div className="project-card-header">
                <h3>{project.name}</h3>
                <span className="role-badge">
                  {project.admin._id.toString() === user.id ? '👑 Admin' : '👤 Member'}
                </span>
              </div>
              {project.description && (
                <p className="project-description">{project.description}</p>
              )}
              <div className="project-members">
                <strong>Members:</strong>
                <ul>
                  {project.members.map((member) => (
                    <li key={member._id}>{member.name}</li>
                  ))}
                </ul>
              </div>
              <div className="project-actions">
                <button
                  className="btn-primary"
                  onClick={() => navigate(`/projects/${project._id}/tasks`)}
                >
                  View Tasks
                </button>
                {project.admin._id === user.id && (
                  <>
                    <button
                      className="btn-secondary"
                      onClick={() => openManageMembers(project)}
                    >
                      Manage Members
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => handleDeleteProject(project._id)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Projects;
