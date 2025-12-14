import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import './PlanDetails.css';

const PlanDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [plan, setPlan] = useState(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPlan();
  }, [id, user]);

  const fetchPlan = async () => {
    try {
      const response = await api.get(`/plans/${id}`);
      setPlan(response.data.plan);
      setHasAccess(response.data.hasAccess);
      
      // Check subscription status if user is logged in
      if (user) {
        try {
          const subResponse = await api.get(`/subscriptions/check/${id}`);
          setIsSubscribed(subResponse.data.isSubscribed);
        } catch (error) {
          // Ignore subscription check errors
        }
      }
    } catch (error) {
      setError('Failed to load plan details.');
      console.error('Error fetching plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      await api.post(`/subscriptions/${id}`);
      setSuccess('Successfully subscribed to this plan!');
      setIsSubscribed(true);
      setHasAccess(true);
      fetchPlan();
    } catch (error) {
      setError(error.response?.data?.message || 'Subscription failed. Please try again.');
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!plan) {
    return <div className="container">Plan not found.</div>;
  }

  return (
    <div className="container">
      <div className="plan-details">
        <div className="plan-header">
          <h1>{plan.title}</h1>
          <Link to={`/trainers/${plan.trainer._id || plan.trainer}`} className="trainer-link">
            by {plan.trainer?.name || 'Unknown Trainer'}
          </Link>
        </div>

        <div className="plan-meta">
          <div className="meta-item">
            <span className="meta-label">Price:</span>
            <span className="meta-value price">${plan.price}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Duration:</span>
            <span className="meta-value">{plan.duration} days</span>
          </div>
        </div>

        {hasAccess ? (
          <div className="plan-content">
            <h2>Description</h2>
            <p className="plan-description">{plan.description}</p>
            {isSubscribed && (
              <div className="subscription-badge">
                ✓ You are subscribed to this plan
              </div>
            )}
          </div>
        ) : (
          <div className="plan-preview">
            <div className="preview-message">
              <p>🔒 This is a preview. Subscribe to view the full plan details.</p>
            </div>
            {user ? (
              <button onClick={handleSubscribe} className="btn btn-success btn-large">
                Subscribe Now - ${plan.price}
              </button>
            ) : (
              <div>
                <p>Please login to subscribe to this plan.</p>
                <Link to="/login" className="btn btn-primary">
                  Login
                </Link>
              </div>
            )}
          </div>
        )}

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}
      </div>
    </div>
  );
};

export default PlanDetails;

