const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const User = require('../models/User');
const Progress = require('../models/Progress');
const Recommendation = require('../models/Recommendation');
const Course = require('../models/Course');
const aiRecommendationEngine = require('../services/aiRecommendationEngine');

/**
 * GET /api/adaptive/recommendations/:courseId
 * Get AI-powered recommendations for a student
 */
router.get('/recommendations/:courseId', auth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    // Get student progress
    const progress = await Progress.findOne({ userId, courseId });
    if (!progress) {
      return res.status(404).json({ message: 'Progress not found' });
    }

    // Get user data
    const user = await User.findById(userId);

    // Prepare student data for AI
    const studentData = {
      studentId: userId,
      name: user.name,
      completedTopics: progress.topicProgress
        .filter(t => t.completed)
        .map(t => t.title),
      weakTopics: progress.learningPatterns?.weakAreas?.map(a => a.topic) || [],
      strongTopics: progress.learningPatterns?.strengthAreas?.map(a => a.topic) || [],
      averageScore: progress.averageScore,
      learningStyle: progress.learningStyle,
      recentScores: progress.recentScores || [],
      timeSpentPerTopic: progress.topicScores || {},
      enrolledCourses: user.enrolledCourses || []
    };

    // Generate recommendations using AI
    const aiRecommendations = await aiRecommendationEngine.generateRecommendations(studentData);

    // Save recommendations to database
    const recommendation = new Recommendation({
      userId,
      courseId,
      recommendedTopics: aiRecommendations.recommendations.nextTopics || [],
      suggestedResources: aiRecommendations.recommendations.resources || [],
      practiceAreas: aiRecommendations.recommendations.practiceAreas || [],
      learningPatterns: aiRecommendationEngine.analyzeLearningPatterns(progress),
      suggestedDifficulty: aiRecommendationEngine.suggestDifficultyLevel(studentData),
      streakMessage: aiRecommendationEngine.generateStreakMessage(progress.studyStreak),
      motivationalInsight: aiRecommendations.recommendations.motivation,
      confidence: aiRecommendations.confidence
    });

    await recommendation.save();

    res.json({
      recommendations: aiRecommendations.recommendations,
      learningPatterns: recommendation.learningPatterns,
      suggestedDifficulty: recommendation.suggestedDifficulty,
      streakMessage: recommendation.streakMessage,
      confidence: aiRecommendations.confidence
    });
  } catch (error) {
    console.error('Error getting recommendations:', error);
    res.status(500).json({ message: 'Error generating recommendations', error: error.message });
  }
});

/**
 * GET /api/adaptive/learning-path/:courseId
 * Get personalized learning path
 */
router.get('/learning-path/:courseId', auth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const progress = await Progress.findOne({ userId, courseId });
    if (!progress) {
      return res.status(404).json({ message: 'Progress not found' });
    }

    const course = await Course.findById(courseId);

    // Calculate learning path
    const learningPath = {
      currentDifficulty: progress.currentDifficulty,
      completedTopics: progress.topicProgress.filter(t => t.completed).length,
      totalTopics: course.topics.length,
      averageScore: progress.averageScore,
      learningPace: calculateLearningPace(progress),
      estimatedCompletionDate: estimateCompletionDate(progress, course),
      nextRecommendedTopic: getNextTopic(progress, course),
      studyStreak: progress.studyStreak,
      achievements: progress.achievements || []
    };

    res.json(learningPath);
  } catch (error) {
    console.error('Error getting learning path:', error);
    res.status(500).json({ message: 'Error getting learning path', error: error.message });
  }
});

/**
 * POST /api/adaptive/track-progress
 * Track student progress and update analytics
 */
router.post('/track-progress', auth, async (req, res) => {
  try {
    const { courseId, topicId, timeSpent, resourceType, score, quizId } = req.body;
    const userId = req.user.id;

    let progress = await Progress.findOne({ userId, courseId });
    if (!progress) {
      progress = new Progress({ userId, courseId });
    }

    // Update topic progress
    const topicIndex = progress.topicProgress.findIndex(t => t.topicId.toString() === topicId);
    if (topicIndex >= 0) {
      progress.topicProgress[topicIndex].timeSpent += timeSpent || 0;
      progress.topicProgress[topicIndex].lastAccessed = new Date();
      if (resourceType) {
        progress.topicProgress[topicIndex].resourceType = resourceType;
      }
    }

    // Update resource time tracking
    if (resourceType === 'video') {
      progress.videoTimeSpent += timeSpent || 0;
    } else if (resourceType === 'text') {
      progress.textTimeSpent += timeSpent || 0;
    } else if (resourceType === 'interactive') {
      progress.interactiveTimeSpent += timeSpent || 0;
    }

    // Update learning style
    progress.learningStyle = aiRecommendationEngine.detectLearningStyle({
      videoTimeSpent: progress.videoTimeSpent,
      textTimeSpent: progress.textTimeSpent,
      interactiveTimeSpent: progress.interactiveTimeSpent
    });

    // Update total time
    progress.totalTimeSpent += timeSpent || 0;
    progress.lastActivityDate = new Date();

    // Update study streak
    const lastStudy = progress.lastStudyDate;
    const today = new Date();
    if (!lastStudy || (today - lastStudy) > 24 * 60 * 60 * 1000) {
      progress.studyStreak += 1;
      if (progress.studyStreak > progress.longestStreak) {
        progress.longestStreak = progress.studyStreak;
      }
    }
    progress.lastStudyDate = today;

    // Update quiz score if provided
    if (score !== undefined && quizId) {
      progress.quizAttempts.push({
        quizId,
        topicId,
        score,
        attemptDate: new Date(),
        timeSpent
      });

      progress.recentScores.push(score);
      if (progress.recentScores.length > 10) {
        progress.recentScores.shift();
      }

      progress.averageScore = progress.quizAttempts.reduce((sum, q) => sum + q.score, 0) / progress.quizAttempts.length;
    }

    // Calculate improvement rate
    progress.improvementRate = aiRecommendationEngine.calculateImprovementRate({
      recentScores: progress.recentScores
    });

    // Suggest difficulty adjustment
    if (progress.averageScore >= 85 && progress.currentDifficulty !== 'expert') {
      progress.currentDifficulty = progress.currentDifficulty === 'easy' ? 'medium' : progress.currentDifficulty === 'medium' ? 'hard' : 'expert';
      progress.difficultyHistory.push({
        difficulty: progress.currentDifficulty,
        changedAt: new Date(),
        reason: 'High performance detected'
      });
    } else if (progress.averageScore < 60 && progress.currentDifficulty !== 'easy') {
      progress.currentDifficulty = progress.currentDifficulty === 'expert' ? 'hard' : progress.currentDifficulty === 'hard' ? 'medium' : 'easy';
      progress.difficultyHistory.push({
        difficulty: progress.currentDifficulty,
        changedAt: new Date(),
        reason: 'Low performance detected'
      });
    }

    // Calculate overall progress
    const completedTopics = progress.topicProgress.filter(t => t.completed).length;
    const totalTopics = progress.topicProgress.length;
    progress.overallProgress = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;

    await progress.save();

    res.json({
      message: 'Progress tracked successfully',
      progress: {
        overallProgress: progress.overallProgress,
        averageScore: progress.averageScore,
        studyStreak: progress.studyStreak,
        currentDifficulty: progress.currentDifficulty,
        learningStyle: progress.learningStyle
      }
    });
  } catch (error) {
    console.error('Error tracking progress:', error);
    res.status(500).json({ message: 'Error tracking progress', error: error.message });
  }
});

/**
 * GET /api/adaptive/analytics/:courseId
 * Get detailed analytics for a course
 */
router.get('/analytics/:courseId', auth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const progress = await Progress.findOne({ userId, courseId });
    if (!progress) {
      return res.status(404).json({ message: 'Progress not found' });
    }

    const analytics = {
      overallProgress: progress.overallProgress,
      averageScore: progress.averageScore,
      totalTimeSpent: progress.totalTimeSpent,
      studyStreak: progress.studyStreak,
      longestStreak: progress.longestStreak,
      learningStyle: progress.learningStyle,
      currentDifficulty: progress.currentDifficulty,
      improvementRate: progress.improvementRate,
      topicScores: Object.fromEntries(progress.topicScores || []),
      recentScores: progress.recentScores,
      quizAttempts: progress.quizAttempts.length,
      averageQuizScore: progress.quizAttempts.length > 0
        ? progress.quizAttempts.reduce((sum, q) => sum + q.score, 0) / progress.quizAttempts.length
        : 0,
      achievements: progress.achievements.length,
      sessionsPerWeek: progress.sessionsPerWeek,
      averageSessionLength: progress.averageSessionLength,
      consistencyScore: progress.consistencyScore
    };

    res.json(analytics);
  } catch (error) {
    console.error('Error getting analytics:', error);
    res.status(500).json({ message: 'Error getting analytics', error: error.message });
  }
});

/**
 * Helper functions
 */

function calculateLearningPace(progress) {
  const avgScore = progress.averageScore;
  if (avgScore >= 85) return 'fast';
  if (avgScore >= 70) return 'normal';
  return 'slow';
}

function estimateCompletionDate(progress, course) {
  const completedTopics = progress.topicProgress.filter(t => t.completed).length;
  const remainingTopics = course.topics.length - completedTopics;
  const avgTimePerTopic = progress.totalTimeSpent / (completedTopics || 1);
  const estimatedMinutes = remainingTopics * avgTimePerTopic;
  const estimatedDays = Math.ceil(estimatedMinutes / (60 * 2)); // Assume 2 hours per day

  const completionDate = new Date();
  completionDate.setDate(completionDate.getDate() + estimatedDays);
  return completionDate;
}

function getNextTopic(progress, course) {
  const completedTopicIds = progress.topicProgress
    .filter(t => t.completed)
    .map(t => t.topicId.toString());

  const nextTopic = course.topics.find(t => !completedTopicIds.includes(t._id.toString()));
  return nextTopic || course.topics[0];
}

module.exports = router;
