const express = require('express');
const User = require('../models/User');
const Plan = require('../models/Plan');
const auth = require('../middleware/auth');

const router = express.Router();

// Subscribe to a plan
router.post('/:planId', auth, async (req, res) => {
  try {
    if (req.user.role === 'trainer') {
      return res.status(403).json({ message: 'Trainers cannot subscribe to plans' });
    }

    const plan = await Plan.findById(req.params.planId);
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }

    const user = await User.findById(req.user._id);
    
    // Check if already subscribed
    const alreadySubscribed = user.subscriptions.some(
      sub => sub.plan.toString() === plan._id.toString()
    );

    if (alreadySubscribed) {
      return res.status(400).json({ message: 'Already subscribed to this plan' });
    }

    // Add subscription (simulate payment - no real payment gateway)
    user.subscriptions.push({
      plan: plan._id,
      subscribedAt: new Date()
    });

    await user.save();

    res.json({ message: 'Successfully subscribed to plan', subscription: user.subscriptions[user.subscriptions.length - 1] });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's subscriptions
router.get('/my-subscriptions', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('subscriptions.plan');
    res.json(user.subscriptions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Check if user is subscribed to a plan
router.get('/check/:planId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const isSubscribed = user.subscriptions.some(
      sub => sub.plan.toString() === req.params.planId
    );
    res.json({ isSubscribed });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

