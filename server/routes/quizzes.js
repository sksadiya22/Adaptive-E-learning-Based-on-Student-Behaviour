const express = require('express');
const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const { auth } = require('../middleware/auth');
const geminiQuizService = require('../services/geminiQuizService');

const router = express.Router();

// Get or generate quiz for a topic
router.get('/:topicId', auth, async (req, res) => {
  try {
    const { topicId } = req.params;
    const { difficulty = 'medium' } = req.query;

    // Find the topic in courses to get its name
    const course = await Course.findOne({ 'topics._id': topicId });
    if (!course) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    const topic = course.topics.find(t => t._id.toString() === topicId);
    
    // Generate questions using Gemini
    const questions = await geminiQuizService.generateQuizQuestions(
      topic.title,
      difficulty,
      5
    );

    res.json({
      topicId,
      topicTitle: topic.title,
      courseId: course._id,
      difficulty,
      questions: questions.map((q, idx) => ({
        _id: idx,
        text: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        difficulty
      })),
      totalQuestions: questions.length,
      passingScore: 70
    });
  } catch (error) {
    console.error('Error getting quiz:', error);
    res.status(500).json({ message: 'Error generating quiz', error: error.message });
  }
});

// Submit quiz answers
router.post('/:topicId/submit', auth, async (req, res) => {
  try {
    const { topicId } = req.params;
    let { courseId, answers, questions } = req.body;

    if (!answers || !questions) {
      return res.status(400).json({ message: 'Answers and questions required' });
    }

    // If courseId not provided, find it from the topic
    if (!courseId) {
      const course = await Course.findOne({ 'topics._id': topicId });
      if (course) {
        courseId = course._id;
      } else {
        return res.status(400).json({ message: 'Course not found' });
      }
    }

    // Calculate score
    let correctCount = 0;
    const detailedResults = [];

    answers.forEach((answer, idx) => {
      const question = questions[idx];
      const isCorrect = answer === question.correctAnswer;
      if (isCorrect) correctCount++;

      detailedResults.push({
        questionIndex: idx,
        question: question.text,
        studentAnswer: question.options[answer],
        correctAnswer: question.options[question.correctAnswer],
        isCorrect,
        explanation: question.explanation
      });
    });

    const score = (correctCount / questions.length) * 100;
    const passed = score >= 70;

    // Update progress
    let progress = await Progress.findOne({ userId: req.userId, courseId });
    if (!progress) {
      progress = new Progress({ userId: req.userId, courseId });
    }

    // Find or create quiz attempt record
    const quizAttempt = progress.quizAttempts.find(q => q.topicId?.toString() === topicId);
    if (quizAttempt) {
      quizAttempt.attempts++;
      quizAttempt.score = Math.max(quizAttempt.score, score);
      quizAttempt.correctAnswers = correctCount;
      quizAttempt.totalQuestions = questions.length;
      quizAttempt.passed = passed;
      quizAttempt.attemptDate = new Date();
    } else {
      progress.quizAttempts.push({
        topicId,
        score,
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        attempts: 1,
        passed,
        attemptDate: new Date()
      });
    }

    // Update average score
    progress.averageScore = progress.quizAttempts.reduce((sum, q) => sum + q.score, 0) / progress.quizAttempts.length;
    
    // Update overall progress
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
      score: score.toFixed(2),
      passed,
      correctCount,
      totalQuestions: questions.length,
      detailedResults,
      message: passed ? 'Quiz passed!' : 'Quiz failed. Try again!',
      overallProgress: progress.overallProgress,
      courseCompleted: progress.courseCompleted
    });
  } catch (error) {
    console.error('Error submitting quiz:', error);
    res.status(500).json({ message: 'Error submitting quiz', error: error.message });
  }
});

module.exports = router;
