import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import './TrainerDashboard.css';

const TrainerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    duration: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user && user.role === 'trainer') {
      fetchPlans();
    }
  }, [user]);

  const fetchPlans = async () => {
    try {
      const response = await api.get(`/plans/trainer/${user._id}`);
      setPlans(response.data);
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingPlan) {
        await api.put(`/plans/${editingPlan._id}`, formData);
        setSuccess('Plan updated successfully!');
      } else {
        await api.post('/plans', formData);
        setSuccess('Plan created successfully!');
      }
      setFormData({ title: '', description: '', price: '', duration: '' });
      setShowForm(false);
      setEditingPlan(null);
      fetchPlans();
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed. Please try again.');
    }
  };

  const handleEdit = (plan) => {
    setEditingPlan(plan);
    setFormData({
      title: plan.title,
      description: plan.description,
      price: plan.price,
      duration: plan.duration
    });
    setShowForm(true);
  };

  const handleDelete = async (planId) => {
    if (!window.confirm('Are you sure you want to delete this plan?')) {
      return;
    }

    try {
      await api.delete(`/plans/${planId}`);
      setSuccess('Plan deleted successfully!');
      fetchPlans();
    } catch (error) {
      setError(error.response?.data?.message || 'Delete failed. Please try again.');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingPlan(null);
    setFormData({ title: '', description: '', price: '', duration: '' });
    setError('');
    setSuccess('');
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>Trainer Dashboard</h1>
        <button
          onClick={() => {
            setShowForm(!showForm);
            if (showForm) handleCancel();
          }}
          className="btn btn-primary"
        >
          {showForm ? 'Cancel' : 'Create New Plan'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h2>{editingPlan ? 'Edit Plan' : 'Create New Plan'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Price ($)</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              <div className="form-group">
                <label>Duration (days)</label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>
            </div>
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
            <button type="submit" className="btn btn-primary">
              {editingPlan ? 'Update Plan' : 'Create Plan'}
            </button>
          </form>
        </div>
      )}

      <h2>My Plans</h2>
      {plans.length === 0 ? (
        <p>You haven't created any plans yet. Create your first plan!</p>
      ) : (
        <div className="grid">
          {plans.map((plan) => (
            <div key={plan._id} className="plan-card">
              <h3>{plan.title}</h3>
              <p className="plan-description">{plan.description}</p>
              <div className="plan-info">
                <span className="price">${plan.price}</span>
                <span className="duration">{plan.duration} days</span>
              </div>
              <div className="plan-actions">
                <button
                  onClick={() => handleEdit(plan)}
                  className="btn btn-secondary"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(plan._id)}
                  className="btn btn-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TrainerDashboard;

