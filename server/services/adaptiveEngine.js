const Progress = require('../models/Progress');
const Course = require('../models/Course');

class AdaptiveEngine {
  async getRecommendations(userId, courseId) {
    const progress = await Progress.findOne({ userId, courseId });
    const course = await Course.findById(courseId);

    if (!progress) return { recommendations: [], nextDifficulty: 'easy' };

    const weakAreas = this.identifyWeakAreas(progress);
    const recommendations = this.generateRecommendations(course, weakAreas, progress);
    const nextDifficulty = this.calculateDifficulty(progress);

    return { recommendations, nextDifficulty, weakAreas };
  }

  identifyWeakAreas(progress) {
    return progress.quizAttempts
      .filter(q => q.score < 70)
      .map(q => ({ quizId: q.quizId, score: q.score, attempts: q.attempts }));
  }

  generateRecommendations(course, weakAreas, progress) {
    const recommendations = [];
    const completedTopics = progress.topicProgress.map(t => t.topicId.toString());

    course.topics.forEach(topic => {
      if (!completedTopics.includes(topic._id.toString())) {
        const relevantWeakArea = weakAreas.find(w => w.quizId.toString() === topic._id.toString());
        if (relevantWeakArea || Math.random() > 0.7) {
          recommendations.push({
            topicId: topic._id,
            title: topic.title,
            reason: relevantWeakArea ? 'Weak area - needs review' : 'Recommended for progression',
            priority: relevantWeakArea ? 'high' : 'medium'
          });
        }
      }
    });

    return recommendations.sort((a, b) => (b.priority === 'high' ? 1 : -1));
  }

  calculateDifficulty(progress) {
    const avgScore = progress.averageScore || 0;
    if (avgScore >= 85) return 'hard';
    if (avgScore >= 70) return 'medium';
    return 'easy';
  }

  calculateLearningPace(progress) {
    const avgTimePerTopic = progress.topicProgress.reduce((sum, t) => sum + t.timeSpent, 0) / 
                           (progress.topicProgress.length || 1);
    
    if (avgTimePerTopic < 15) return 'fast';
    if (avgTimePerTopic > 45) return 'slow';
    return 'normal';
  }
}

module.exports = new AdaptiveEngine();
