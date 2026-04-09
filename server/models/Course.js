const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  category: String,
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  topics: [{
    _id: mongoose.Schema.Types.ObjectId,
    title: String,
    description: String,
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    videoUrl: String,
    videoId: String,
    videoTitle: String,
    notes: String,
    estimatedTime: Number,
    subtopics: [{
      title: String,
      content: String,
      videoUrl: String
    }]
  }],
  prerequisites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Course', courseSchema);
