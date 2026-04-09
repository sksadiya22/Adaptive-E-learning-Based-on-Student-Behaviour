const axios = require('axios');

const KHAN_API_BASE = 'https://www.khanacademy.org/api/v1';

class KhanAcademyService {
  /**
   * Fetch all topics from Khan Academy
   */
  async getTopics() {
    try {
      const response = await axios.get(`${KHAN_API_BASE}/topics`, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching Khan Academy topics:', error.message);
      return null;
    }
  }

  /**
   * Fetch specific topic details
   */
  async getTopic(topicSlug) {
    try {
      const response = await axios.get(`${KHAN_API_BASE}/topic/${topicSlug}`, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching Khan Academy topic ${topicSlug}:`, error.message);
      return null;
    }
  }

  /**
   * Fetch all exercises
   */
  async getExercises() {
    try {
      const response = await axios.get(`${KHAN_API_BASE}/exercises`, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching Khan Academy exercises:', error.message);
      return null;
    }
  }

  /**
   * Fetch videos for a topic
   */
  async getVideos(topicSlug) {
    try {
      const topic = await this.getTopic(topicSlug);
      if (!topic || !topic.children) return [];

      const videos = [];
      for (const child of topic.children) {
        if (child.kind === 'Video') {
          videos.push({
            id: child.id,
            title: child.title,
            description: child.description,
            duration: child.duration || 0,
            slug: child.slug,
            url: `https://www.khanacademy.org${child.url}`,
            thumbnail: child.thumbnail_url || null
          });
        }
      }
      return videos;
    } catch (error) {
      console.error('Error fetching videos:', error.message);
      return [];
    }
  }

  /**
   * Transform Khan Academy data to course format
   */
  transformToCourse(khanTopic) {
    if (!khanTopic) return null;

    return {
      title: khanTopic.title,
      description: khanTopic.description || `Learn about ${khanTopic.title}`,
      source: 'Khan Academy',
      sourceUrl: `https://www.khanacademy.org${khanTopic.url}`,
      topics: this.extractTopics(khanTopic),
      difficulty: this.estimateDifficulty(khanTopic.title),
      estimatedHours: this.estimateHours(khanTopic),
      thumbnail: khanTopic.thumbnail_url || null
    };
  }

  /**
   * Extract topics from Khan Academy data
   */
  extractTopics(khanTopic) {
    const topics = [];
    
    if (!khanTopic.children) return topics;

    for (const child of khanTopic.children) {
      if (child.kind === 'Topic' || child.kind === 'Video') {
        topics.push({
          title: child.title,
          description: child.description || `Learn about ${child.title}`,
          difficulty: this.estimateDifficulty(child.title),
          videoUrl: child.kind === 'Video' ? `https://www.khanacademy.org${child.url}` : null,
          duration: child.duration || 0,
          estimatedTime: Math.ceil((child.duration || 0) / 60) + 10, // Add 10 min for exercises
          subtopics: child.children ? child.children.slice(0, 3).map(sub => ({
            title: sub.title,
            content: sub.description || `Learn about ${sub.title}`,
            videoUrl: sub.kind === 'Video' ? `https://www.khanacademy.org${sub.url}` : null
          })) : []
        });
      }
    }

    return topics.slice(0, 5); // Limit to 5 topics per course
  }

  /**
   * Estimate difficulty based on title
   */
  estimateDifficulty(title) {
    const title_lower = title.toLowerCase();
    
    if (title_lower.includes('advanced') || title_lower.includes('calculus') || title_lower.includes('linear algebra')) {
      return 'hard';
    }
    if (title_lower.includes('intro') || title_lower.includes('basics') || title_lower.includes('fundamentals')) {
      return 'easy';
    }
    return 'medium';
  }

  /**
   * Estimate hours needed
   */
  estimateHours(khanTopic) {
    let totalMinutes = 0;
    
    const countMinutes = (item) => {
      if (item.duration) totalMinutes += item.duration;
      if (item.children) {
        item.children.forEach(child => countMinutes(child));
      }
    };

    if (khanTopic.children) {
      khanTopic.children.forEach(child => countMinutes(child));
    }

    return Math.ceil(totalMinutes / 60) + 2; // Add 2 hours for exercises
  }

  /**
   * Fetch popular courses from Khan Academy
   */
  async getPopularCourses() {
    try {
      const topics = await this.getTopics();
      if (!topics || !topics.children) return [];

      const courses = [];
      const popularTopics = topics.children.slice(0, 8); // Get first 8 topics

      for (const topic of popularTopics) {
        const courseData = this.transformToCourse(topic);
        if (courseData) {
          courses.push(courseData);
        }
      }

      return courses;
    } catch (error) {
      console.error('Error getting popular courses:', error.message);
      return [];
    }
  }

  /**
   * Search courses by keyword
   */
  async searchCourses(keyword) {
    try {
      const topics = await this.getTopics();
      if (!topics || !topics.children) return [];

      const keyword_lower = keyword.toLowerCase();
      const results = [];

      const searchInTopics = (items) => {
        for (const item of items) {
          if (item.title.toLowerCase().includes(keyword_lower)) {
            const courseData = this.transformToCourse(item);
            if (courseData) {
              results.push(courseData);
            }
          }
          if (item.children) {
            searchInTopics(item.children);
          }
        }
      };

      searchInTopics(topics.children);
      return results.slice(0, 10); // Limit to 10 results
    } catch (error) {
      console.error('Error searching courses:', error.message);
      return [];
    }
  }

  /**
   * Get course by slug
   */
  async getCourseBySlug(slug) {
    try {
      const topic = await this.getTopic(slug);
      if (!topic) return null;
      return this.transformToCourse(topic);
    } catch (error) {
      console.error('Error getting course by slug:', error.message);
      return null;
    }
  }

  /**
   * Generate practice questions from Khan Academy content
   */
  generatePracticeQuestions(topic, difficulty = 'medium') {
    const questions = [
      {
        text: `What is the main concept of ${topic}?`,
        options: [
          'Option A: Fundamental concept',
          'Option B: Advanced technique',
          'Option C: Best practice',
          'Option D: Common mistake'
        ],
        correctAnswer: 0,
        difficulty,
        explanation: `This is a key concept in ${topic}`
      },
      {
        text: `How would you apply ${topic} in practice?`,
        options: [
          'Use it for basic tasks',
          'Use it for complex scenarios',
          'Use it for optimization',
          'Use it for debugging'
        ],
        correctAnswer: 1,
        difficulty,
        explanation: `Practical application of ${topic}`
      },
      {
        text: `What is a common mistake with ${topic}?`,
        options: [
          'Overcomplicating it',
          'Not understanding the basics',
          'Ignoring edge cases',
          'All of the above'
        ],
        correctAnswer: 3,
        difficulty,
        explanation: `Common pitfalls when working with ${topic}`
      }
    ];

    return questions;
  }
}

module.exports = new KhanAcademyService();
