const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  
  // Topic progress tracking
  topicProgress: [{
    topicId: mongoose.Schema.Types.ObjectId,
    title: String,
    completed: { type: Boolean, default: false },
    viewed: { type: Boolean, default: false },
    timeSpent: { type: Number, default: 0 }, // in minutes
    lastAccessed: Date,
    resourceType: { type: String, enum: ['video', 'text', 'interactive'], default: 'video' }
  }],

  // Quiz performance
  quizAttempts: [{
    quizId: mongoose.Schema.Types.ObjectId,
    topicId: mongoose.Schema.Types.ObjectId,
    score: Number,
    totalQuestions: Number,
    correctAnswers: Number,
    attemptDate: { type: Date, default: Date.now },
    timeSpent: Number, // in minutes
    passed: Boolean
  }],

  // Overall course progress
  overallProgress: { type: Number, default: 0 }, // percentage
  averageScore: { type: Number, default: 0 },
  totalTimeSpent: { type: Number, default: 0 }, // in minutes
  lastActivityDate: Date,
  enrollmentDate: { type: Date, default: Date.now },
  courseCompleted: { type: Boolean, default: false },
  completionDate: Date,

  // Learning analytics
  learningStyle: { type: String, enum: ['visual', 'auditory', 'reading', 'kinesthetic', 'mixed'], default: 'mixed' },
  videoTimeSpent: { type: Number, default: 0 },
  textTimeSpent: { type: Number, default: 0 },
  interactiveTimeSpent: { type: Number, default: 0 },

  // Study streak
  studyStreak: { type: Number, default: 0 },
  lastStudyDate: Date,
  longestStreak: { type: Number, default: 0 },

  // Performance metrics
  topicScores: { type: Map, of: Number }, // topic -> score mapping
  recentScores: [Number], // last 10 scores
  improvementRate: { type: Number, default: 0 }, // percentage

  // Difficulty adaptation
  currentDifficulty: { type: String, enum: ['easy', 'medium', 'hard', 'expert'], default: 'medium' },
  difficultyHistory: [{
    difficulty: String,
    changedAt: Date,
    reason: String
  }],

  // Session tracking
  sessionsPerWeek: { type: Number, default: 0 },
  averageSessionLength: { type: Number, default: 0 }, // in minutes
  consistencyScore: { type: Number, default: 0 }, // 0-1

  // Achievements
  achievements: [{
    title: String,
    description: String,
    unlockedAt: Date,
    badge: String
  }],

  // Notes and bookmarks
  bookmarkedTopics: [mongoose.Schema.Types.ObjectId],
  notes: [{
    topicId: mongoose.Schema.Types.ObjectId,
    content: String,
    createdAt: { type: Date, default: Date.now }
  }],

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Index for faster queries
progressSchema.index({ userId: 1, courseId: 1 });
progressSchema.index({ userId: 1 });
progressSchema.index({ lastActivityDate: -1 });

// Update timestamp on save
progressSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Progress', progressSchema);
