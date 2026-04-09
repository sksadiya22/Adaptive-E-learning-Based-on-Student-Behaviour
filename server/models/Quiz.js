const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  title: String,
  questions: [{
    _id: mongoose.Schema.Types.ObjectId,
    text: String,
    options: [String],
    correctAnswer: Number,
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'] },
    explanation: String
  }],
  passingScore: { type: Number, default: 70 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Quiz', quizSchema);
