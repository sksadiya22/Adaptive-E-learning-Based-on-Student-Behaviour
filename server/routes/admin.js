const express = require('express');
const User = require('../models/User');
const Progress = require('../models/Progress');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/students', auth, adminOnly, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/student-analytics/:studentId', auth, adminOnly, async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);
    const progressData = await Progress.find({ userId: req.params.studentId });

    res.json({
      student: { name: student.name, email: student.email },
      courses: progressData.length,
      averageScore: progressData.reduce((sum, p) => sum + p.averageScore, 0) / (progressData.length || 1),
      totalTimeSpent: progressData.reduce((sum, p) => 
        sum + p.topicProgress.reduce((t, tp) => t + tp.timeSpent, 0), 0
      ),
      progressData
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
