import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays, subWeeks, subMonths } from 'date-fns';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const { isDarkMode } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('week');
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    overdue: 0,
    completionRate: 0
  });

  useEffect(() => {
    fetchTasks();
  }, [timeRange]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/tasks');
      setTasks(response.data.tasks || response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tasks.length > 0) {
      calculateStats();
    }
  }, [tasks, timeRange]);

  const calculateStats = () => {
    const now = new Date();
    let filteredTasks = tasks;

    // Filter tasks based on time range
    switch (timeRange) {
      case 'week':
        filteredTasks = tasks.filter(task => {
          const taskDate = new Date(task.createdAt);
          return taskDate >= startOfWeek(now) && taskDate <= endOfWeek(now);
        });
        break;
      case 'month':
        filteredTasks = tasks.filter(task => {
          const taskDate = new Date(task.createdAt);
          return taskDate >= startOfMonth(now) && taskDate <= endOfMonth(now);
        });
        break;
      case 'all':
      default:
        filteredTasks = tasks;
        break;
    }

    const total = filteredTasks.length;
    const completed = filteredTasks.filter(task => task.status === 'completed').length;
    const pending = filteredTasks.filter(task => task.status === 'todo' || task.status === 'in-progress').length;
    const overdue = filteredTasks.filter(task => {
      if (!task.dueDate) return false;
      return new Date(task.dueDate) < now && task.status !== 'completed';
    }).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    setStats({ total, completed, pending, overdue, completionRate });
  };

  // Prepare data for charts
  const getPriorityData = () => {
    const priorityCounts = tasks.reduce((acc, task) => {
      acc[task.priority] = (acc[task.priority] || 0) + 1;
      return acc;
    }, {});

    return [
      { name: 'High', value: priorityCounts.high || 0, color: '#ff6b6b' },
      { name: 'Medium', value: priorityCounts.medium || 0, color: '#ffa726' },
      { name: 'Low', value: priorityCounts.low || 0, color: '#66bb6a' }
    ];
  };

  const getStatusData = () => {
    const statusCounts = tasks.reduce((acc, task) => {
      acc[task.status] = (acc[task.status] || 0) + 1;
      return acc;
    }, {});

    return [
      { name: 'Completed', value: statusCounts.completed || 0, color: '#66bb6a' },
      { name: 'In Progress', value: statusCounts['in-progress'] || 0, color: '#42a5f5' },
      { name: 'Todo', value: statusCounts.todo || 0, color: '#9e9e9e' },
      { name: 'Archived', value: statusCounts.archived || 0, color: '#6c757d' }
    ];
  };

  const getCategoryData = () => {
    const categoryCounts = tasks.reduce((acc, task) => {
      acc[task.category] = (acc[task.category] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(categoryCounts).map(([category, count]) => ({
      name: category,
      value: count
    }));
  };

  const getWeeklyProgress = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, 'MMM dd'),
        completed: 0,
        created: 0
      };
    });

    tasks.forEach(task => {
      const taskDate = new Date(task.createdAt);
      const dayIndex = Math.floor((new Date() - taskDate) / (1000 * 60 * 60 * 24));
      
      if (dayIndex >= 0 && dayIndex < 7) {
        last7Days[6 - dayIndex].created++;
        if (task.status === 'completed') {
          last7Days[6 - dayIndex].completed++;
        }
      }
    });

    return last7Days;
  };

  const getMonthlyTrend = () => {
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const date = subMonths(new Date(), 5 - i);
      return {
        month: format(date, 'MMM'),
        tasks: 0,
        completed: 0
      };
    });

    tasks.forEach(task => {
      const taskDate = new Date(task.createdAt);
      const monthIndex = Math.floor((new Date() - taskDate) / (1000 * 60 * 60 * 24 * 30));
      
      if (monthIndex >= 0 && monthIndex < 6) {
        last6Months[5 - monthIndex].tasks++;
        if (task.status === 'completed') {
          last6Months[5 - monthIndex].completed++;
        }
      }
    });

    return last6Months;
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="dashboard-controls">
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="time-range-select"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>{stats.total}</h3>
            <p>Total Tasks</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{stats.completed}</h3>
            <p>Completed</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>{stats.pending}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3>{stats.overdue}</h3>
            <p>Overdue</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-content">
            <h3>{stats.completionRate}%</h3>
            <p>Completion Rate</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Priority Distribution */}
        <div className="chart-container">
          <h3>Task Priority Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={getPriorityData()}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
              >
                {getPriorityData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="chart-container">
          <h3>Task Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={getStatusData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly Progress */}
        <div className="chart-container">
          <h3>Weekly Progress</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={getWeeklyProgress()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="created" stackId="1" stroke="#8884d8" fill="#8884d8" />
              <Area type="monotone" dataKey="completed" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Trend */}
        <div className="chart-container">
          <h3>Monthly Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={getMonthlyTrend()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="tasks" stroke="#8884d8" strokeWidth={2} />
              <Line type="monotone" dataKey="completed" stroke="#82ca9d" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="chart-container">
          <h3>Tasks by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={getCategoryData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#ffc658" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activity */}
        <div className="chart-container">
          <h3>Recent Activity</h3>
          <div className="recent-activity">
            {tasks.slice(0, 5).map((task, index) => (
              <div key={task._id} className="activity-item">
                <div className="activity-icon">
                  {task.status === 'completed' ? '✅' : '📝'}
                </div>
                <div className="activity-content">
                  <p className="activity-title">{task.title}</p>
                  <p className="activity-meta">
                    {task.priority} • {task.category} • {format(new Date(task.createdAt), 'MMM dd')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
