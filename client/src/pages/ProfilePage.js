import React, { useState, useEffect } from 'react';
import { FiArrowLeft, FiEdit2, FiSave, FiX, FiAward, FiTrendingUp, FiBook } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useNotification } from '../hooks/useNotification';
import LoadingSpinner from '../components/LoadingSpinner';

function ProfilePage() {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editingPerformance, setEditingPerformance] = useState(false);
  const [user, setUser] = useState(null);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);
  const [formData, setFormData] = useState({});
  const [performanceFormData, setPerformanceFormData] = useState({});

  useEffect(() => {
    fetchProfileData();
  }, []);

  // Listen for course completion events to refresh data
  useEffect(() => {
    const handleCourseCompleted = () => {
      fetchProfileData();
    };

    window.addEventListener('courseCompleted', handleCourseCompleted);
    return () => window.removeEventListener('courseCompleted', handleCourseCompleted);
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Fetch user profile
      const userRes = await axios.get('http://localhost:5000/api/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(userRes.data);
      setFormData({
        name: userRes.data.name,
        email: userRes.data.email,
        learningStyle: userRes.data.learningStyle || 'visual'
      });

      // Fetch enrolled courses
      const coursesRes = await axios.get('http://localhost:5000/api/courses/enrolled', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEnrolledCourses(coursesRes.data);

      // Fetch performance data
      const perfRes = await axios.get('http://localhost:5000/api/progress/user-performance', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPerformanceData(perfRes.data);
      
      if (perfRes.data.length > 0) {
        const firstPerf = perfRes.data[0];
        setPerformanceFormData({
          studyStreak: firstPerf.studyStreak || 0,
          currentDifficulty: firstPerf.currentDifficulty || 'medium',
          sessionsPerWeek: firstPerf.sessionsPerWeek || 0
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      addNotification('Error loading profile data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:5000/api/auth/profile', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser({ ...user, ...formData });
      setEditing(false);
      addNotification('Profile updated successfully', 'success');
    } catch (error) {
      console.error('Error updating profile:', error);
      addNotification('Error updating profile', 'error');
    }
  };

  const handleEditPerformance = async () => {
    try {
      const token = localStorage.getItem('token');
      if (performanceData.length > 0) {
        await axios.put(
          `http://localhost:5000/api/progress/${performanceData[0]._id}`,
          performanceFormData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        addNotification('Performance settings updated', 'success');
        setEditingPerformance(false);
        fetchProfileData();
      }
    } catch (error) {
      console.error('Error updating performance:', error);
      addNotification('Error updating performance settings', 'error');
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition"
          >
            <FiArrowLeft className="text-2xl" />
          </button>
          <div>
            <h1 className="text-3xl font-bold">My Profile</h1>
            <p className="text-blue-100">View and manage your learning profile</p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Personal Information Section */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Personal Information</h2>
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
              >
                <FiEdit2 /> Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleEditProfile}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
                >
                  <FiSave /> Save
                </button>
                <button
                  onClick={() => {
                    setEditing(false);
                    setFormData({
                      name: user.name,
                      email: user.email,
                      learningStyle: user.learningStyle
                    });
                  }}
                  className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition"
                >
                  <FiX /> Cancel
                </button>
              </div>
            )}
          </div>

          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Learning Style</label>
                <select
                  value={formData.learningStyle}
                  onChange={(e) => setFormData({ ...formData, learningStyle: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="visual">Visual</option>
                  <option value="auditory">Auditory</option>
                  <option value="kinesthetic">Kinesthetic</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Name</p>
                <p className="text-lg font-semibold text-gray-800">{user?.name}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Email</p>
                <p className="text-lg font-semibold text-gray-800">{user?.email}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Learning Style</p>
                <p className="text-lg font-semibold text-gray-800 capitalize">{user?.learningStyle}</p>
              </div>
            </div>
          )}
        </div>

        {/* Performance Metrics Section */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <FiTrendingUp className="text-blue-600" /> Performance Metrics
            </h2>
            {!editingPerformance ? (
              <button
                onClick={() => setEditingPerformance(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
              >
                <FiEdit2 /> Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleEditPerformance}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
                >
                  <FiSave /> Save
                </button>
                <button
                  onClick={() => setEditingPerformance(false)}
                  className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition"
                >
                  <FiX /> Cancel
                </button>
              </div>
            )}
          </div>

          {editingPerformance ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Study Streak (days)</label>
                <input
                  type="number"
                  value={performanceFormData.studyStreak}
                  onChange={(e) => setPerformanceFormData({ ...performanceFormData, studyStreak: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Current Difficulty Level</label>
                <select
                  value={performanceFormData.currentDifficulty}
                  onChange={(e) => setPerformanceFormData({ ...performanceFormData, currentDifficulty: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Sessions Per Week</label>
                <input
                  type="number"
                  value={performanceFormData.sessionsPerWeek}
                  onChange={(e) => setPerformanceFormData({ ...performanceFormData, sessionsPerWeek: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                <p className="text-sm text-gray-600 mb-2">Study Streak</p>
                <p className="text-3xl font-bold text-blue-600">{performanceData[0]?.studyStreak || 0}</p>
                <p className="text-xs text-gray-600 mt-1">days</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
                <p className="text-sm text-gray-600 mb-2">Current Difficulty</p>
                <p className="text-lg font-bold text-purple-600 capitalize">{performanceData[0]?.currentDifficulty || 'medium'}</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                <p className="text-sm text-gray-600 mb-2">Sessions/Week</p>
                <p className="text-3xl font-bold text-green-600">{performanceData[0]?.sessionsPerWeek || 0}</p>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200">
                <p className="text-sm text-gray-600 mb-2">Avg Score</p>
                <p className="text-3xl font-bold text-orange-600">{performanceData[0]?.averageScore?.toFixed(1) || 0}%</p>
              </div>
            </div>
          )}
        </div>

        {/* Enrolled Courses Section */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <FiBook className="text-blue-600" /> Enrolled Courses ({enrolledCourses.length})
          </h2>

          {enrolledCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enrolledCourses.map((course) => {
                const coursePerf = performanceData.find(p => p.courseId === course._id);
                return (
                  <div key={course._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition">
                    <h3 className="font-bold text-lg text-gray-800 mb-2">{course.title}</h3>
                    <p className="text-sm text-gray-600 mb-3">{course.description}</p>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Progress</span>
                        <span className="font-semibold text-blue-600">{coursePerf?.overallProgress || 0}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all"
                          style={{ width: `${coursePerf?.overallProgress || 0}%` }}
                        />
                      </div>
                      {coursePerf?.courseCompleted && (
                        <div className="flex items-center gap-2 text-green-600 text-sm font-semibold mt-2">
                          <span>✓ Completed</span>
                        </div>
                      )}
                      <div className="flex justify-between text-xs text-gray-600 mt-3">
                        <span>Avg Score: {coursePerf?.averageScore?.toFixed(1) || 0}%</span>
                        <span>Time: {coursePerf?.totalTimeSpent || 0} min</span>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(`/course/${course._id}`)}
                      className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition text-sm font-semibold"
                    >
                      View Course
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No courses enrolled yet</p>
              <button
                onClick={() => navigate('/courses')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition"
              >
                Browse Courses
              </button>
            </div>
          )}
        </div>

        {/* Overall Statistics */}
        {performanceData.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <FiAward className="text-blue-600" /> Overall Statistics
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-lg border border-indigo-200">
                <p className="text-sm text-gray-600 mb-2">Total Points</p>
                <p className="text-3xl font-bold text-indigo-600">{user?.totalPoints || 0}</p>
              </div>
              <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-4 rounded-lg border border-pink-200">
                <p className="text-sm text-gray-600 mb-2">Total Time Spent</p>
                <p className="text-3xl font-bold text-pink-600">{performanceData.reduce((sum, p) => sum + (p.totalTimeSpent || 0), 0)}</p>
                <p className="text-xs text-gray-600 mt-1">minutes</p>
              </div>
              <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 p-4 rounded-lg border border-cyan-200">
                <p className="text-sm text-gray-600 mb-2">Badges Earned</p>
                <p className="text-3xl font-bold text-cyan-600">{user?.badges?.length || 0}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProfilePage;
