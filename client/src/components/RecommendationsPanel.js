import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiBook, FiClock, FiStar, FiArrowRight, FiRefreshCw } from 'react-icons/fi';
import axios from 'axios';
import { useNotification } from '../hooks/useNotification';

function RecommendationsPanel({ courseId }) {
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotification();

  useEffect(() => {
    fetchRecommendations();
  }, [courseId]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/adaptive/recommendations/${courseId}`);
      setRecommendations(response.data);
      addNotification('Recommendations updated!', 'success');
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      addNotification('Failed to load recommendations', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading recommendations...</div>;
  }

  if (!recommendations) {
    return <div className="text-center py-8">No recommendations available</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">AI-Powered Recommendations</h2>
          <p className="text-gray-600 mt-1">Personalized learning path based on your performance</p>
        </div>
        <button
          onClick={fetchRecommendations}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          <FiRefreshCw /> Refresh
        </button>
      </div>

      {/* Streak Message */}
      {recommendations.streakMessage && (
        <div className="bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-xl p-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🔥</span>
            <div>
              <p className="font-bold text-gray-900">{recommendations.streakMessage}</p>
              <p className="text-sm text-gray-600 mt-1">{recommendations.motivationalInsight}</p>
            </div>
          </div>
        </div>
      )}

      {/* Recommended Topics */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FiTrendingUp className="text-blue-600" />
          Recommended Topics
        </h3>
        <div className="space-y-3">
          {recommendations.recommendations?.nextTopics?.map((topic, idx) => (
            <div
              key={idx}
              className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-bold text-gray-900">{topic.title}</h4>
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      topic.priority === 'high' ? 'bg-red-200 text-red-800' :
                      topic.priority === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                      'bg-green-200 text-green-800'
                    }`}>
                      {topic.priority.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{topic.reason}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-600">
                    <span className="flex items-center gap-1">
                      <FiClock /> {topic.estimatedTime} min
                    </span>
                    <span className="flex items-center gap-1">
                      <FiBook /> {topic.difficulty}
                    </span>
                  </div>
                </div>
                <button className="ml-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition flex items-center gap-2 whitespace-nowrap">
                  Start <FiArrowRight />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Suggested Resources */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FiBook className="text-green-600" />
          Suggested Resources
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations.recommendations?.resources?.map((resource, idx) => (
            <div
              key={idx}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-green-300 transition"
            >
              <div className="flex items-start justify-between mb-2">
                <span className={`px-2 py-1 rounded text-xs font-bold ${
                  resource.type === 'video' ? 'bg-red-100 text-red-800' :
                  resource.type === 'text' ? 'bg-blue-100 text-blue-800' :
                  resource.type === 'interactive' ? 'bg-purple-100 text-purple-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {resource.type.toUpperCase()}
                </span>
                <span className="text-xs text-gray-600">{resource.duration} min</span>
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">{resource.title}</h4>
              <p className="text-xs text-gray-600 mb-3">Difficulty: {resource.difficulty}</p>
              <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded transition text-sm font-medium">
                Access Resource
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Practice Areas */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FiStar className="text-yellow-600" />
          Focus Areas for Practice
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {recommendations.recommendations?.practiceAreas?.map((area, idx) => (
            <div
              key={idx}
              className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-center hover:bg-yellow-100 transition cursor-pointer"
            >
              <p className="text-sm font-semibold text-gray-900">{area}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Learning Patterns */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Your Learning Patterns</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
            <p className="text-sm text-gray-600 mb-1">Learning Style</p>
            <p className="text-lg font-bold text-blue-600 capitalize">{recommendations.learningPatterns?.learningStyle}</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg border border-green-100">
            <p className="text-sm text-gray-600 mb-1">Study Frequency</p>
            <p className="text-lg font-bold text-green-600 capitalize">{recommendations.learningPatterns?.studyHabits?.frequency}</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
            <p className="text-sm text-gray-600 mb-1">Session Length</p>
            <p className="text-lg font-bold text-purple-600 capitalize">{recommendations.learningPatterns?.studyHabits?.sessionLength}</p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
            <p className="text-sm text-gray-600 mb-1">Consistency</p>
            <p className="text-lg font-bold text-orange-600 capitalize">{recommendations.learningPatterns?.studyHabits?.consistency}</p>
          </div>
        </div>
      </div>

      {/* Suggested Difficulty */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl shadow-md p-6 border border-purple-100">
        <h3 className="text-lg font-bold text-gray-800 mb-3">Adaptive Difficulty Suggestion</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 mb-2">Based on your performance, we recommend:</p>
            <p className="text-2xl font-bold text-purple-600 capitalize">{recommendations.suggestedDifficulty}</p>
          </div>
          <div className="text-4xl">
            {recommendations.suggestedDifficulty === 'easy' && '🟢'}
            {recommendations.suggestedDifficulty === 'medium' && '🟡'}
            {recommendations.suggestedDifficulty === 'hard' && '🔴'}
            {recommendations.suggestedDifficulty === 'expert' && '⭐'}
          </div>
        </div>
      </div>

      {/* Confidence Score */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <p className="text-sm text-gray-600 mb-2">Recommendation Confidence</p>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full"
                style={{ width: `${(recommendations.confidence || 0.5) * 100}%` }}
              ></div>
            </div>
          </div>
          <span className="text-lg font-bold text-gray-800">{((recommendations.confidence || 0.5) * 100).toFixed(0)}%</span>
        </div>
        <p className="text-xs text-gray-600 mt-2">Higher confidence means more personalized recommendations</p>
      </div>
    </div>
  );
}

export default RecommendationsPanel;
