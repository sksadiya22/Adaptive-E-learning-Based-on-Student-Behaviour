const axios = require('axios');

// Initialize Gemini API (free tier available)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'demo-key';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

class AIRecommendationEngine {
  /**
   * Generate personalized learning recommendations
   * @param {Object} studentData - Student performance data
   * @returns {Promise<Object>} Recommendations
   */
  async generateRecommendations(studentData) {
    try {
      const {
        studentId,
        name,
        completedTopics = [],
        weakTopics = [],
        strongTopics = [],
        averageScore = 0,
        learningStyle = 'mixed',
        recentScores = [],
        timeSpentPerTopic = {},
        enrolledCourses = []
      } = studentData;

      // Build context for AI
      const context = this.buildContext({
        name,
        completedTopics,
        weakTopics,
        strongTopics,
        averageScore,
        learningStyle,
        recentScores,
        timeSpentPerTopic,
        enrolledCourses
      });

      // Generate recommendations using Gemini
      const recommendations = await this.callGeminiAPI(context);

      return {
        studentId,
        recommendations,
        generatedAt: new Date(),
        confidence: this.calculateConfidence(studentData)
      };
    } catch (error) {
      console.error('Error generating recommendations:', error);
      return this.getFallbackRecommendations(studentData);
    }
  }

  /**
   * Build context string for AI
   */
  buildContext(data) {
    const {
      name,
      completedTopics,
      weakTopics,
      strongTopics,
      averageScore,
      learningStyle,
      recentScores,
      timeSpentPerTopic
    } = data;

    return `
Student Profile:
- Name: ${name}
- Average Score: ${averageScore}%
- Learning Style: ${learningStyle}
- Completed Topics: ${completedTopics.join(', ') || 'None'}
- Weak Topics (need improvement): ${weakTopics.join(', ') || 'None'}
- Strong Topics (mastered): ${strongTopics.join(', ') || 'None'}
- Recent Scores: ${recentScores.slice(-5).join(', ') || 'No data'}
- Time Spent: ${JSON.stringify(timeSpentPerTopic)}

Based on this profile, provide:
1. Top 3 recommended next topics to study
2. Suggested learning resources (video, text, interactive)
3. Practice areas to focus on
4. Estimated time to master weak topics
5. Motivational insights

Format as JSON with keys: nextTopics, resources, practiceAreas, estimatedTime, motivation
`;
  }

  /**
   * Call Gemini API for recommendations
   */
  async callGeminiAPI(context) {
    try {
      // If no API key, return mock recommendations
      if (GEMINI_API_KEY === 'demo-key') {
        return this.getMockRecommendations();
      }

      const response = await axios.post(
        `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
        {
          contents: [{
            parts: [{
              text: context
            }]
          }]
        },
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      const content = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!content) throw new Error('No content in response');

      // Parse JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      return this.getMockRecommendations();
    } catch (error) {
      console.error('Gemini API error:', error.message);
      return this.getMockRecommendations();
    }
  }

  /**
   * Get mock recommendations (fallback)
   */
  getMockRecommendations() {
    return {
      nextTopics: [
        {
          title: 'Advanced Functions',
          reason: 'Build on your function basics',
          priority: 'high',
          estimatedTime: 45
        },
        {
          title: 'Async Programming',
          reason: 'Essential for modern JavaScript',
          priority: 'high',
          estimatedTime: 60
        },
        {
          title: 'Error Handling',
          reason: 'Improve code reliability',
          priority: 'medium',
          estimatedTime: 30
        }
      ],
      resources: [
        {
          type: 'video',
          title: 'JavaScript Functions Deep Dive',
          duration: 45,
          difficulty: 'intermediate'
        },
        {
          type: 'interactive',
          title: 'Function Practice Exercises',
          duration: 30,
          difficulty: 'intermediate'
        },
        {
          type: 'text',
          title: 'MDN: Functions Guide',
          duration: 20,
          difficulty: 'intermediate'
        }
      ],
      practiceAreas: [
        'Arrow functions',
        'Closures',
        'Higher-order functions',
        'Function composition'
      ],
      estimatedTime: '2-3 weeks',
      motivation: 'You\'re making great progress! Your recent scores show improvement. Keep practicing!'
    };
  }

  /**
   * Calculate confidence score
   */
  calculateConfidence(studentData) {
    const {
      completedTopics = [],
      recentScores = [],
      averageScore = 0
    } = studentData;

    let confidence = 0.5; // Base confidence

    // More completed topics = higher confidence
    confidence += Math.min(completedTopics.length * 0.05, 0.2);

    // More recent scores = higher confidence
    confidence += Math.min(recentScores.length * 0.02, 0.15);

    // Higher average score = higher confidence
    confidence += Math.min(averageScore / 100 * 0.15, 0.15);

    return Math.min(confidence, 1);
  }

  /**
   * Get fallback recommendations
   */
  getFallbackRecommendations(studentData) {
    return {
      studentId: studentData.studentId,
      recommendations: this.getMockRecommendations(),
      generatedAt: new Date(),
      confidence: 0.6,
      note: 'Using default recommendations. Connect Gemini API for personalized recommendations.'
    };
  }

  /**
   * Analyze learning patterns
   */
  analyzeLearningPatterns(progressData) {
    const patterns = {
      learningStyle: this.detectLearningStyle(progressData),
      studyHabits: this.analyzeStudyHabits(progressData),
      strengthAreas: this.identifyStrengths(progressData),
      weakAreas: this.identifyWeaknesses(progressData),
      improvementRate: this.calculateImprovementRate(progressData)
    };

    return patterns;
  }

  /**
   * Detect learning style
   */
  detectLearningStyle(progressData) {
    const { videoTimeSpent = 0, textTimeSpent = 0, interactiveTimeSpent = 0 } = progressData;
    const total = videoTimeSpent + textTimeSpent + interactiveTimeSpent;

    if (total === 0) return 'mixed';

    const videoPercent = (videoTimeSpent / total) * 100;
    const textPercent = (textTimeSpent / total) * 100;
    const interactivePercent = (interactiveTimeSpent / total) * 100;

    if (videoPercent > 50) return 'visual';
    if (textPercent > 50) return 'reading';
    if (interactivePercent > 50) return 'kinesthetic';
    return 'mixed';
  }

  /**
   * Analyze study habits
   */
  analyzeStudyHabits(progressData) {
    const { sessionsPerWeek = 0, averageSessionLength = 0, consistencyScore = 0 } = progressData;

    return {
      frequency: sessionsPerWeek > 5 ? 'daily' : sessionsPerWeek > 2 ? 'regular' : 'occasional',
      sessionLength: averageSessionLength > 60 ? 'long' : averageSessionLength > 30 ? 'medium' : 'short',
      consistency: consistencyScore > 0.8 ? 'very consistent' : consistencyScore > 0.5 ? 'consistent' : 'inconsistent'
    };
  }

  /**
   * Identify strength areas
   */
  identifyStrengths(progressData) {
    const { topicScores = {} } = progressData;
    return Object.entries(topicScores)
      .filter(([_, score]) => score >= 80)
      .map(([topic, score]) => ({ topic, score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }

  /**
   * Identify weak areas
   */
  identifyWeaknesses(progressData) {
    const { topicScores = {} } = progressData;
    return Object.entries(topicScores)
      .filter(([_, score]) => score < 70)
      .map(([topic, score]) => ({ topic, score }))
      .sort((a, b) => a.score - b.score)
      .slice(0, 5);
  }

  /**
   * Calculate improvement rate
   */
  calculateImprovementRate(progressData) {
    const { recentScores = [] } = progressData;
    if (recentScores.length < 2) return 0;

    const oldScores = recentScores.slice(0, Math.floor(recentScores.length / 2));
    const newScores = recentScores.slice(Math.floor(recentScores.length / 2));

    const oldAvg = oldScores.reduce((a, b) => a + b, 0) / oldScores.length;
    const newAvg = newScores.reduce((a, b) => a + b, 0) / newScores.length;

    return ((newAvg - oldAvg) / oldAvg) * 100;
  }

  /**
   * Suggest difficulty level
   */
  suggestDifficultyLevel(studentData) {
    const { averageScore = 0 } = studentData;

    if (averageScore < 60) return 'easy';
    if (averageScore < 75) return 'medium';
    if (averageScore < 90) return 'hard';
    return 'expert';
  }

  /**
   * Generate study streak message
   */
  generateStreakMessage(streakDays) {
    if (streakDays === 0) return 'Start your learning streak today!';
    if (streakDays === 1) return 'Great start! Keep it up!';
    if (streakDays < 7) return `${streakDays} days streak! You're on fire! 🔥`;
    if (streakDays < 30) return `${streakDays} days streak! Amazing consistency! 🌟`;
    return `${streakDays} days streak! You're a learning champion! 🏆`;
  }
}

module.exports = new AIRecommendationEngine();
