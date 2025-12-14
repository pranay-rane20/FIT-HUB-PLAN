const express = require('express');
const User = require('../models/User');
const Plan = require('../models/Plan');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all trainers
router.get('/', async (req, res) => {
  try {
    const trainers = await User.find({ role: 'trainer' }).select('name email');
    res.json(trainers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single trainer profile
router.get('/:trainerId', async (req, res) => {
  try {
    const trainer = await User.findById(req.params.trainerId).select('name email role');
    
    if (!trainer || trainer.role !== 'trainer') {
      return res.status(404).json({ message: 'Trainer not found' });
    }

    const plans = await Plan.find({ trainer: trainer._id });
    
    res.json({
      trainer,
      plans: plans.map(plan => ({
        _id: plan._id,
        title: plan.title,
        price: plan.price,
        duration: plan.duration
      }))
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Follow/Unfollow trainer
router.post('/:trainerId/follow', auth, async (req, res) => {
  try {
    if (req.user.role === 'trainer') {
      return res.status(403).json({ message: 'Trainers cannot follow other trainers' });
    }

    const trainer = await User.findById(req.params.trainerId);
    if (!trainer || trainer.role !== 'trainer') {
      return res.status(404).json({ message: 'Trainer not found' });
    }

    const user = await User.findById(req.user._id);
    const isFollowing = user.following.some(
      id => id.toString() === trainer._id.toString()
    );

    if (isFollowing) {
      // Unfollow
      user.following = user.following.filter(
        id => id.toString() !== trainer._id.toString()
      );
      await user.save();
      res.json({ message: 'Unfollowed trainer', isFollowing: false });
    } else {
      // Follow
      user.following.push(trainer._id);
      await user.save();
      res.json({ message: 'Following trainer', isFollowing: true });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Check if user is following a trainer
router.get('/:trainerId/follow-status', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const isFollowing = user.following.some(
      id => id.toString() === req.params.trainerId
    );
    res.json({ isFollowing });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get trainers user follows
router.get('/following/list', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('following', 'name email');
    res.json(user.following);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

