import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { format, isAfter, isBefore, addDays } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import ViewToggle from './ViewToggle';
import KanbanBoard from './KanbanBoard';
import GridView from './GridView';
import TaskShareModal from './TaskShareModal';
import CommentsSection from './CommentsSection';
import './TaskList.css';

const TaskList = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    category: '',
    search: ''
  });
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('list');
  const [selectedTask, setSelectedTask] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentsTaskId, setCommentsTaskId] = useState(null);

  // API base URL
  const API_URL = '/api/tasks';

  // Lấy tất cả tasks khi component được mount hoặc filters thay đổi
  useEffect(() => {
    fetchTasks();
  }, [filters, sortBy, sortOrder]);

  // Hàm lấy danh sách tasks từ backend
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.category) params.append('category', filters.category);
      if (filters.search) params.append('search', filters.search);
      params.append('sortBy', sortBy);
      params.append('sortOrder', sortOrder);

      const response = await axios.get(`${API_URL}?${params.toString()}`);
      setTasks(response.data.tasks || response.data);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Không thể tải danh sách công việc';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  // Hàm thêm task mới
  const addTask = async (e) => {
    e.preventDefault();

    if (!newTaskTitle.trim()) {
      toast.error('Vui lòng nhập tiêu đề công việc');
      return;
    }

    try {
      setError(null);
      setLoading(true);
      const response = await axios.post(API_URL, {
        title: newTaskTitle,
        status: 'todo',
        priority: 'medium',
        category: 'General'
      });

      // Thêm task mới vào danh sách
      setTasks([response.data, ...tasks]);
      setNewTaskTitle(''); // Reset form
      toast.success('Thêm công việc thành công!');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Không thể tạo công việc mới';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Error adding task:', err);
    } finally {
      setLoading(false);
    }
  };

  // Hàm toggle completed status
  const toggleTask = async (task) => {
    try {
      setError(null);
      const newStatus = task.status === 'completed' ? 'todo' : 'completed';
      const response = await axios.put(`${API_URL}/${task._id}`, {
        ...task,
        status: newStatus,
        completed: newStatus === 'completed'
      });

      // Cập nhật task trong danh sách
      setTasks(tasks.map(t => t._id === task._id ? response.data : t));
      toast.success(`Đã ${newStatus === 'completed' ? 'hoàn thành' : 'chưa hoàn thành'} công việc!`);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Không thể cập nhật công việc';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Error updating task:', err);
    }
  };

  // Hàm xóa task
  const deleteTask = async (taskId) => {
    if (!window.confirm('Bạn có chắc muốn xóa công việc này?')) {
      return;
    }

    try {
      setError(null);
      await axios.delete(`${API_URL}/${taskId}`);

      // Xóa task khỏi danh sách
      setTasks(tasks.filter(t => t._id !== taskId));
      toast.success('Xóa công việc thành công!');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Không thể xóa công việc';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Error deleting task:', err);
    }
  };

  // Hàm xử lý filter changes
  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  // Hàm xử lý sort changes
  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Hàm kiểm tra task có quá hạn không
  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return isAfter(new Date(), new Date(dueDate)) && !isAfter(new Date(), addDays(new Date(dueDate), 1));
  };

  // Hàm lấy class name cho priority
  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      case 'low': return 'priority-low';
      default: return 'priority-medium';
    }
  };

  // Hàm xử lý thay đổi view mode
  const handleViewChange = (mode) => {
    setViewMode(mode);
  };

  // Hàm xử lý chia sẻ task
  const handleShareTask = (task) => {
    setSelectedTask(task);
    setShowShareModal(true);
  };

  // Hàm xử lý xem comments
  const handleViewComments = (taskId) => {
    setCommentsTaskId(taskId);
    setShowComments(true);
  };

  // Hàm cập nhật task sau khi chia sẻ
  const handleTaskUpdate = (updatedTask) => {
    setTasks(tasks.map(t => t._id === updatedTask._id ? updatedTask : t));
  };

  // Hàm render view dựa trên mode
  const renderView = () => {
    switch (viewMode) {
      case 'kanban':
        return (
          <KanbanBoard
            tasks={tasks}
            onTaskUpdate={async (updatedTask) => {
              try {
                const response = await axios.put(`${API_URL}/${updatedTask._id}`, updatedTask);
                setTasks(tasks.map(t => t._id === updatedTask._id ? response.data : t));
                toast.success('Task updated successfully!');
              } catch (err) {
                toast.error('Failed to update task');
              }
            }}
            onTaskDelete={deleteTask}
            getPriorityClass={getPriorityClass}
            isOverdue={isOverdue}
          />
        );
      case 'grid':
        return (
          <GridView
            tasks={tasks}
            onTaskUpdate={async (updatedTask) => {
              try {
                const response = await axios.put(`${API_URL}/${updatedTask._id}`, updatedTask);
                setTasks(tasks.map(t => t._id === updatedTask._id ? response.data : t));
                toast.success('Task updated successfully!');
              } catch (err) {
                toast.error('Failed to update task');
              }
            }}
            onTaskDelete={deleteTask}
            getPriorityClass={getPriorityClass}
            isOverdue={isOverdue}
          />
        );
      default:
        return renderListView();
    }
  };

  // Hàm render list view
  const renderListView = () => (
    <div className="tasks">
      <AnimatePresence>
        {tasks.length === 0 && !loading && (
          <motion.div
            className="no-tasks"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <p>Chưa có công việc nào. Hãy thêm công việc mới!</p>
          </motion.div>
        )}

        {tasks.map((task) => (
          <motion.div
            key={task._id}
            className={`task-item ${task.status} ${getPriorityClass(task.priority)} ${isOverdue(task.dueDate) ? 'overdue' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            whileHover={{ scale: 1.01 }}
            transition={{ duration: 0.2 }}
          >
            <div className="task-content">
              <input
                type="checkbox"
                checked={task.status === 'completed'}
                onChange={() => toggleTask(task)}
                className="task-checkbox"
              />
              <div className="task-info">
                <span className="task-title">{task.title}</span>
                {task.description && (
                  <p className="task-description">{task.description}</p>
                )}
                <div className="task-meta">
                  <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
                    {task.priority === 'high' ? 'Cao' : task.priority === 'medium' ? 'Trung bình' : 'Thấp'}
                  </span>
                  <span className="category-badge">{task.category}</span>
                  {task.dueDate && (
                    <span className={`due-date ${isOverdue(task.dueDate) ? 'overdue' : ''}`}>
                      {format(new Date(task.dueDate), 'dd/MM/yyyy')}
                    </span>
                  )}
                  {task.tags && task.tags.length > 0 && (
                    <div className="task-tags">
                      {task.tags.map((tag, index) => (
                        <span key={index} className="tag">#{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="task-actions">
              <button
                onClick={() => handleViewComments(task._id)}
                className="comments-button"
                title="View comments"
              >
                💬
              </button>
              <button
                onClick={() => handleShareTask(task)}
                className="share-button"
                title="Share task"
              >
                🔗
              </button>
              <button
                onClick={() => deleteTask(task._id)}
                className="delete-button"
                title="Xóa công việc"
              >
                🗑️
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="task-list-container">
      {/* Welcome message */}
      <div className="welcome-message">
        <h2>Xin chào, {user?.username}!</h2>
        <p>Quản lý công việc của bạn một cách hiệu quả</p>
      </div>

      {/* Form thêm task mới */}
      <form onSubmit={addTask} className="task-form">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="Nhập công việc mới..."
          className="task-input"
        />
        <button type="submit" className="add-button" disabled={loading}>
          {loading ? 'Đang thêm...' : 'Thêm công việc'}
        </button>
      </form>

      {/* Filter và Sort Bar */}
      <div className="filter-sort-bar">
        <div className="filters">
          <input
            type="text"
            placeholder="Tìm kiếm công việc..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="search-input"
          />
          
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="filter-select"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="todo">Chưa làm</option>
            <option value="in-progress">Đang làm</option>
            <option value="completed">Hoàn thành</option>
            <option value="archived">Lưu trữ</option>
          </select>

          <select
            value={filters.priority}
            onChange={(e) => handleFilterChange('priority', e.target.value)}
            className="filter-select"
          >
            <option value="">Tất cả độ ưu tiên</option>
            <option value="high">Cao</option>
            <option value="medium">Trung bình</option>
            <option value="low">Thấp</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="filter-select"
          >
            <option value="">Tất cả danh mục</option>
            <option value="Work">Công việc</option>
            <option value="Personal">Cá nhân</option>
            <option value="Shopping">Mua sắm</option>
            <option value="Health">Sức khỏe</option>
            <option value="General">Chung</option>
          </select>
        </div>

        <div className="sort-options">
          <span>Sắp xếp theo:</span>
          <button
            className={`sort-button ${sortBy === 'createdAt' ? 'active' : ''}`}
            onClick={() => handleSortChange('createdAt')}
          >
            Ngày tạo {sortBy === 'createdAt' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
          <button
            className={`sort-button ${sortBy === 'priority' ? 'active' : ''}`}
            onClick={() => handleSortChange('priority')}
          >
            Độ ưu tiên {sortBy === 'priority' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
          <button
            className={`sort-button ${sortBy === 'dueDate' ? 'active' : ''}`}
            onClick={() => handleSortChange('dueDate')}
          >
            Hạn chót {sortBy === 'dueDate' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
        </div>
        
        <ViewToggle currentView={viewMode} onViewChange={handleViewChange} />
      </div>

      {/* Hiển thị lỗi nếu có */}
      {error && <div className="error-message">{error}</div>}

      {/* Hiển thị loading */}
      {loading && <div className="loading">Đang tải...</div>}

      {/* Render view based on selected mode */}
      {renderView()}

      {/* Thống kê */}
      {tasks.length > 0 && (
        <div className="task-stats">
          <div className="stat-item">
            <span className="stat-number">{tasks.length}</span>
            <span className="stat-label">Tổng cộng</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{tasks.filter(t => t.status === 'completed').length}</span>
            <span className="stat-label">Hoàn thành</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{tasks.filter(t => t.status === 'todo').length}</span>
            <span className="stat-label">Chưa làm</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{tasks.filter(t => t.status === 'in-progress').length}</span>
            <span className="stat-label">Đang làm</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{tasks.filter(t => isOverdue(t.dueDate)).length}</span>
            <span className="stat-label">Quá hạn</span>
          </div>
        </div>
      )}

      {/* Collaboration Modals */}
      <TaskShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        task={selectedTask}
        onTaskUpdate={handleTaskUpdate}
      />
      
      <CommentsSection
        isOpen={showComments}
        onClose={() => setShowComments(false)}
        taskId={commentsTaskId}
      />
    </div>
  );
};

export default TaskList;
