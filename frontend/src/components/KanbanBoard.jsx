import React from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { motion } from 'framer-motion';
import { format, isAfter, isBefore, addDays } from 'date-fns';
import './KanbanBoard.css';

const KanbanBoard = ({ tasks, onTaskUpdate, onTaskDelete, getPriorityClass, isOverdue }) => {
  const columns = [
    { id: 'todo', title: 'To Do', color: '#6c757d' },
    { id: 'in-progress', title: 'In Progress', color: '#007bff' },
    { id: 'completed', title: 'Completed', color: '#28a745' },
    { id: 'archived', title: 'Archived', color: '#6c757d' }
  ];

  const getTasksByStatus = (status) => {
    return tasks.filter(task => task.status === status);
  };

  const handleDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const task = tasks.find(t => t._id === draggableId);
    if (!task) return;

    const newStatus = destination.droppableId;
    const updatedTask = {
      ...task,
      status: newStatus,
      completed: newStatus === 'completed'
    };

    onTaskUpdate(updatedTask);
  };

  const TaskCard = ({ task, index }) => (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <motion.div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`kanban-task ${getPriorityClass(task.priority)} ${isOverdue(task.dueDate) ? 'overdue' : ''}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          whileHover={{ scale: 1.02 }}
          whileDrag={{ scale: 1.05, rotate: 2 }}
          style={{
            ...provided.draggableProps.style,
            opacity: snapshot.isDragging ? 0.8 : 1
          }}
        >
          <div className="task-header">
            <h4 className="task-title">{task.title}</h4>
            <button
              className="task-delete"
              onClick={() => onTaskDelete(task._id)}
              title="Delete task"
            >
              🗑️
            </button>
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
              {task.tags.map((tag, tagIndex) => (
                <span key={tagIndex} className="tag">#{tag}</span>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </Draggable>
  );

  return (
    <div className="kanban-board">
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="kanban-columns">
          {columns.map((column) => (
            <div key={column.id} className="kanban-column">
              <div 
                className="column-header"
                style={{ borderLeftColor: column.color }}
              >
                <h3>{column.title}</h3>
                <span className="task-count">
                  {getTasksByStatus(column.id).length}
                </span>
              </div>
              
              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`column-content ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                  >
                    {getTasksByStatus(column.id).map((task, index) => (
                      <TaskCard key={task._id} task={task} index={index} />
                    ))}
                    {provided.placeholder}
                    
                    {getTasksByStatus(column.id).length === 0 && (
                      <div className="empty-column">
                        <p>No tasks in this column</p>
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
};

export default KanbanBoard;
