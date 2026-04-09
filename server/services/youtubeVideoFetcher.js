const axios = require('axios');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

class YouTubeVideoFetcher {
  async fetchVideoLinksForTopic(topicName, courseTitle) {
    try {
      if (!GEMINI_API_KEY) {
        console.warn('Gemini API key not configured');
        return this.getFallbackVideoLinks(topicName);
      }

      const prompt = `Find the best YouTube video ID for teaching "${topicName}" in the context of "${courseTitle}".

Return ONLY a JSON object with this exact format:
{
  "videoId": "YouTube_video_ID_here",
  "videoTitle": "Exact title of the video",
  "duration": "video duration in minutes"
}

Important:
- The videoId should be a valid YouTube video ID (11 characters)
- Find educational, high-quality videos
- Prefer official channels and well-known educators
- Return ONLY the JSON, no other text`;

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
          },
          timeout: 10000
        }
      );

      if (!response.data.candidates || !response.data.candidates[0]) {
        return this.getFallbackVideoLinks(topicName);
      }

      const content = response.data.candidates[0].content.parts[0].text;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        return this.getFallbackVideoLinks(topicName);
      }

      const videoData = JSON.parse(jsonMatch[0]);
      
      // Validate video ID format
      if (videoData.videoId && videoData.videoId.length === 11) {
        return videoData;
      }
      
      return this.getFallbackVideoLinks(topicName);
    } catch (error) {
      console.warn('Error fetching video from Gemini:', error.message);
      return this.getFallbackVideoLinks(topicName);
    }
  }

  getFallbackVideoLinks(topicName) {
    const videoDatabase = {
      'Arrays and Linked Lists': {
        videoId: 'RBSGKlAoLKU',
        videoTitle: 'Arrays and Linked Lists - Complete Tutorial',
        duration: '45'
      },
      'Stacks and Queues': {
        videoId: 'wjI1WNcIntg',
        videoTitle: 'Stacks and Queues Explained',
        duration: '50'
      },
      'Trees and Graphs': {
        videoId: 'DQcqBkzno6M',
        videoTitle: 'Tree and Graph Algorithms',
        duration: '60'
      },
      'Classes and Objects': {
        videoId: 'pTB0EiLXUC8',
        videoTitle: 'OOP Basics - Classes and Objects',
        duration: '40'
      },
      'Inheritance and Polymorphism': {
        videoId: 'xoL6WDrfn1M',
        videoTitle: 'Inheritance and Polymorphism',
        duration: '50'
      },
      'Design Patterns': {
        videoId: 'NU_1StN5Tkk',
        videoTitle: 'Design Patterns in OOP',
        duration: '55'
      },
      'SQL Basics': {
        videoId: '7Vf4S8NVUg0',
        videoTitle: 'SQL Tutorial for Beginners',
        duration: '45'
      },
      'Database Design & Normalization': {
        videoId: 'ztynUmnA5uU',
        videoTitle: 'Database Normalization Explained',
        duration: '55'
      },
      'Advanced SQL & Optimization': {
        videoId: 'BHwzDmr6d7s',
        videoTitle: 'SQL Query Optimization',
        duration: '60'
      },
      'HTML & CSS Fundamentals': {
        videoId: 'UB3IZfCakKs',
        videoTitle: 'HTML & CSS Full Course',
        duration: '40'
      },
      'JavaScript & DOM Manipulation': {
        videoId: 'W6NZfCO5tTE',
        videoTitle: 'JavaScript Complete Course',
        duration: '50'
      },
      'React & Node.js Backend': {
        videoId: 'SqcY0GlEPsE',
        videoTitle: 'React & Node.js Full Stack',
        duration: '65'
      },
      'Processes and Threads': {
        videoId: 'OrM7nZcxXZU',
        videoTitle: 'OS Processes and Threads',
        duration: '50'
      },
      'Memory Management': {
        videoId: 'qdkxF7kE5L4',
        videoTitle: 'Memory Management in OS',
        duration: '60'
      },
      'File Systems & I/O': {
        videoId: 'mzUmwVQHIL4',
        videoTitle: 'File Systems Explained',
        duration: '55'
      },
      'OSI Model & TCP/IP': {
        videoId: 'BNHY-TY7sPc',
        videoTitle: 'OSI Model and TCP/IP',
        duration: '50'
      },
      'Network Protocols': {
        videoId: 'kBXQZMmiA7o',
        videoTitle: 'Network Protocols Deep Dive',
        duration: '60'
      },
      'Routing & Switching': {
        videoId: 'On-W-D-AvIo',
        videoTitle: 'Routing and Switching',
        duration: '55'
      },
      'Python Basics': {
        videoId: '_uQrJ0TkSuc',
        videoTitle: 'Python for Everybody',
        duration: '40'
      },
      'Object-Oriented Python': {
        videoId: 'rfscVS0vtik',
        videoTitle: 'Python OOP Tutorial',
        duration: '50'
      },
      'Advanced Python & Libraries': {
        videoId: 'qwAFL1597eM',
        videoTitle: 'Advanced Python Concepts',
        duration: '60'
      },
      'Java Basics & Syntax': {
        videoId: 'eIrMbAQSU34',
        videoTitle: 'Java Tutorial for Beginners',
        duration: '45'
      },
      'Java OOP Concepts': {
        videoId: 'xk4_1vDrzzo',
        videoTitle: 'Java OOP Mastery',
        duration: '55'
      },
      'Collections & Streams': {
        videoId: 'f5IsSF6yO60',
        videoTitle: 'Java Collections Framework',
        duration: '60'
      },
      'SDLC & Methodologies': {
        videoId: 'qOTtXUlnAyM',
        videoTitle: 'Software Development Lifecycle',
        duration: '45'
      },
      'Design Patterns & Architecture': {
        videoId: 'v9ScbrmfXHc',
        videoTitle: 'Software Architecture Patterns',
        duration: '55'
      },
      'Testing & Quality Assurance': {
        videoId: 'u6QfIXjTiow',
        videoTitle: 'Software Testing Fundamentals',
        duration: '50'
      }
    };

    return videoDatabase[topicName] || {
      videoId: 'dQw4w9WgXcQ',
      videoTitle: 'Educational Video',
      duration: '45'
    };
  }
}

module.exports = new YouTubeVideoFetcher();
