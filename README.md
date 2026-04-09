# Adaptive E-Learning System

A full-stack intelligent e-learning platform that personalizes content based on student behavior and performance.

## Features

### Core Features
- **User Management**: JWT-based authentication for students and admins
- **Course Management**: Structured courses with topics, subtopics, and multimedia content
- **Behavior Tracking**: Monitors time spent, quiz attempts, accuracy, and learning pace
- **Adaptive Engine**: Recommends content based on weak areas and learning pace
- **Quiz System**: MCQs with auto-evaluation and difficulty tagging
- **Dashboards**: Student and admin dashboards with analytics
- **Gamification**: Badges, streaks, and points system

### Adaptive Features
- Identifies weak areas from low quiz scores
- Recommends next topics based on performance
- Adjusts difficulty level (easy/medium/hard)
- Calculates learning pace (slow/normal/fast)
- Personalized learning paths

## Tech Stack

- **Frontend**: React.js with Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Authentication**: JWT
- **Charts**: Recharts
- **Icons**: React Icons

## Project Structure

```
adaptive-elearning-system/
├── server/
│   ├── models/
│   │   ├── User.js
│   │   ├── Course.js
│   │   ├── Quiz.js
│   │   └── Progress.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── courses.js
│   │   ├── quizzes.js
│   │   ├── progress.js
│   │   ├── adaptive.js
│   │   └── admin.js
│   ├── middleware/
│   │   └── auth.js
│   ├── services/
│   │   └── adaptiveEngine.js
│   ├── index.js
│   └── .env.example
├── client/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Signup.js
│   │   │   ├── StudentDashboard.js
│   │   │   ├── AdminDashboard.js
│   │   │   ├── CourseDetail.js
│   │   │   └── Quiz.js
│   │   ├── components/
│   │   │   └── Navbar.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── package.json
```

## Installation

### Prerequisites
- Node.js (v14+)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Clone the repository
```bash
git clone <repository-url>
cd adaptive-elearning-system
```

2. Install dependencies
```bash
npm install
```

3. Create `.env` file in server directory
```bash
cp server/.env.example server/.env
```

4. Update `.env` with your configuration
```
MONGODB_URI=mongodb://localhost:27017/elearning
JWT_SECRET=your_secret_key_here
PORT=5000
NODE_ENV=development
```

5. Start MongoDB
```bash
mongod
```

### Frontend Setup

1. Navigate to client directory
```bash
cd client
npm install
```

2. Create `.env` file (optional)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Running the Application

### Development Mode

From root directory:
```bash
npm run dev
```

This runs both server and client concurrently.

Or separately:

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```

### Production Build

```bash
npm run build
npm start
```

## API Documentation

### Authentication Endpoints

**POST /api/auth/signup**
- Register new user
- Body: `{ name, email, password, role }`

**POST /api/auth/login**
- Login user
- Body: `{ email, password }`
- Returns: `{ token, user }`

**GET /api/auth/profile**
- Get user profile
- Headers: `Authorization: Bearer <token>`

### Course Endpoints

**GET /api/courses**
- Get all courses

**GET /api/courses/:id**
- Get course details

**POST /api/courses**
- Create course (admin only)
- Body: `{ title, description, topics }`

**POST /api/courses/:id/enroll**
- Enroll in course

### Quiz Endpoints

**GET /api/quizzes/:id**
- Get quiz details

**POST /api/quizzes/:id/submit**
- Submit quiz answers
- Body: `{ answers: [0, 1, 2, ...] }`
- Returns: `{ score, passed }`

### Progress Endpoints

**GET /api/progress/:courseId**
- Get course progress

**POST /api/progress/track-time**
- Track time spent on topic
- Body: `{ courseId, topicId, timeSpent }`

### Adaptive Endpoints

**GET /api/adaptive/recommendations/:courseId**
- Get personalized recommendations

**GET /api/adaptive/learning-path/:courseId**
- Get learning path info

### Admin Endpoints

**GET /api/admin/students**
- Get all students (admin only)

**GET /api/admin/student-analytics/:studentId**
- Get student analytics (admin only)

## Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: 'student' | 'admin',
  learningStyle: 'visual' | 'auditory' | 'kinesthetic',
  enrolledCourses: [ObjectId],
  badges: [String],
  streak: Number,
  totalPoints: Number,
  createdAt: Date
}
```

### Course
```javascript
{
  title: String,
  description: String,
  instructor: ObjectId,
  topics: [{
    title: String,
    description: String,
    difficulty: 'easy' | 'medium' | 'hard',
    videoUrl: String,
    notes: String,
    estimatedTime: Number,
    subtopics: [...]
  }],
  prerequisites: [ObjectId],
  createdAt: Date
}
```

### Progress
```javascript
{
  userId: ObjectId,
  courseId: ObjectId,
  topicProgress: [{
    topicId: ObjectId,
    completed: Boolean,
    timeSpent: Number,
    lastAccessed: Date,
    difficulty: String
  }],
  quizAttempts: [{
    quizId: ObjectId,
    score: Number,
    attempts: Number,
    lastAttemptDate: Date
  }],
  overallProgress: Number,
  averageScore: Number,
  learningPace: 'slow' | 'normal' | 'fast',
  updatedAt: Date
}
```

## Adaptive Engine Logic

The adaptive engine analyzes:

1. **Weak Areas**: Topics with quiz scores < 70%
2. **Learning Pace**: Based on average time per topic
3. **Difficulty Adjustment**:
   - Score >= 85%: Hard
   - Score >= 70%: Medium
   - Score < 70%: Easy

4. **Recommendations**: Prioritizes weak areas and suggests progression topics

## Features Implemented

✅ User authentication (JWT)
✅ Course management
✅ Quiz system with auto-evaluation
✅ Progress tracking
✅ Adaptive recommendations
✅ Student dashboard with charts
✅ Admin dashboard with analytics
✅ Responsive UI with Tailwind CSS
✅ Time tracking
✅ Learning pace calculation
✅ Difficulty adjustment

## Future Enhancements

- ML-based performance prediction
- Advanced clustering for student grouping
- Chatbot for student assistance
- Video streaming integration
- Real-time notifications
- Mobile app
- Advanced gamification
- Social learning features

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in .env

### CORS Error
- Verify backend is running on correct port
- Check REACT_APP_API_URL in client .env

### Port Already in Use
- Change PORT in server .env
- Update proxy in client package.json

## License

MIT License

## Support

For issues and questions, please create an issue in the repository.
