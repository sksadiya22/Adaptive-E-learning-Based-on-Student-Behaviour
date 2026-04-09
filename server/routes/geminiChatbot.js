const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const geminiChatbot = require('../services/geminiChatbot');

/**
 * POST /api/gemini-chatbot/ask
 * Ask the AI tutor a question
 */
router.post('/ask', auth, async (req, res) => {
  try {
    const { question, topicName, difficulty, courseTitle } = req.body;

    if (!question) {
      return res.status(400).json({ message: 'Question is required' });
    }

    const response = await geminiChatbot.getAIResponse(question, {
      topicName,
      difficulty,
      courseTitle
    });

    res.json({
      question,
      ...response,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error in chatbot ask:', error);
    res.status(500).json({ message: 'Error processing question', error: error.message });
  }
});

/**
 * GET /api/gemini-chatbot/practice-problems/:topic
 * Generate practice problems for a topic
 */
router.get('/practice-problems/:topic', auth, async (req, res) => {
  try {
    const { topic } = req.params;
    const { difficulty = 'medium', count = 3 } = req.query;

    const problems = await geminiChatbot.generatePracticeProblems(
      topic,
      difficulty,
      parseInt(count)
    );

    res.json({
      topic,
      difficulty,
      problems
    });
  } catch (error) {
    console.error('Error generating practice problems:', error);
    res.status(500).json({ message: 'Error generating practice problems', error: error.message });
  }
});

/**
 * GET /api/gemini-chatbot/quiz-questions/:topic
 * Generate quiz questions for a topic
 */
router.get('/quiz-questions/:topic', auth, async (req, res) => {
  try {
    const { topic } = req.params;
    const { difficulty = 'medium', count = 3 } = req.query;

    const questions = await geminiChatbot.generateQuizQuestions(
      topic,
      difficulty,
      parseInt(count)
    );

    res.json({
      topic,
      difficulty,
      questions
    });
  } catch (error) {
    console.error('Error generating quiz questions:', error);
    res.status(500).json({ message: 'Error generating quiz questions', error: error.message });
  }
});

/**
 * GET /api/gemini-chatbot/study-tips/:topic
 * Get study tips for a topic
 */
router.get('/study-tips/:topic', auth, async (req, res) => {
  try {
    const { topic } = req.params;
    const { learningStyle = 'mixed' } = req.query;

    const tips = await geminiChatbot.getStudyTips(topic, learningStyle);

    res.json({
      topic,
      learningStyle,
      ...tips
    });
  } catch (error) {
    console.error('Error getting study tips:', error);
    res.status(500).json({ message: 'Error getting study tips', error: error.message });
  }
});

module.exports = router;
