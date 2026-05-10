import React, { useState, useEffect } from 'react';
import { taskAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = ({ user }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await taskAPI.getDashboardStats();
      setStats(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="dashboard-container">
      <h1>Dashboard</h1>
      {error && <div className="alert alert-error">{error}</div>}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Tasks</h3>
            <p className="stat-number">{stats.totalTasks}</p>
          </div>
          <div className="stat-card">
            <h3>To Do</h3>
            <p className="stat-number" style={{ color: '#f39c12' }}>
              {stats.tasksByStatus['To Do']}
            </p>
          </div>
          <div className="stat-card">
            <h3>In Progress</h3>
            <p className="stat-number" style={{ color: '#3498db' }}>
              {stats.tasksByStatus['In Progress']}
            </p>
          </div>
          <div className="stat-card">
            <h3>Done</h3>
            <p className="stat-number" style={{ color: '#27ae60' }}>
              {stats.tasksByStatus['Done']}
            </p>
          </div>
          <div className="stat-card">
            <h3>Overdue Tasks</h3>
            <p className="stat-number" style={{ color: '#e74c3c' }}>
              {stats.overdueTasks}
            </p>
          </div>
          <div className="stat-card">
            <h3>Your Tasks</h3>
            <p className="stat-number">{stats.assignedTasksCount}</p>
          </div>
        </div>
      )}

      <div className="dashboard-section">
        <h2>Quick Stats</h2>
        <div className="info-box">
          <p>
            Welcome back, <strong>{user?.name}</strong>! You have{' '}
            <strong>{stats?.assignedTasksCount}</strong> tasks assigned to you.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
