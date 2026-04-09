import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI, courseAPI } from '../services/api';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FiUsers, FiBook, FiTrendingUp, FiAward } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotification } from '../hooks/useNotification';

function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotification();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const studentsRes = await adminAPI.getStudents();
      setStudents(studentsRes.data);
      
      const coursesRes = await courseAPI.getCourses();
      setCourses(coursesRes.data);
    } catch (error) {
      addNotification('Failed to load admin data', 'error');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStudentSelect = async (studentId) => {
    try {
      const analyticsRes = await adminAPI.getStudentAnalytics(studentId);
      setAnalytics(analyticsRes.data);
      setSelectedStudent(studentId);
    } catch (error) {
      addNotification('Failed to load student analytics', 'error');
      console.error('Error fetching analytics:', error);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const performanceData = [
    { name: '0-50%', value: 5 },
    { name: '50-70%', value: 12 },
    { name: '70-85%', value: 18 },
    { name: '85-100%', value: 15 }
  ];

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-lg text-gray-600">Manage courses and monitor student progress</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Students</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">{students.length}</p>
              </div>
              <div className="bg-blue-100 p-4 rounded-lg">
                <FiUsers className="text-2xl text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Courses</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{courses.length}</p>
              </div>
              <div className="bg-green-100 p-4 rounded-lg">
                <FiBook className="text-2xl text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Avg Student Score</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">
                  {analytics?.averageScore?.toFixed(1) || 0}%
                </p>
              </div>
              <div className="bg-purple-100 p-4 rounded-lg">
                <FiTrendingUp className="text-2xl text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Active Courses</p>
                <p className="text-3xl font-bold text-orange-600 mt-2">{courses.length}</p>
              </div>
              <div className="bg-orange-100 p-4 rounded-lg">
                <FiAward className="text-2xl text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Student Performance Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={performanceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {performanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Course Enrollment</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={courses.slice(0, 5).map(c => ({ name: c.title.substring(0, 10), students: Math.floor(Math.random() * 50) }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="students" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Students and Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Students List */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Students</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {students.map(student => (
                <button
                  key={student._id}
                  onClick={() => handleStudentSelect(student._id)}
                  className={`w-full text-left p-4 rounded-lg transition ${
                    selectedStudent === student._id
                      ? 'bg-blue-100 border-l-4 border-blue-500'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <p className="font-semibold text-gray-800">{student.name}</p>
                  <p className="text-sm text-gray-600">{student.email}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Analytics */}
          {analytics && (
            <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Student Analytics</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-gray-600 text-sm font-medium">Name</p>
                  <p className="text-lg font-bold text-gray-800 mt-2">{analytics.student.name}</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                  <p className="text-gray-600 text-sm font-medium">Average Score</p>
                  <p className="text-lg font-bold text-gray-800 mt-2">{analytics.averageScore.toFixed(1)}%</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                  <p className="text-gray-600 text-sm font-medium">Courses Enrolled</p>
                  <p className="text-lg font-bold text-gray-800 mt-2">{analytics.courses}</p>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                  <p className="text-gray-600 text-sm font-medium">Total Time Spent</p>
                  <p className="text-lg font-bold text-gray-800 mt-2">{(analytics.totalTimeSpent / 60).toFixed(1)}h</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
