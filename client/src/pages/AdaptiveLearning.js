import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { FiBarChart2, FiTrendingUp, FiMessageCircle } from 'react-icons/fi';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import RecommendationsPanel from '../components/RecommendationsPanel';
import ChatbotTutor from '../components/ChatbotTutor';
import LoadingSpinner from '../components/LoadingSpinner';

function AdaptiveLearning() {
  const { courseId } = useParams();
  const [activeTab, setActiveTab] = useState('analytics');

  if (!courseId) {
    return <LoadingSpinner fullScreen />;
  }

  const tabs = [
    { id: 'analytics', label: 'Analytics', icon: FiBarChart2 },
    { id: 'recommendations', label: 'AI Recommendations', icon: FiTrendingUp },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Adaptive Learning Dashboard</h1>
          <p className="text-lg text-gray-600">AI-powered insights and personalized recommendations</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 font-semibold transition border-b-2 ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="text-lg" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          {activeTab === 'analytics' && <AnalyticsDashboard courseId={courseId} />}
          {activeTab === 'recommendations' && <RecommendationsPanel courseId={courseId} />}
        </div>
      </div>

      {/* Chatbot Tutor */}
      <ChatbotTutor />
    </div>
  );
}

export default AdaptiveLearning;
