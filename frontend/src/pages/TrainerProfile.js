import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import './TrainerProfile.css';

const TrainerProfile = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [trainer, setTrainer] = useState(null);
  const [plans, setPlans] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchTrainerProfile();
    if (user && user.role === 'user') {
      checkFollowStatus();
    }
  }, [id, user]);

  const fetchTrainerProfile = async () => {
    try {
      const response = await api.get(`/trainers/${id}`);
      setTrainer(response.data.trainer);
      setPlans(response.data.plans);
    } catch (error) {
      setError('Failed to load trainer profile.');
      console.error('Error fetching trainer:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkFollowStatus = async () => {
    try {
      const response = await api.get(`/trainers/${id}/follow-status`);
      setIsFollowing(response.data.isFollowing);
    } catch (error) {
      console.error('Error checking follow status:', error);
    }
  };

  const handleFollowToggle = async () => {
    if (!user) {
      setError('Please login to follow trainers.');
      return;
    }

    if (user.role === 'trainer') {
      setError('Trainers cannot follow other trainers.');
      return;
    }

    try {
      const response = await api.post(`/trainers/${id}/follow`);
      setIsFollowing(response.data.isFollowing);
      setSuccess(
        response.data.isFollowing
          ? 'You are now following this trainer!'
          : 'You unfollowed this trainer.'
      );
      setError('');
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed. Please try again.');
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!trainer) {
    return <div className="container">Trainer not found.</div>;
  }

  return (
    <div className="container">
      <div className="trainer-profile">
        <div className="profile-header">
          <div className="profile-info">
            <h1>{trainer.name}</h1>
            <p className="trainer-email">{trainer.email}</p>
            <span className="trainer-badge">Certified Trainer</span>
          </div>
          {user && user.role === 'user' && (
            <button
              onClick={handleFollowToggle}
              className={`btn ${isFollowing ? 'btn-secondary' : 'btn-primary'}`}
            >
              {isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="trainer-plans-section">
          <h2>Fitness Plans</h2>
          {plans.length === 0 ? (
            <p>This trainer hasn't created any plans yet.</p>
          ) : (
            <div className="grid">
              {plans.map((plan) => (
                <div key={plan._id} className="plan-card">
                  <h3>{plan.title}</h3>
                  <div className="plan-info">
                    <span className="price">${plan.price}</span>
                    <span className="duration">{plan.duration} days</span>
                  </div>
                  <Link
                    to={`/plans/${plan._id}`}
                    className="btn btn-primary btn-block"
                  >
                    View Details
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrainerProfile;

