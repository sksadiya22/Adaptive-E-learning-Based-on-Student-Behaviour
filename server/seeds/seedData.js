const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const geminiYoutubeService = require('../services/geminiYoutubeService');
require('dotenv').config();

// B.Tech Curriculum with dynamic YouTube video fetching
const getBTechCourses = async () => {
  const courses = [
    {
      title: 'Data Structures & Algorithms',
      description: 'Master fundamental data structures and algorithms essential for competitive programming and interviews.',
      category: 'Core CS',
      topics: [
        {
          title: 'Arrays and Linked Lists',
          difficulty: 'easy',
          time: 45,
          videoId: 'RBSGKlAoLKU',
          videoTitle: 'Arrays and Linked Lists - Complete Tutorial'
        },
        {
          title: 'Stacks and Queues',
          difficulty: 'medium',
          time: 50,
          videoId: 'wjI1WNcIntg',
          videoTitle: 'Stacks and Queues Explained'
        },
        {
          title: 'Trees and Graphs',
          difficulty: 'hard',
          time: 60,
          videoId: 'DQcqBkzno6M',
          videoTitle: 'Tree and Graph Algorithms'
        }
      ]
    },
    {
      title: 'Object-Oriented Programming',
      description: 'Learn OOP concepts including classes, inheritance, polymorphism, and design patterns.',
      category: 'Core CS',
      topics: [
        {
          title: 'Classes and Objects',
          difficulty: 'easy',
          time: 40,
          videoId: 'pTB0EiLXUC8',
          videoTitle: 'OOP Basics - Classes and Objects'
        },
        {
          title: 'Inheritance and Polymorphism',
          difficulty: 'medium',
          time: 50,
          videoId: 'xoL6WDrfn1M',
          videoTitle: 'Inheritance and Polymorphism'
        },
        {
          title: 'Design Patterns',
          difficulty: 'hard',
          time: 55,
          videoId: 'NU_1StN5Tkk',
          videoTitle: 'Design Patterns in OOP'
        }
      ]
    },
    {
      title: 'Database Management Systems',
      description: 'Comprehensive DBMS course covering SQL, normalization, transactions, and query optimization.',
      category: 'Core CS',
      topics: [
        {
          title: 'SQL Basics',
          difficulty: 'easy',
          time: 45,
          videoId: '7Vf4S8NVUg0',
          videoTitle: 'SQL Tutorial for Beginners'
        },
        {
          title: 'Database Design & Normalization',
          difficulty: 'medium',
          time: 55,
          videoId: 'ztynUmnA5uU',
          videoTitle: 'Database Normalization Explained'
        },
        {
          title: 'Advanced SQL & Optimization',
          difficulty: 'hard',
          time: 60,
          videoId: 'BHwzDmr6d7s',
          videoTitle: 'SQL Query Optimization'
        }
      ]
    },
    {
      title: 'Web Development Full Stack',
      description: 'Complete web development course covering frontend, backend, and deployment.',
      category: 'Web Development',
      topics: [
        {
          title: 'HTML & CSS Fundamentals',
          difficulty: 'easy',
          time: 40,
          videoId: 'UB3IZfCakKs',
          videoTitle: 'HTML & CSS Full Course'
        },
        {
          title: 'JavaScript & DOM Manipulation',
          difficulty: 'medium',
          time: 50,
          videoId: 'W6NZfCO5tTE',
          videoTitle: 'JavaScript Complete Course'
        },
        {
          title: 'React & Node.js Backend',
          difficulty: 'hard',
          time: 65,
          videoId: 'SqcY0GlEPsE',
          videoTitle: 'React & Node.js Full Stack'
        }
      ]
    },
    {
      title: 'Operating Systems',
      description: 'Learn OS concepts including processes, threads, memory management, and file systems.',
      category: 'Core CS',
      topics: [
        {
          title: 'Processes and Threads',
          difficulty: 'medium',
          time: 50,
          videoId: 'OrM7nZcxXZU',
          videoTitle: 'OS Processes and Threads'
        },
        {
          title: 'Memory Management',
          difficulty: 'hard',
          time: 60,
          videoId: 'qdkxF7kE5L4',
          videoTitle: 'Memory Management in OS'
        },
        {
          title: 'File Systems & I/O',
          difficulty: 'hard',
          time: 55,
          videoId: 'mzUmwVQHIL4',
          videoTitle: 'File Systems Explained'
        }
      ]
    },
    {
      title: 'Computer Networks',
      description: 'Comprehensive networking course covering OSI model, TCP/IP, and network protocols.',
      category: 'Core CS',
      topics: [
        {
          title: 'OSI Model & TCP/IP',
          difficulty: 'medium',
          time: 50,
          videoId: 'BNHY-TY7sPc',
          videoTitle: 'OSI Model and TCP/IP'
        },
        {
          title: 'Network Protocols',
          difficulty: 'hard',
          time: 60,
          videoId: 'kBXQZMmiA7o',
          videoTitle: 'Network Protocols Deep Dive'
        },
        {
          title: 'Routing & Switching',
          difficulty: 'hard',
          time: 55,
          videoId: 'On-W-D-AvIo',
          videoTitle: 'Routing and Switching'
        }
      ]
    },
    {
      title: 'Python Programming',
      description: 'Master Python programming from basics to advanced concepts and libraries.',
      category: 'Programming',
      topics: [
        {
          title: 'Python Basics',
          difficulty: 'easy',
          time: 40,
          videoId: '_uQrJ0TkSuc',
          videoTitle: 'Python for Everybody'
        },
        {
          title: 'Object-Oriented Python',
          difficulty: 'medium',
          time: 50,
          videoId: 'rfscVS0vtik',
          videoTitle: 'Python OOP Tutorial'
        },
        {
          title: 'Advanced Python & Libraries',
          difficulty: 'hard',
          time: 60,
          videoId: 'qwAFL1597eM',
          videoTitle: 'Advanced Python Concepts'
        }
      ]
    },
    {
      title: 'Java Programming',
      description: 'Complete Java course covering fundamentals, OOP, and enterprise development.',
      category: 'Programming',
      topics: [
        {
          title: 'Java Basics & Syntax',
          difficulty: 'easy',
          time: 45,
          videoId: 'eIrMbAQSU34',
          videoTitle: 'Java Tutorial for Beginners'
        },
        {
          title: 'Java OOP Concepts',
          difficulty: 'medium',
          time: 55,
          videoId: 'xk4_1vDrzzo',
          videoTitle: 'Java OOP Mastery'
        },
        {
          title: 'Collections & Streams',
          difficulty: 'hard',
          time: 60,
          videoId: 'f5IsSF6yO60',
          videoTitle: 'Java Collections Framework'
        }
      ]
    },
    {
      title: 'Software Engineering',
      description: 'Learn software development lifecycle, design patterns, and best practices.',
      category: 'Software Engineering',
      topics: [
        {
          title: 'SDLC & Methodologies',
          difficulty: 'medium',
          time: 45,
          videoId: 'qOTtXUlnAyM',
          videoTitle: 'Software Development Lifecycle'
        },
        {
          title: 'Design Patterns & Architecture',
          difficulty: 'hard',
          time: 55,
          videoId: 'v9ScbrmfXHc',
          videoTitle: 'Software Architecture Patterns'
        },
        {
          title: 'Testing & Quality Assurance',
          difficulty: 'hard',
          time: 50,
          videoId: 'u6QfIXjTiow',
          videoTitle: 'Software Testing Fundamentals'
        }
      ]
    }
  ];

  // Fetch videos for each topic dynamically
  console.log('Fetching YouTube videos for course topics...');
  for (const course of courses) {
    for (const topic of course.topics) {
      try {
        console.log(`Fetching video for: ${topic.title}`);
        const videoData = await geminiYoutubeService.getYoutubeVideosForTopic(topic.title, topic.difficulty);

        topic.videoId = videoData.videoId;
        topic.videoTitle = videoData.title;
        topic.videoChannel = videoData.channel;
        topic.description = videoData.description;

        // Add a small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Error fetching video for ${topic.title}:`, error.message);
        // Use fallback video
        const fallback = geminiYoutubeService.getFallbackVideo(topic.title);
        topic.videoId = fallback.videoId;
        topic.videoTitle = fallback.title;
        topic.videoChannel = fallback.channel;
        topic.description = fallback.description;
      }
    }
  }

  return courses;
};

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/elearning');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    await Quiz.deleteMany({});

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log('✓ Admin created:', admin.email);

    // Create student users
    const student1 = await User.create({
      name: 'Raj Kumar',
      email: 'raj@example.com',
      password: 'student123',
      role: 'student',
      learningStyle: 'visual'
    });

    const student2 = await User.create({
      name: 'Priya Singh',
      email: 'priya@example.com',
      password: 'student123',
      role: 'student',
      learningStyle: 'auditory'
    });
    console.log('✓ Students created');

    // Get B.Tech courses with dynamic video fetching
    const bTechCourses = await getBTechCourses();
    const createdCourses = [];

    // Create courses with YouTube videos
    for (const courseData of bTechCourses) {
      const topics = [];

      for (const topic of courseData.topics) {
        topics.push({
          _id: new mongoose.Types.ObjectId(),
          title: topic.title,
          description: topic.description || `Learn ${topic.title} - ${courseData.title}`,
          difficulty: topic.difficulty,
          videoUrl: `https://www.youtube.com/embed/${topic.videoId}`,
          videoTitle: topic.videoTitle,
          videoId: topic.videoId,
          notes: `Key concepts for ${topic.title}`,
          estimatedTime: topic.estimatedTime,
          subtopics: []
        });
      }

      const course = await Course.create({
        title: courseData.title,
        description: courseData.description,
        category: courseData.category,
        instructor: admin._id,
        topics: topics
      });

      createdCourses.push(course);
      console.log(`✓ Created course: ${course.title}`);
    }

    console.log(`\n✓ Total courses created: ${createdCourses.length}`);

    // Create quizzes for each course
    const quizzes = [];
    for (const course of createdCourses) {
      for (let i = 0; i < course.topics.length; i++) {
        const topic = course.topics[i];
        const quiz = await Quiz.create({
          topicId: topic._id,
          courseId: course._id,
          title: `${topic.title} Quiz`,
          questions: [
            {
              _id: new mongoose.Types.ObjectId(),
              text: `What is the main concept of ${topic.title}?`,
              options: [
                'Option A - Fundamental concept',
                'Option B - Advanced technique',
                'Option C - Best practice',
                'Option D - Common mistake'
              ],
              correctAnswer: 0,
              difficulty: topic.difficulty,
              explanation: `This is a key concept in ${topic.title}`
            },
            {
              _id: new mongoose.Types.ObjectId(),
              text: `How would you apply ${topic.title} in practice?`,
              options: [
                'Use it for basic tasks',
                'Use it for complex scenarios',
                'Use it for optimization',
                'Use it for debugging'
              ],
              correctAnswer: 1,
              difficulty: topic.difficulty,
              explanation: `Practical application of ${topic.title}`
            },
            {
              _id: new mongoose.Types.ObjectId(),
              text: `What is a common mistake with ${topic.title}?`,
              options: [
                'Overcomplicating it',
                'Not understanding the basics',
                'Ignoring edge cases',
                'All of the above'
              ],
              correctAnswer: 3,
              difficulty: topic.difficulty,
              explanation: `Common pitfalls when working with ${topic.title}`
            }
          ],
          passingScore: 70
        });
        quizzes.push(quiz);
      }
    }

    console.log(`✓ Created ${quizzes.length} quizzes`);

    // Enroll students in courses
    student1.enrolledCourses = createdCourses.slice(0, 5).map(c => c._id);
    student2.enrolledCourses = createdCourses.slice(0, 4).map(c => c._id);
    await student1.save();
    await student2.save();

    console.log('✓ Students enrolled in courses');
    console.log('\n✅ Seed data created successfully!');
    console.log('\n📚 B.Tech Courses Added:');
    createdCourses.forEach((course, idx) => {
      console.log(`  ${idx + 1}. ${course.title} (${course.topics.length} topics) - ${course.category}`);
    });
    console.log('\n🔐 Test Credentials:');
    console.log('  Student 1 - Email: raj@example.com, Password: student123');
    console.log('  Student 2 - Email: priya@example.com, Password: student123');
    console.log('  Admin - Email: admin@example.com, Password: admin123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
