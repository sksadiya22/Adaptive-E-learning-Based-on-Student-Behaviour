import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { courseAPI, adaptiveAPI } from '../services/api';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FiBook, FiTrendingUp, FiAward, FiClock, FiCheckCircle } from 'react-icons/fi';
import CourseCard from '../components/CourseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotification } from '../hooks/useNotification';

function StudentDashboard() {
  const [courses, setCourses] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [learningPath, setLearningPath] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotification();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch enrolled courses instead of all courses
      const coursesRes = await courseAPI.getEnrolledCourses();
      setCourses(coursesRes.data);
      
      if (coursesRes.data.length > 0) {
        const courseId = coursesRes.data[0]._id;
        try {
          const recRes = await adaptiveAPI.getRecommendations(courseId);
          setRecommendations(recRes.data.recommendations || []);
        } catch (err) {
          console.log('Recommendations not available');
        }
        
        try {
          const pathRes = await adaptiveAPI.getLearningPath(courseId);
          setLearningPath(pathRes.data);
        } catch (err) {
          console.log('Learning path not available');
        }
      }
    } catch (error) {
      addNotification('Failed to load dashboard data', 'error');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Listen for course completion events to refresh data
  useEffect(() => {
    const handleCourseCompleted = () => {
      fetchData();
    };

    window.addEventListener('courseCompleted', handleCourseCompleted);
    return () => window.removeEventListener('courseCompleted', handleCourseCompleted);
  }, [fetchData]);

  if (loading) return <LoadingSpinner fullScreen />;

  const chartData = [
    { name: 'Week 1', score: 65 },
    { name: 'Week 2', score: 72 },
    { name: 'Week 3', score: 78 },
    { name: 'Week 4', score: 85 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome Back!</h1>
          <p className="text-lg text-gray-600">Continue your learning journey</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Courses Enrolled</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">{courses.length}</p>
              </div>
              <div className="bg-blue-100 p-4 rounded-lg">
                <FiBook className="text-2xl text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Average Score</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{learningPath?.averageScore?.toFixed(1) || 0}%</p>
              </div>
              <div className="bg-green-100 p-4 rounded-lg">
                <FiTrendingUp className="text-2xl text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Learning Pace</p>
                <p className="text-3xl font-bold text-purple-600 mt-2 capitalize">{learningPath?.learningPace || 'Normal'}</p>
              </div>
              <div className="bg-purple-100 p-4 rounded-lg">
                <FiClock className="text-2xl text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Achievements</p>
                <p className="text-3xl font-bold text-orange-600 mt-2">5</p>
              </div>
              <div className="bg-orange-100 p-4 rounded-lg">
                <FiAward className="text-2xl text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Performance Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Difficulty Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[
                { name: 'Easy', value: 30 },
                { name: 'Medium', value: 50 },
                { name: 'Hard', value: 20 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recommendations and Courses */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          {/* Recommendations */}
          <div className="lg:col-span-1 bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Recommended Topics</h2>
            <div className="space-y-3">
              {recommendations.length > 0 ? (
                recommendations.map((rec, idx) => (
                  <div key={idx} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-l-4 border-blue-500">
                    <p className="font-semibold text-gray-800 text-sm">{rec.title}</p>
                    <p className="text-xs text-gray-600 mt-1">{rec.reason}</p>
                    <span className={`inline-block mt-2 px-2 py-1 rounded text-xs font-bold ${
                      rec.priority === 'high' ? 'bg-red-200 text-red-800' : 'bg-yellow-200 text-yellow-800'
                    }`}>
                      {rec.priority.toUpperCase()}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-gray-600 text-sm">No recommendations yet. Keep learning!</p>
              )}
            </div>
          </div>

          {/* Recent Courses */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">Your Courses</h2>
              <Link to="/courses" className="text-blue-600 hover:text-blue-700 font-semibold text-sm">
                View All →
              </Link>
            </div>
            <div className="space-y-3">
              {courses.slice(0, 3).map(course => (
                <Link
                  key={course._id}
                  to={`/course/${course._id}`}
                  className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg hover:shadow-md transition border border-blue-100"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{course.title}</p>
                      <p className="text-sm text-gray-600 mt-1">{course.topics?.length || 0} topics</p>
                    </div>
                    <FiCheckCircle className="text-green-600 text-xl flex-shrink-0" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* All Courses Grid */}
        <div>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-800">Continue Learning</h2>
            <Link to="/courses" className="text-blue-600 hover:text-blue-700 font-semibold">
              Browse All Courses →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 3).map(course => (
              <CourseCard key={course._id} course={course} enrolled={true} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;
