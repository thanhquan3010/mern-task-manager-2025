import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import './TaskShareModal.css';

const TaskShareModal = ({ isOpen, onClose, task, onTaskUpdate }) => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isPublic, setIsPublic] = useState(false);
  const [assignedTo, setAssignedTo] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && task) {
      setSelectedUsers(task.sharedWith || []);
      setIsPublic(task.isPublic || false);
      setAssignedTo(task.assignedTo?._id || '');
      fetchUsers();
    }
  }, [isOpen, task]);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/api/collaboration/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    }
  };

  const handleSearch = async (term) => {
    setSearchTerm(term);
    if (term.length > 2) {
      try {
        const response = await axios.get(`/api/collaboration/users?search=${term}`);
        setUsers(response.data);
      } catch (error) {
        console.error('Error searching users:', error);
      }
    } else if (term.length === 0) {
      fetchUsers();
    }
  };

  const toggleUserSelection = (user) => {
    setSelectedUsers(prev => {
      const isSelected = prev.some(u => u._id === user._id);
      if (isSelected) {
        return prev.filter(u => u._id !== user._id);
      } else {
        return [...prev, user];
      }
    });
  };

  const handleShare = async () => {
    try {
      setLoading(true);
      const userIds = selectedUsers.map(user => user._id);
      
      const response = await axios.post(`/api/collaboration/share-task/${task._id}`, {
        userIds,
        isPublic
      });

      onTaskUpdate(response.data);
      toast.success('Task shared successfully!');
      onClose();
    } catch (error) {
      console.error('Error sharing task:', error);
      toast.error('Failed to share task');
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async () => {
    try {
      setLoading(true);
      
      const response = await axios.post(`/api/collaboration/assign-task/${task._id}`, {
        assignedTo: assignedTo || null
      });

      onTaskUpdate(response.data);
      toast.success('Task assigned successfully!');
      onClose();
    } catch (error) {
      console.error('Error assigning task:', error);
      toast.error('Failed to assign task');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !task) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="modal-content"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-header">
            <h2>Share & Assign Task</h2>
            <button className="close-button" onClick={onClose}>×</button>
          </div>

          <div className="modal-body">
            <div className="task-info">
              <h3>{task.title}</h3>
              <p>Share this task with other users or assign it to someone</p>
            </div>

            {/* Share Section */}
            <div className="share-section">
              <h4>Share with Users</h4>
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="search-input"
                />
              </div>
              
              <div className="users-list">
                {users.map((user) => {
                  const isSelected = selectedUsers.some(u => u._id === user._id);
                  return (
                    <div
                      key={user._id}
                      className={`user-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleUserSelection(user)}
                    >
                      <img src={user.avatar || 'https://www.gravatar.com/avatar/?d=mp'} alt={user.username} className="user-avatar" />
                      <div className="user-info">
                        <span className="user-name">{user.username}</span>
                        <span className="user-email">{user.email}</span>
                      </div>
                      {isSelected && <span className="checkmark">✓</span>}
                    </div>
                  );
                })}
              </div>

              <div className="public-option">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                  />
                  <span>Make task public (visible to everyone)</span>
                </label>
              </div>
            </div>

            {/* Assign Section */}
            <div className="assign-section">
              <h4>Assign to User</h4>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="assign-select"
              >
                <option value="">Select user to assign...</option>
                {users.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.username} ({user.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Current Sharing Info */}
            {(task.sharedWith?.length > 0 || task.assignedTo || task.isPublic) && (
              <div className="current-sharing">
                <h4>Currently Shared</h4>
                {task.isPublic && (
                  <div className="sharing-item">
                    <span className="sharing-icon">🌐</span>
                    <span>Public (visible to everyone)</span>
                  </div>
                )}
                {task.sharedWith?.map((user) => (
                  <div key={user._id} className="sharing-item">
                    <img src={user.avatar || 'https://www.gravatar.com/avatar/?d=mp'} alt={user.username} className="sharing-avatar" />
                    <span>{user.username}</span>
                  </div>
                ))}
                {task.assignedTo && (
                  <div className="sharing-item">
                    <span className="sharing-icon">👤</span>
                    <span>Assigned to: {task.assignedTo.username}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button className="cancel-button" onClick={onClose}>
              Cancel
            </button>
            <button
              className="share-button"
              onClick={handleShare}
              disabled={loading}
            >
              {loading ? 'Sharing...' : 'Share Task'}
            </button>
            <button
              className="assign-button"
              onClick={handleAssign}
              disabled={loading}
            >
              {loading ? 'Assigning...' : 'Assign Task'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TaskShareModal;
