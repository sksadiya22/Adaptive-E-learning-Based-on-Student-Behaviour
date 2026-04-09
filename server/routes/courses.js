const express = require('express');
const Course = require('../models/Course');
const User = require('../models/User');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const course = new Course({ ...req.body, instructor: req.userId });
    await course.save();
    res.status(201).json(course);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get enrolled courses for current user - MUST be before /:id route
router.get('/enrolled', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('enrolledCourses');
    res.json(user.enrolledCourses || []);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get all courses
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find().populate('instructor', 'name');
    res.json(courses);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get single course by ID
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('instructor', 'name');
    res.json(course);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Enroll in course
router.post('/:id/enroll', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user.enrolledCourses.includes(req.params.id)) {
      user.enrolledCourses.push(req.params.id);
      await user.save();
    }
    res.json({ message: 'Enrolled successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
