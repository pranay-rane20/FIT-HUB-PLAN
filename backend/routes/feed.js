const express = require('express');
const User = require('../models/User');
const Plan = require('../models/Plan');
const auth = require('../middleware/auth');

const router = express.Router();

// Get personalized feed
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Get plans from trainers user follows
    const followedTrainerPlans = await Plan.find({
      trainer: { $in: user.following }
    }).populate('trainer', 'name email');

    // Get user's subscriptions
    const subscribedPlanIds = user.subscriptions.map(sub => sub.plan.toString());

    // Format feed items
    const feedItems = followedTrainerPlans.map(plan => ({
      plan: {
        _id: plan._id,
        title: plan.title,
        description: plan.description,
        price: plan.price,
        duration: plan.duration,
        trainer: plan.trainer
      },
      isSubscribed: subscribedPlanIds.includes(plan._id.toString()),
      isFromFollowedTrainer: true
    }));

    // Also include user's subscribed plans
    const subscribedPlans = await Plan.find({
      _id: { $in: user.subscriptions.map(sub => sub.plan) }
    }).populate('trainer', 'name email');

    subscribedPlans.forEach(plan => {
      const alreadyInFeed = feedItems.some(
        item => item.plan._id.toString() === plan._id.toString()
      );
      if (!alreadyInFeed) {
        feedItems.push({
          plan: {
            _id: plan._id,
            title: plan.title,
            description: plan.description,
            price: plan.price,
            duration: plan.duration,
            trainer: plan.trainer
          },
          isSubscribed: true,
          isFromFollowedTrainer: user.following.some(
            id => id.toString() === plan.trainer._id.toString()
          )
        });
      }
    });

    res.json(feedItems);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

