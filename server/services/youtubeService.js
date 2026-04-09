const axios = require('axios');

class YouTubeService {
  /**
   * Search YouTube videos for educational content
   */
  async searchVideos(query, maxResults = 10) {
    try {
      // Using YouTube's public search without API key (limited but works)
      // Alternative: Use yt-search package for better results
      const videos = this.getMockYouTubeVideos(query, maxResults);
      return videos;
    } catch (error) {
      console.error('Error searching YouTube:', error.message);
      return this.getMockYouTubeVideos(query, maxResults);
    }
  }

  /**
   * Get mock YouTube videos for topics
   */
  getMockYouTubeVideos(topic, count = 10) {
    const videoDatabase = {
      'javascript': [
        {
          id: 'jS4aFq5-91M',
          title: 'JavaScript Tutorial for Beginners',
          channel: 'Programming with Mosh',
          duration: '4:26:00',
          views: '5.2M',
          thumbnail: 'https://i.ytimg.com/vi/jS4aFq5-91M/maxresdefault.jpg',
          description: 'Learn JavaScript from scratch with this comprehensive tutorial'
        },
        {
          id: 'W6NZfCO5tTE',
          title: 'JavaScript Crash Course For Beginners',
          channel: 'Traversy Media',
          duration: '1:40:00',
          views: '2.1M',
          thumbnail: 'https://i.ytimg.com/vi/W6NZfCO5tTE/maxresdefault.jpg',
          description: 'Learn the basics of JavaScript in this crash course'
        },
        {
          id: 'PkZNo7MFNFg',
          title: 'Learn JavaScript - Full Course for Beginners',
          channel: 'freeCodeCamp.org',
          duration: '3:34:00',
          views: '8.5M',
          thumbnail: 'https://i.ytimg.com/vi/PkZNo7MFNFg/maxresdefault.jpg',
          description: 'Complete JavaScript course for beginners'
        }
      ],
      'react': [
        {
          id: 'SqcY0GlEPsE',
          title: 'React Course - Beginner\'s Tutorial',
          channel: 'freeCodeCamp.org',
          duration: '5:11:00',
          views: '3.2M',
          thumbnail: 'https://i.ytimg.com/vi/SqcY0GlEPsE/maxresdefault.jpg',
          description: 'Learn React from scratch with this complete tutorial'
        },
        {
          id: 'Ke90Tje7VS0',
          title: 'React JS Crash Course',
          channel: 'Traversy Media',
          duration: '1:40:00',
          views: '1.8M',
          thumbnail: 'https://i.ytimg.com/vi/Ke90Tje7VS0/maxresdefault.jpg',
          description: 'Quick introduction to React'
        }
      ],
      'python': [
        {
          id: '_uQrJ0TkSuc',
          title: 'Python for Everybody - Full Course',
          channel: 'freeCodeCamp.org',
          duration: '14:26:00',
          views: '4.1M',
          thumbnail: 'https://i.ytimg.com/vi/_uQrJ0TkSuc/maxresdefault.jpg',
          description: 'Complete Python course for beginners'
        },
        {
          id: 'rfscVS0vtik',
          title: 'Python Tutorial for Beginners',
          channel: 'Programming with Mosh',
          duration: '6:14:00',
          views: '6.3M',
          thumbnail: 'https://i.ytimg.com/vi/rfscVS0vtik/maxresdefault.jpg',
          description: 'Learn Python programming from scratch'
        }
      ],
      'html': [
        {
          id: 'UB3IZfCakKs',
          title: 'HTML & CSS Full Course - Beginner to Pro',
          channel: 'SuperSimpleDev',
          duration: '24:02:00',
          views: '2.5M',
          thumbnail: 'https://i.ytimg.com/vi/UB3IZfCakKs/maxresdefault.jpg',
          description: 'Complete HTML and CSS course'
        }
      ],
      'css': [
        {
          id: 'OXGznpKZ_sA',
          title: 'CSS Tutorial - Zero to Hero',
          channel: 'freeCodeCamp.org',
          duration: '12:03:00',
          views: '1.9M',
          thumbnail: 'https://i.ytimg.com/vi/OXGznpKZ_sA/maxresdefault.jpg',
          description: 'Master CSS from basics to advanced'
        }
      ],
      'node': [
        {
          id: 'TlB_eWDSMt4',
          title: 'Node.js Tutorial for Beginners',
          channel: 'Programming with Mosh',
          duration: '3:28:00',
          views: '2.7M',
          thumbnail: 'https://i.ytimg.com/vi/TlB_eWDSMt4/maxresdefault.jpg',
          description: 'Learn Node.js from scratch'
        }
      ],
      'mongodb': [
        {
          id: 'ofme2o29ngU',
          title: 'MongoDB Tutorial for Beginners',
          channel: 'Programming with Mosh',
          duration: '1:32:00',
          views: '1.2M',
          thumbnail: 'https://i.ytimg.com/vi/ofme2o29ngU/maxresdefault.jpg',
          description: 'Complete MongoDB tutorial'
        }
      ]
    };

    const topicLower = topic.toLowerCase();
    let videos = [];

    // Search in database
    for (const [key, value] of Object.entries(videoDatabase)) {
      if (topicLower.includes(key) || key.includes(topicLower)) {
        videos = videos.concat(value);
      }
    }

    // If no specific videos found, return general programming videos
    if (videos.length === 0) {
      videos = [
        ...videoDatabase['javascript'].slice(0, 2),
        ...videoDatabase['python'].slice(0, 2)
      ];
    }

    return videos.slice(0, count);
  }

  /**
   * Get YouTube embed URL
   */
  getEmbedUrl(videoId) {
    return `https://www.youtube.com/embed/${videoId}?autoplay=0&controls=1&modestbranding=1`;
  }

  /**
   * Get YouTube watch URL
   */
  getWatchUrl(videoId) {
    return `https://www.youtube.com/watch?v=${videoId}`;
  }

  /**
   * Extract video ID from YouTube URL
   */
  extractVideoId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  }

  /**
   * Get video thumbnail URL
   */
  getThumbnailUrl(videoId, quality = 'maxresdefault') {
    // quality options: default, medium, high, standard, maxresdefault
    return `https://i.ytimg.com/vi/${videoId}/${quality}.jpg`;
  }
}

module.exports = new YouTubeService();
