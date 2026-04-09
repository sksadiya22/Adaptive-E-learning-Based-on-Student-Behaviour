const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },

  // Recommendation details
  recommendedTopics: [{
    title: String,
    reason: String,
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    estimatedTime: Number, // in minutes
    difficulty: String,
    topicId: mongoose.Schema.Types.ObjectId
  }],

  // Suggested resources
  suggestedResources: [{
    type: { type: String, enum: ['video', 'text', 'interactive', 'practice'], default: 'video' },
    title: String,
    url: String,
    duration: Number, // in minutes
    difficulty: String,
    relevanceScore: Number // 0-1
  }],

  // Practice areas
  practiceAreas: [String],

  // Learning insights
  learningPatterns: {
    learningStyle: String,
    studyHabits: {
      frequency: String,
      sessionLength: String,
      consistency: String
    },
    strengthAreas: [{
      topic: String,
      score: Number
    }],
    weakAreas: [{
      topic: String,
      score: Number
    }],
    improvementRate: Number // percentage
  },

  // Adaptive difficulty
  suggestedDifficulty: { type: String, enum: ['easy', 'medium', 'hard', 'expert'], default: 'medium' },
  reasonForDifficulty: String,

  // Motivation and streak
  streakMessage: String,
  motivationalInsight: String,
  nextMilestone: {
    title: String,
    progress: Number, // 0-100
    estimatedDaysToComplete: Number
  },

  // Confidence and accuracy
  confidence: { type: Number, default: 0.5 }, // 0-1
  aiModel: { type: String, default: 'gemini-pro' },

  // Engagement metrics
  clicked: { type: Boolean, default: false },
  clickedAt: Date,
  implemented: { type: Boolean, default: false },
  implementedAt: Date,
  feedback: {
    helpful: Boolean,
    reason: String,
    submittedAt: Date
  },

  // Metadata
  generatedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }, // 7 days
  version: { type: Number, default: 1 }
});

// Index for faster queries
recommendationSchema.index({ userId: 1, generatedAt: -1 });
recommendationSchema.index({ userId: 1, expiresAt: 1 });
recommendationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

module.exports = mongoose.model('Recommendation', recommendationSchema);
