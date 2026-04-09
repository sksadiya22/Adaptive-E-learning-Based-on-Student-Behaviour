const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const geminiYoutubeService = require('../services/geminiYoutubeService');

/**
 * GET /api/youtube-videos/search/:topic
 * Get YouTube video for a specific topic
 */
router.get('/search/:topic', auth, async (req, res) => {
  try {
    const { topic } = req.params;
    const { difficulty = 'medium' } = req.query;

    const video = await geminiYoutubeService.getYoutubeVideosForTopic(topic, difficulty);

    res.json({
      success: true,
      topic,
      difficulty,
      video,
      embedUrl: `https://www.youtube.com/embed/${video.videoId}`
    });
  } catch (error) {
    console.error('Error searching YouTube:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error searching for videos', 
      error: error.message 
    });
  }
});

/**
 * GET /api/youtube-videos/multiple/:topic
 * Get multiple YouTube videos for a topic
 */
router.get('/multiple/:topic', auth, async (req, res) => {
  try {
    const { topic } = req.params;
    const { difficulty = 'medium', count = 3 } = req.query;

    const videos = await geminiYoutubeService.getMultipleYoutubeVideos(
      topic,
      parseInt(count),
      difficulty
    );

    res.json({
      success: true,
      topic,
      difficulty,
      count: videos.length,
      videos: videos.map(v => ({
        ...v,
        embedUrl: `https://www.youtube.com/embed/${v.videoId}`
      }))
    });
  } catch (error) {
    console.error('Error fetching multiple videos:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error fetching videos', 
      error: error.message 
    });
  }
});

/**
 * GET /api/youtube-videos/refresh/:courseId
 * Refresh videos for all topics in a course
 */
router.post('/refresh/:courseId', auth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const Course = require('../models/Course');
    const geminiYoutubeService = require('../services/geminiYoutubeService');

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check if user is admin or course instructor
    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to refresh this course' });
    }

    console.log(`Refreshing videos for course: ${course.title}`);

    // Refresh videos for each topic
    for (let i = 0; i < course.topics.length; i++) {
      const topic = course.topics[i];
      try {
        console.log(`Refreshing video for topic: ${topic.title}`);
        const videoData = await geminiYoutubeService.getYoutubeVideosForTopic(topic.title, topic.difficulty);

        course.topics[i].videoId = videoData.videoId;
        course.topics[i].videoTitle = videoData.title;
        course.topics[i].videoChannel = videoData.channel;
        course.topics[i].description = videoData.description;
        course.topics[i].videoUrl = `https://www.youtube.com/embed/${videoData.videoId}`;

        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Error refreshing video for ${topic.title}:`, error.message);
        // Keep existing video if refresh fails
      }
    }

    await course.save();

    res.json({
      success: true,
      message: 'Course videos refreshed successfully',
      course: {
        id: course._id,
        title: course.title,
        topics: course.topics.map(t => ({
          title: t.title,
          videoId: t.videoId,
          videoTitle: t.videoTitle,
          embedUrl: t.videoUrl
        }))
      }
    });
  } catch (error) {
    console.error('Error refreshing course videos:', error);
    res.status(500).json({
      success: false,
      message: 'Error refreshing videos',
      error: error.message
    });
  }
});
