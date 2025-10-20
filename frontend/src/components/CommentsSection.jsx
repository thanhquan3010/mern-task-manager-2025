import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import './CommentsSection.css';

const CommentsSection = ({ taskId, isOpen, onClose }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && taskId) {
      fetchComments();
    }
  }, [isOpen, taskId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/collaboration/comments/${taskId}`);
      setComments(response.data);
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast.error('Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      const response = await axios.post(`/api/collaboration/comments/${taskId}`, {
        content: newComment.trim()
      });

      setComments(prev => [...prev, response.data]);
      setNewComment('');
      toast.success('Comment added successfully!');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await axios.delete(`/api/collaboration/comments/${commentId}`);
      setComments(prev => prev.filter(comment => comment._id !== commentId));
      toast.success('Comment deleted successfully!');
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast.error('Failed to delete comment');
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      className="comments-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="comments-modal"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="comments-header">
          <h2>Comments</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="comments-body">
          {loading ? (
            <div className="loading-comments">
              <div className="loading-spinner"></div>
              <p>Loading comments...</p>
            </div>
          ) : (
            <div className="comments-list">
              <AnimatePresence>
                {comments.length === 0 ? (
                  <motion.div
                    className="no-comments"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <p>No comments yet. Be the first to comment!</p>
                  </motion.div>
                ) : (
                  comments.map((comment) => (
                    <motion.div
                      key={comment._id}
                      className="comment-item"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="comment-header">
                        <div className="comment-author">
                          <img
                            src={comment.userId.avatar || 'https://www.gravatar.com/avatar/?d=mp'}
                            alt={comment.userId.username}
                            className="author-avatar"
                          />
                          <div className="author-info">
                            <span className="author-name">{comment.userId.username}</span>
                            <span className="comment-date">
                              {format(new Date(comment.createdAt), 'MMM dd, yyyy HH:mm')}
                            </span>
                          </div>
                        </div>
                        <button
                          className="delete-comment"
                          onClick={() => handleDeleteComment(comment._id)}
                          title="Delete comment"
                        >
                          🗑️
                        </button>
                      </div>
                      <div className="comment-content">
                        <p>{comment.content}</p>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmitComment} className="comment-form">
          <div className="comment-input-container">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="comment-input"
              rows="3"
              disabled={submitting}
            />
            <button
              type="submit"
              className="submit-comment"
              disabled={!newComment.trim() || submitting}
            >
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default CommentsSection;
