import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import './UserFeed.css';

const UserFeed = () => {
  const { user } = useContext(AuthContext);
  const [feedItems, setFeedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role === 'user') {
      fetchFeed();
    }
  }, [user]);

  const fetchFeed = async () => {
    try {
      const response = await api.get('/feed');
      setFeedItems(response.data);
    } catch (error) {
      console.error('Error fetching feed:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <h1>My Personalized Feed</h1>
      <p className="feed-subtitle">
        Plans from trainers you follow and your subscriptions
      </p>

      {feedItems.length === 0 ? (
        <div className="empty-feed">
          <p>Your feed is empty. Start following trainers to see their plans!</p>
          <Link to="/" className="btn btn-primary">
            Browse All Plans
          </Link>
        </div>
      ) : (
        <div className="feed-grid">
          {feedItems.map((item) => (
            <div key={item.plan._id} className="feed-card">
              <div className="feed-header">
                <h3>{item.plan.title}</h3>
                {item.isSubscribed && (
                  <span className="subscribed-badge">Subscribed</span>
                )}
              </div>
              <Link
                to={`/trainers/${item.plan.trainer._id}`}
                className="trainer-name"
              >
                by {item.plan.trainer.name}
              </Link>
              <p className="plan-description">
                {item.plan.description || 'No description available'}
              </p>
              <div className="plan-info">
                <span className="price">${item.plan.price}</span>
                <span className="duration">{item.plan.duration} days</span>
              </div>
              <Link
                to={`/plans/${item.plan._id}`}
                className="btn btn-primary btn-block"
              >
                View Plan
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserFeed;

