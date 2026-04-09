import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FiTrendingUp, FiZap, FiTarget, FiAward, FiClock, FiActivity } from 'react-icons/fi';
import axios from 'axios';

function AnalyticsDashboard({ courseId }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [courseId]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/adaptive/analytics/${courseId}`);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !analytics) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  // Prepare chart data
  const scoreDistribution = [
    { range: '0-20%', count: 2 },
    { range: '20-40%', count: 3 },
    { range: '40-60%', count: 5 },
    { range: '60-80%', count: 8 },
    { range: '80-100%', count: 12 }
  ];

  const learningStyleData = [
    { name: 'Video', value: analytics.videoTimeSpent || 0 },
    { name: 'Text', value: analytics.textTimeSpent || 0 },
    { name: 'Interactive', value: analytics.interactiveTimeSpent || 0 }
  ];

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-8">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Average Score</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{analytics.averageScore?.toFixed(1)}%</p>
            </div>
            <div className="bg-blue-100 p-4 rounded-lg">
              <FiTarget className="text-2xl text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Study Streak</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{analytics.studyStreak} days</p>
            </div>
            <div className="bg-green-100 p-4 rounded-lg">
              <FiZap className="text-2xl text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Improvement Rate</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">{analytics.improvementRate?.toFixed(1)}%</p>
            </div>
            <div className="bg-purple-100 p-4 rounded-lg">
              <FiTrendingUp className="text-2xl text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Time Spent</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">{(analytics.totalTimeSpent / 60)?.toFixed(1)}h</p>
            </div>
            <div className="bg-orange-100 p-4 rounded-lg">
              <FiClock className="text-2xl text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Quiz Attempts</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{analytics.quizAttempts}</p>
            </div>
            <div className="bg-red-100 p-4 rounded-lg">
              <FiActivity className="text-2xl text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Achievements</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">5</p>
            </div>
            <div className="bg-yellow-100 p-4 rounded-lg">
              <FiAward className="text-2xl text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Trend */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Scores Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.recentScores?.map((score, idx) => ({ attempt: idx + 1, score })) || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="attempt" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Learning Style Distribution */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Learning Style Preference</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={learningStyleData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}m`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {learningStyleData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Score Distribution */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Score Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={scoreDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="range" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Learning Metrics */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Learning Metrics</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Consistency Score</span>
                <span className="text-sm font-bold text-blue-600">{(analytics.consistencyScore * 100)?.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${analytics.consistencyScore * 100}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Current Difficulty</span>
                <span className="text-sm font-bold text-purple-600 capitalize">{analytics.currentDifficulty}</span>
              </div>
              <div className="flex gap-2">
                {['easy', 'medium', 'hard', 'expert'].map(level => (
                  <div
                    key={level}
                    className={`flex-1 h-2 rounded-full ${
                      analytics.currentDifficulty === level ? 'bg-purple-600' : 'bg-gray-200'
                    }`}
                  ></div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Learning Style</span>
                <span className="text-sm font-bold text-green-600 capitalize">{analytics.learningStyle}</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Sessions Per Week</span>
                <span className="text-sm font-bold text-orange-600">{analytics.sessionsPerWeek}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl shadow-md p-6 border border-blue-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">📊 Your Learning Insights</h3>
        <div className="space-y-3 text-sm text-gray-700">
          <p>✅ Your average score is <strong>{analytics.averageScore?.toFixed(1)}%</strong> - Keep up the great work!</p>
          <p>🔥 You have a <strong>{analytics.studyStreak} day</strong> study streak - Amazing consistency!</p>
          <p>📈 Your improvement rate is <strong>{analytics.improvementRate?.toFixed(1)}%</strong> - You're getting better!</p>
          <p>⏱️ You've spent <strong>{(analytics.totalTimeSpent / 60)?.toFixed(1)} hours</strong> learning - Dedication pays off!</p>
          <p>🎯 Your preferred learning style is <strong>{analytics.learningStyle}</strong> - We'll personalize content for you!</p>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsDashboard;
