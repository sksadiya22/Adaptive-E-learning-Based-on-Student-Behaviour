const express = require('express');
const Progress = require('../models/Progress');
const User = require('../models/User');
const Course = require('../models/Course');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get user performance data for all courses - MUST be before /:courseId route
router.get('/user-performance', auth, async (req, res) => {
  try {
    const performanceData = await Progress.find({ userId: req.userId }).populate('courseId');
    res.json(performanceData);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get progress for specific course
router.get('/:courseId', auth, async (req, res) => {
  try {
    let progress = await Progress.findOne({ userId: req.userId, courseId: req.params.courseId });
    if (!progress) {
      progress = new Progress({ userId: req.userId, courseId: req.params.courseId });
      await progress.save();
    }
    res.json(progress);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update performance settings
router.put('/:progressId', auth, async (req, res) => {
  try {
    const { studyStreak, currentDifficulty, sessionsPerWeek } = req.body;
    const progress = await Progress.findByIdAndUpdate(
      req.params.progressId,
      { studyStreak, currentDifficulty, sessionsPerWeek },
      { new: true }
    );
    res.json(progress);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/track-time', auth, async (req, res) => {
  try {
    const { courseId, topicId, timeSpent } = req.body;
    let progress = await Progress.findOne({ userId: req.userId, courseId });
    
    if (!progress) {
      progress = new Progress({ userId: req.userId, courseId });
    }

    const topicProgress = progress.topicProgress.find(t => t.topicId.toString() === topicId);
    if (topicProgress) {
      topicProgress.timeSpent += timeSpent;
      topicProgress.lastAccessed = new Date();
    } else {
      progress.topicProgress.push({ topicId, timeSpent, lastAccessed: new Date() });
    }

    await progress.save();
    res.json({ message: 'Time tracked' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Mark topic as viewed
router.post('/mark-viewed', auth, async (req, res) => {
  try {
    const { courseId, topicId } = req.body;
    
    if (!courseId || !topicId) {
      return res.status(400).json({ message: 'courseId and topicId required' });
    }

    let progress = await Progress.findOne({ userId: req.userId, courseId });
    
    if (!progress) {
      progress = new Progress({ userId: req.userId, courseId });
    }

    let topicProgress = progress.topicProgress.find(t => t.topicId.toString() === topicId);
    
    if (topicProgress) {
      topicProgress.viewed = true;
      topicProgress.completed = true;
    } else {
      progress.topicProgress.push({ 
        topicId, 
        viewed: true, 
        completed: true,
        lastAccessed: new Date() 
      });
    }

    // Recalculate overall progress
    const completedTopics = progress.topicProgress.filter(t => t.completed).length;
    const totalTopics = progress.topicProgress.length;
    progress.overallProgress = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;
    progress.lastActivityDate = new Date();

    // Check if course is completed (100% progress)
    if (progress.overallProgress === 100 && !progress.courseCompleted) {
      progress.courseCompleted = true;
      progress.completionDate = new Date();
    }

    await progress.save();
    res.json({ 
      message: 'Topic marked as viewed', 
      progress: topicProgress,
      overallProgress: progress.overallProgress,
      courseCompleted: progress.courseCompleted
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
