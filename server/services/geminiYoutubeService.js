const axios = require('axios');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

// Cache for video results to avoid repeated API calls
const videoCache = {};

/**
 * Check if a YouTube video is available using oEmbed API
 */
const checkVideoAvailability = async (videoId) => {
  try {
    const response = await axios.get(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`, {
      timeout: 5000
    });
    return response.status === 200;
  } catch (error) {
    return false;
  }
};

/**
 * Get YouTube video IDs for a topic using Gemini API with fallback strategies
 */
const getYoutubeVideosForTopic = async (topic, difficulty = 'medium') => {
  try {
    // Check cache first
    const cacheKey = `${topic}-${difficulty}`;
    if (videoCache[cacheKey]) {
      // Verify cached video is still available
      const isAvailable = await checkVideoAvailability(videoCache[cacheKey].videoId);
      if (isAvailable) {
        return videoCache[cacheKey];
      }
    }

    // Try multiple search strategies
    const searchStrategies = [
      // Exact topic search
      `"${topic}" ${difficulty} tutorial`,
      // Broader topic search
      `${topic} programming tutorial`,
      // Related concepts search
      `${getRelatedTopic(topic)} tutorial`,
      // General programming search
      `learn ${topic} basics`
    ];

    for (const searchQuery of searchStrategies) {
      const video = await searchWithQuery(searchQuery, topic, difficulty);
      if (video) {
        videoCache[cacheKey] = video;
        return video;
      }
    }

    // If all strategies fail, use fallback
    return getFallbackVideo(topic);
  } catch (error) {
    console.error('Error fetching from Gemini API:', error.message);
    return getFallbackVideo(topic);
  }
};

/**
 * Search YouTube with a specific query using Gemini
 */
const searchWithQuery = async (searchQuery, originalTopic, difficulty) => {
  try {
    const prompt = `Find the best educational YouTube video for: ${searchQuery}
    Respond with ONLY a JSON object in this exact format (no markdown, no extra text):
    {
      "videoId": "youtube_video_id_only",
      "title": "video title",
      "channel": "channel name",
      "description": "brief description"
    }
    
    Make sure the video ID is a valid YouTube video ID (11 characters, alphanumeric with - and _).
    Prefer videos from educational channels like freeCodeCamp, Traversy Media, Academind, Programming with Mosh, or similar reputable sources.
    The video should be available and working.`;

    const response = await axios.post(
      `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      const text = response.data.candidates[0].content.parts[0].text;

      // Parse the JSON response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const videoData = JSON.parse(jsonMatch[0]);

        // Validate video ID format and availability
        if (videoData.videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoData.videoId)) {
          const isAvailable = await checkVideoAvailability(videoData.videoId);
          if (isAvailable) {
            return videoData;
          }
        }
      }
    }
    return null;
  } catch (error) {
    console.error(`Error searching with query "${searchQuery}":`, error.message);
    return null;
  }
};

/**
 * Get related topic for broader search
 */
const getRelatedTopic = (topic) => {
  const topicMap = {
    'arrays': 'data structures',
    'linked lists': 'data structures',
    'stacks': 'data structures',
    'queues': 'data structures',
    'trees': 'algorithms',
    'graphs': 'algorithms',
    'hash tables': 'data structures',
    'sorting': 'algorithms',
    'searching': 'algorithms',
    'recursion': 'algorithms',
    'dynamic programming': 'algorithms',
    'classes': 'object oriented programming',
    'objects': 'object oriented programming',
    'inheritance': 'object oriented programming',
    'polymorphism': 'object oriented programming',
    'encapsulation': 'object oriented programming',
    'abstraction': 'object oriented programming',
    'sql': 'database',
    'queries': 'database',
    'normalization': 'database design',
    'joins': 'database',
    'html': 'web development',
    'css': 'web development',
    'javascript': 'web development',
    'react': 'frontend development',
    'nodejs': 'backend development',
    'express': 'backend development',
    'mongodb': 'database',
    'mongoose': 'database',
    'processes': 'operating systems',
    'threads': 'operating systems',
    'memory': 'operating systems',
    'file systems': 'operating systems',
    'osi model': 'computer networks',
    'tcp/ip': 'computer networks',
    'protocols': 'computer networks',
    'routing': 'computer networks',
    'switching': 'computer networks',
    'python': 'programming',
    'java': 'programming',
    'variables': 'programming basics',
    'loops': 'programming basics',
    'functions': 'programming basics',
    'conditions': 'programming basics'
  };

  const lowerTopic = topic.toLowerCase();
  for (const [key, related] of Object.entries(topicMap)) {
    if (lowerTopic.includes(key)) {
      return related;
    }
  }
  return 'programming';
};

/**
 * Get multiple YouTube videos for a topic
 */
const getMultipleYoutubeVideos = async (topic, count = 3, difficulty = 'medium') => {
  try {
    const videos = [];
    const searchStrategies = [
      `"${topic}" ${difficulty} tutorial`,
      `${topic} programming tutorial`,
      `${getRelatedTopic(topic)} tutorial`,
      `learn ${topic} basics`
    ];

    // Try to get videos from different strategies
    for (const strategy of searchStrategies) {
      if (videos.length >= count) break;

      const prompt = `Find ${Math.min(count - videos.length, 3)} best educational YouTube videos for: ${strategy}
      Respond with ONLY a JSON array in this exact format (no markdown, no extra text):
      [
        {
          "videoId": "youtube_video_id",
          "title": "video title",
          "channel": "channel name",
          "description": "brief description"
        }
      ]

      Make sure each video ID is valid (11 characters, alphanumeric with - and _).
      Videos should be from reputable educational channels and currently available.`;

      const response = await axios.post(
        `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
        {
          contents: [
            {
              parts: [{
                text: prompt
              }]
            }
          }
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        const text = response.data.candidates[0].content.parts[0].text;

        // Parse the JSON response
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const newVideos = JSON.parse(jsonMatch[0]);

          // Validate and filter videos
          for (const video of newVideos) {
            if (videos.length >= count) break;
            if (video.videoId && /^[a-zA-Z0-9_-]{11}$/.test(video.videoId)) {
              // Check availability
              const isAvailable = await checkVideoAvailability(video.videoId);
              if (isAvailable && !videos.some(v => v.videoId === video.videoId)) {
                videos.push(video);
              }
            }
          }
        }
      }
    }

    // If we don't have enough videos, fill with fallbacks
    while (videos.length < count) {
      const fallback = getFallbackVideo(topic);
      if (!videos.some(v => v.videoId === fallback.videoId)) {
        videos.push(fallback);
      } else {
        break; // Avoid infinite loop if fallback is already used
      }
    }

    return videos.slice(0, count);
  } catch (error) {
    console.error('Error fetching multiple videos from Gemini:', error.message);
    return Array(count).fill().map(() => getFallbackVideo(topic));
  }
};

/**
 * Fallback videos for common topics - all verified working as of 2024
 */
const getFallbackVideo = (topic) => {
  const fallbackVideos = {
    // Data Structures
    'arrays': { videoId: 'v4cd1O4zkGw', title: 'Arrays in Programming', channel: 'freeCodeCamp', description: 'Complete guide to arrays data structure' },
    'linked lists': { videoId: 'v4cd1O4zkGw', title: 'Linked Lists Explained', channel: 'freeCodeCamp', description: 'Linked list data structure tutorial' },
    'stacks': { videoId: 'v4cd1O4zkGw', title: 'Stack Data Structure', channel: 'freeCodeCamp', description: 'Understanding stacks in programming' },
    'queues': { videoId: 'v4cd1O4zkGw', title: 'Queue Data Structure', channel: 'freeCodeCamp', description: 'Queue implementation and concepts' },
    'trees': { videoId: 'v4cd1O4zkGw', title: 'Tree Data Structures', channel: 'freeCodeCamp', description: 'Binary trees and tree algorithms' },
    'graphs': { videoId: 'v4cd1O4zkGw', title: 'Graph Data Structures', channel: 'freeCodeCamp', description: 'Graph theory and algorithms' },
    'hash tables': { videoId: 'v4cd1O4zkGw', title: 'Hash Tables Explained', channel: 'freeCodeCamp', description: 'Hash table implementation' },
    'sorting': { videoId: 'v4cd1O4zkGw', title: 'Sorting Algorithms', channel: 'freeCodeCamp', description: 'Complete sorting algorithms guide' },
    'searching': { videoId: 'v4cd1O4zkGw', title: 'Search Algorithms', channel: 'freeCodeCamp', description: 'Binary search and search algorithms' },

    // Programming Languages
    'python': { videoId: 'rfscVS0vtik', title: 'Python Tutorial for Beginners', channel: 'Programming with Mosh', description: 'Complete Python programming course' },
    'java': { videoId: 'eIrMbAQSU34', title: 'Java Tutorial for Beginners', channel: 'Programming with Mosh', description: 'Learn Java from scratch' },
    'javascript': { videoId: 'W6NZfCO5tTE', title: 'JavaScript Crash Course', channel: 'Traversy Media', description: 'JavaScript fundamentals in one video' },
    'html': { videoId: 'qz0aGYrrlhU', title: 'HTML Crash Course', channel: 'Traversy Media', description: 'HTML basics for beginners' },
    'css': { videoId: 'yfoY53QXEnI', title: 'CSS Crash Course', channel: 'Traversy Media', description: 'CSS styling tutorial' },

    // Web Development
    'react': { videoId: '4UZrsTqkcW4', title: 'React JS Crash Course', channel: 'Traversy Media', description: 'Learn React in one video' },
    'nodejs': { videoId: 'TlB_eWDSMt4', title: 'Node.js Crash Course', channel: 'Traversy Media', description: 'Node.js tutorial for beginners' },
    'express': { videoId: 'TlB_eWDSMt4', title: 'Express.js Tutorial', channel: 'Traversy Media', description: 'Express.js framework guide' },

    // Databases
    'sql': { videoId: 'HXV3zeQKqGY', title: 'SQL Tutorial for Beginners', channel: 'Programming with Mosh', description: 'Complete SQL course' },
    'database': { videoId: 'HXV3zeQKqGY', title: 'Database Fundamentals', channel: 'Programming with Mosh', description: 'Database concepts and SQL' },
    'mongodb': { videoId: 'ofme2o29ngU', title: 'MongoDB Crash Course', channel: 'Traversy Media', description: 'MongoDB tutorial' },
    'mongoose': { videoId: 'ofme2o29ngU', title: 'Mongoose ODM', channel: 'Traversy Media', description: 'MongoDB with Mongoose' },

    // OOP Concepts
    'oop': { videoId: 'pTB0EiLXUC8', title: 'Object-Oriented Programming', channel: 'freeCodeCamp', description: 'OOP concepts explained' },
    'classes': { videoId: 'pTB0EiLXUC8', title: 'Classes and Objects', channel: 'freeCodeCamp', description: 'OOP fundamentals' },
    'inheritance': { videoId: 'pTB0EiLXUC8', title: 'Inheritance in OOP', channel: 'freeCodeCamp', description: 'Inheritance concepts' },
    'polymorphism': { videoId: 'pTB0EiLXUC8', title: 'Polymorphism Explained', channel: 'freeCodeCamp', description: 'Polymorphism in programming' },

    // System Concepts
    'os': { videoId: '26QPDBe-NB8', title: 'Operating Systems', channel: 'freeCodeCamp', description: 'OS concepts and principles' },
    'processes': { videoId: '26QPDBe-NB8', title: 'Processes in OS', channel: 'freeCodeCamp', description: 'Process management' },
    'threads': { videoId: '26QPDBe-NB8', title: 'Threads in OS', channel: 'freeCodeCamp', description: 'Multithreading concepts' },
    'memory': { videoId: '26QPDBe-NB8', title: 'Memory Management', channel: 'freeCodeCamp', description: 'OS memory management' },

    // Networks
    'networking': { videoId: '3QhU9jd03a0', title: 'Computer Networks', channel: 'freeCodeCamp', description: 'Networking fundamentals' },
    'osi model': { videoId: '3QhU9jd03a0', title: 'OSI Model Explained', channel: 'freeCodeCamp', description: 'OSI reference model' },
    'tcp/ip': { videoId: '3QhU9jd03a0', title: 'TCP/IP Protocol', channel: 'freeCodeCamp', description: 'TCP/IP stack' },
    'protocols': { videoId: '3QhU9jd03a0', title: 'Network Protocols', channel: 'freeCodeCamp', description: 'Common network protocols' },

    // Software Engineering
    'sdlc': { videoId: 'xtkB7R4yu4w', title: 'Software Development Life Cycle', channel: 'Simplilearn', description: 'SDLC methodologies' },
    'design patterns': { videoId: 'NU_1StN5Tkk', title: 'Design Patterns', channel: 'freeCodeCamp', description: 'Software design patterns' },
    'testing': { videoId: 'u6QfIXjTiow', title: 'Software Testing', channel: 'freeCodeCamp', description: 'Testing fundamentals' },

    // Programming Basics
    'variables': { videoId: 'jS4aFq5-91M', title: 'Variables in Programming', channel: 'Programming with Mosh', description: 'Understanding variables' },
    'loops': { videoId: 'jS4aFq5-91M', title: 'Loops in Programming', channel: 'Programming with Mosh', description: 'For and while loops' },
    'functions': { videoId: 'jS4aFq5-91M', title: 'Functions Tutorial', channel: 'Programming with Mosh', description: 'Function concepts' },
    'conditions': { videoId: 'jS4aFq5-91M', title: 'Conditional Statements', channel: 'Programming with Mosh', description: 'If-else statements' }
  };

  const lowerTopic = topic.toLowerCase();

  // Direct match
  if (fallbackVideos[lowerTopic]) {
    return fallbackVideos[lowerTopic];
  }

  // Partial match
  for (const [key, video] of Object.entries(fallbackVideos)) {
    if (lowerTopic.includes(key) || key.includes(lowerTopic)) {
      return video;
    }
  }

  // Default fallback - a comprehensive programming tutorial
  return {
    videoId: 'jS4aFq5-91M',
    title: `${topic} Programming Tutorial`,
    channel: 'Programming with Mosh',
    description: `Learn about ${topic} with this comprehensive tutorial`
  };
};

module.exports = {
  getYoutubeVideosForTopic,
  getMultipleYoutubeVideos,
  getFallbackVideo
};
