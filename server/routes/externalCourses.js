const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const youtubeService = require('../services/youtubeService');
const Course = require('../models/Course');

/**
 * GET /api/external-courses/youtube/search
 * Search YouTube videos for educational content
 */
router.get('/youtube/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ message: 'Search query required' });
    }

    const videos = await youtubeService.searchVideos(q, 12);
    
    res.json({
      source: 'YouTube',
      query: q,
      count: videos.length,
      videos: videos.map(video => ({
        ...video,
        embedUrl: youtubeService.getEmbedUrl(video.id),
        watchUrl: youtubeService.getWatchUrl(video.id)
      }))
    });
  } catch (error) {
    console.error('Error searching YouTube:', error);
    res.status(500).json({ message: 'Error searching videos', error: error.message });
  }
});

/**
 * GET /api/external-courses/youtube/topic/:topic
 * Get YouTube videos for a specific topic
 */
router.get('/youtube/topic/:topic', async (req, res) => {
  try {
    const { topic } = req.params;
    const { count = 10 } = req.query;

    const videos = await youtubeService.searchVideos(topic, parseInt(count));
    
    res.json({
      source: 'YouTube',
      topic,
      count: videos.length,
      videos: videos.map(video => ({
        ...video,
        embedUrl: youtubeService.getEmbedUrl(video.id),
        watchUrl: youtubeService.getWatchUrl(video.id)
      }))
    });
  } catch (error) {
    console.error('Error fetching YouTube videos:', error);
    res.status(500).json({ message: 'Error fetching videos', error: error.message });
  }
});

/**
 * GET /api/external-courses/popular
 * Get popular educational content (YouTube + Khan Academy)
 */
router.get('/popular', async (req, res) => {
  try {
    const popularTopics = [
      'javascript',
      'react',
      'python',
      'html',
      'css',
      'node',
      'mongodb'
    ];

    const allVideos = [];
    for (const topic of popularTopics) {
      const videos = await youtubeService.searchVideos(topic, 2);
      allVideos.push(...videos);
    }

    res.json({
      source: 'YouTube',
      count: allVideos.length,
      videos: allVideos.map(video => ({
        ...video,
        embedUrl: youtubeService.getEmbedUrl(video.id),
        watchUrl: youtubeService.getWatchUrl(video.id)
      }))
    });
  } catch (error) {
    console.error('Error fetching popular videos:', error);
    res.status(500).json({ message: 'Error fetching videos', error: error.message });
  }
});

/**
 * POST /api/external-courses/create-from-video
 * Create a course from YouTube video
 */
router.post('/create-from-video', auth, async (req, res) => {
  try {
    const { videoId, title, description, topic } = req.body;

    if (!videoId || !title) {
      return res.status(400).json({ message: 'Video ID and title required' });
    }

    // Create course from video
    const course = new Course({
      title,
      description: description || `Learn ${topic} from this video`,
      source: 'YouTube',
      sourceUrl: youtubeService.getWatchUrl(videoId),
      instructor: req.user.id,
      topics: [{
        title: title,
        description: description || `Learn ${topic}`,
        difficulty: 'medium',
        videoUrl: youtubeService.getEmbedUrl(videoId),
        estimatedTime: 60,
        subtopics: []
      }]
    });

    await course.save();

    res.status(201).json({
      message: 'Course created from video',
      course
    });
  } catch (error) {
    console.error('Error creating course from video:', error);
    res.status(500).json({ message: 'Error creating course', error: error.message });
  }
});

/**
 * GET /api/external-courses/imported
 * Get all imported external courses
 */
router.get('/imported', async (req, res) => {
  try {
    const courses = await Course.find({ source: { $exists: true, $ne: null } });
    
    res.json({
      count: courses.length,
      courses
    });
  } catch (error) {
    console.error('Error fetching imported courses:', error);
    res.status(500).json({ message: 'Error fetching courses', error: error.message });
  }
});

module.exports = router;
