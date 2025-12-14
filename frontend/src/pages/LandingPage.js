import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import './LandingPage.css';

const LandingPage = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await api.get('/plans');
      setPlans(response.data);
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="landing-page">
      <div className="hero-section">
        <h1>Welcome to Fit Plan Hub</h1>
        <p>Discover personalized fitness plans from certified trainers</p>
      </div>
      <div className="container">
        <h2>Available Fitness Plans</h2>
        {plans.length === 0 ? (
          <p>No plans available yet. Be the first trainer to create one!</p>
        ) : (
          <div className="grid">
            {plans.map((plan) => (
              <div key={plan._id} className="plan-card">
                <h3>{plan.title}</h3>
                <p className="trainer-name">by {plan.trainer?.name || 'Unknown'}</p>
                <div className="plan-info">
                  <span className="price">${plan.price}</span>
                  <span className="duration">{plan.duration} days</span>
                </div>
                <Link to={`/plans/${plan._id}`} className="btn btn-primary">
                  View Details
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LandingPage;

