const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const smartTutor = require('../services/smartTutor');

/**
 * POST /api/chatbot/ask
 * Ask the AI tutor a question
 */
router.post('/ask', auth, async (req, res) => {
  try {
    const { question, topicName = 'General', difficulty = 'medium' } = req.body;

    if (!question || question.trim().length === 0) {
      return res.status(400).json({ message: 'Question is required' });
    }

    // Get smart response based on intent
    const response = await smartTutor.getSmartResponse(question, {
      topicName,
      difficulty,
      userId: req.userId
    });

    res.json({
      question,
      response,
      timestamp: new Date(),
      intent: smartTutor.analyzeIntent(question)
    });
  } catch (error) {
    console.error('Error in chatbot ask:', error);
    res.status(500).json({ message: 'Error processing question', error: error.message });
  }
});

/**
 * POST /api/chatbot/practice
 * Generate practice problems
 */
router.post('/practice', auth, async (req, res) => {
  try {
    const { topic, difficulty = 'medium', count = 3 } = req.body;

    if (!topic) {
      return res.status(400).json({ message: 'Topic is required' });
    }

    const response = await smartTutor.generatePracticeProblems(
      `Generate ${count} practice problems`,
      topic,
      difficulty
    );

    res.json({
      topic,
      difficulty,
      response,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error generating practice problems:', error);
    res.status(500).json({ message: 'Error generating problems', error: error.message });
  }
});

/**
 * POST /api/chatbot/explain
 * Get explanation for a concept
 */
router.post('/explain', auth, async (req, res) => {
  try {
    const { concept, topicName = 'General', difficulty = 'medium' } = req.body;

    if (!concept) {
      return res.status(400).json({ message: 'Concept is required' });
    }

    const response = await smartTutor.generateExplanation(
      concept,
      topicName,
      difficulty
    );

    res.json({
      concept,
      response,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error generating explanation:', error);
    res.status(500).json({ message: 'Error generating explanation', error: error.message });
  }
});

/**
 * POST /api/chatbot/solve
 * Get step-by-step solution
 */
router.post('/solve', auth, async (req, res) => {
  try {
    const { problem, topicName = 'General', difficulty = 'medium' } = req.body;

    if (!problem) {
      return res.status(400).json({ message: 'Problem is required' });
    }

    const response = await smartTutor.generateStepBySolution(
      problem,
      topicName,
      difficulty
    );

    res.json({
      problem,
      response,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error generating solution:', error);
    res.status(500).json({ message: 'Error generating solution', error: error.message });
  }
});

/**
 * POST /api/chatbot/compare
 * Compare concepts
 */
router.post('/compare', auth, async (req, res) => {
  try {
    const { concepts, topicName = 'General' } = req.body;

    if (!concepts) {
      return res.status(400).json({ message: 'Concepts to compare are required' });
    }

    const response = await smartTutor.generateConceptComparison(
      concepts,
      topicName
    );

    res.json({
      concepts,
      response,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error comparing concepts:', error);
    res.status(500).json({ message: 'Error comparing concepts', error: error.message });
  }
});

module.exports = router;
