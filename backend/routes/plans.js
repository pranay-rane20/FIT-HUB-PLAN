const express = require('express');
const jwt = require('jsonwebtoken');
const Plan = require('../models/Plan');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all plans (public - with preview for non-subscribed users)
router.get('/', async (req, res) => {
  try {
    const plans = await Plan.find().populate('trainer', 'name email');
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single plan (with access control)
router.get('/:id', async (req, res) => {
  try {
    const plan = await Plan.findById(req.params.id).populate('trainer', 'name email');
    
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }

    // Check if user is authenticated
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      // No token - return preview only
      return res.json({
        plan: {
          _id: plan._id,
          title: plan.title,
          price: plan.price,
          duration: plan.duration,
          trainer: plan.trainer
        },
        hasAccess: false
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production');
      const user = await User.findById(decoded.userId);
      
      if (!user) {
        return res.json({
          plan: {
            _id: plan._id,
            title: plan.title,
            price: plan.price,
            duration: plan.duration,
            trainer: plan.trainer
          },
          hasAccess: false
        });
      }

      // Check if user is subscribed
      const isSubscribed = user.subscriptions.some(
        sub => sub.plan.toString() === plan._id.toString()
      );

      // If user is the trainer, give full access
      const isTrainer = plan.trainer._id.toString() === user._id.toString();

      if (isSubscribed || isTrainer) {
        return res.json({ plan, hasAccess: true });
      } else {
        // Return preview only
        return res.json({
          plan: {
            _id: plan._id,
            title: plan.title,
            price: plan.price,
            duration: plan.duration,
            trainer: plan.trainer
          },
          hasAccess: false
        });
      }
    } catch (error) {
      // Invalid token - return preview only
      return res.json({
        plan: {
          _id: plan._id,
          title: plan.title,
          price: plan.price,
          duration: plan.duration,
          trainer: plan.trainer
        },
        hasAccess: false
      });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create plan (trainer only)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'trainer') {
      return res.status(403).json({ message: 'Only trainers can create plans' });
    }

    const { title, description, price, duration } = req.body;

    if (!title || !description || !price || !duration) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const plan = new Plan({
      title,
      description,
      price,
      duration,
      trainer: req.user._id
    });

    await plan.save();
    await plan.populate('trainer', 'name email');

    res.status(201).json(plan);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update plan (trainer only, own plans)
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'trainer') {
      return res.status(403).json({ message: 'Only trainers can update plans' });
    }

    const plan = await Plan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }

    if (plan.trainer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own plans' });
    }

    const { title, description, price, duration } = req.body;
    
    if (title) plan.title = title;
    if (description) plan.description = description;
    if (price !== undefined) plan.price = price;
    if (duration !== undefined) plan.duration = duration;

    await plan.save();
    await plan.populate('trainer', 'name email');

    res.json(plan);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete plan (trainer only, own plans)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'trainer') {
      return res.status(403).json({ message: 'Only trainers can delete plans' });
    }

    const plan = await Plan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }

    if (plan.trainer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own plans' });
    }

    await Plan.findByIdAndDelete(req.params.id);
    res.json({ message: 'Plan deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get trainer's plans
router.get('/trainer/:trainerId', async (req, res) => {
  try {
    const plans = await Plan.find({ trainer: req.params.trainerId })
      .populate('trainer', 'name email');
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

