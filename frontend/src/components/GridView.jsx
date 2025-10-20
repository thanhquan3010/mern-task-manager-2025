import React from 'react';
import { motion } from 'framer-motion';
import { format, isAfter, isBefore, addDays } from 'date-fns';
import './GridView.css';

const GridView = ({ tasks, onTaskUpdate, onTaskDelete, getPriorityClass, isOverdue }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3
      }
    }
  };

  const TaskCard = ({ task }) => (
    <motion.div
      className={`grid-task-card ${getPriorityClass(task.priority)} ${isOverdue(task.dueDate) ? 'overdue' : ''}`}
      variants={itemVariants}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="task-card-header">
        <h4 className="task-title">{task.title}</h4>
        <div className="task-actions">
          <button
            className="task-toggle"
            onClick={() => onTaskUpdate({
              ...task,
              status: task.status === 'completed' ? 'todo' : 'completed',
              completed: task.status !== 'completed'
            })}
            title={task.status === 'completed' ? 'Mark as incomplete' : 'Mark as complete'}
          >
            {task.status === 'completed' ? '✅' : '⭕'}
          </button>
          <button
            className="task-delete"
            onClick={() => onTaskDelete(task._id)}
            title="Delete task"
          >
            🗑️
          </button>
        </div>
      </div>
      
      {task.description && (
        <p className="task-description">{task.description}</p>
      )}
      
      <div className="task-meta">
        <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
          {task.priority === 'high' ? 'High' : task.priority === 'medium' ? 'Medium' : 'Low'}
        </span>
        <span className="category-badge">{task.category}</span>
        {task.dueDate && (
          <span className={`due-date ${isOverdue(task.dueDate) ? 'overdue' : ''}`}>
            {format(new Date(task.dueDate), 'MMM dd')}
          </span>
        )}
      </div>
      
      {task.tags && task.tags.length > 0 && (
        <div className="task-tags">
          {task.tags.map((tag, index) => (
            <span key={index} className="tag">#{tag}</span>
          ))}
        </div>
      )}
      
      <div className="task-footer">
        <span className="task-status">{task.status}</span>
        <span className="task-date">
          {format(new Date(task.createdAt), 'MMM dd, yyyy')}
        </span>
      </div>
    </motion.div>
  );

  return (
    <motion.div
      className="grid-view"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {tasks.length === 0 ? (
        <div className="empty-grid">
          <p>No tasks found. Create a new task to get started!</p>
        </div>
      ) : (
        <div className="grid-container">
          {tasks.map((task) => (
            <TaskCard key={task._id} task={task} />
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default GridView;
