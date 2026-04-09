import React from 'react';
import { Link } from 'react-router-dom';
import { FiBook, FiClock, FiTrendingUp, FiArrowRight } from 'react-icons/fi';

function CourseCard({ course, progress, enrolled = false }) {
  const completedTopics = progress?.topicProgress?.filter(t => t.completed).length || 0;
  const totalTopics = course.topics?.length || 0;
  const progressPercent = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;

  return (
    <Link to={`/course/${course._id}`}>
      <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden h-full flex flex-col">
        {/* Header with gradient */}
        <div className="h-32 bg-gradient-to-br from-blue-500 to-purple-600 relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-2 right-2 text-white text-4xl opacity-30">
              <FiBook />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 flex flex-col">
          <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2">{course.title}</h3>
          <p className="text-sm text-gray-600 mb-4 line-clamp-2 flex-1">{course.description}</p>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="flex items-center gap-1 text-blue-600 text-sm font-semibold">
                <FiBook className="text-lg" />
                <span>{totalTopics} Topics</span>
              </div>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <div className="flex items-center gap-1 text-purple-600 text-sm font-semibold">
                <FiClock className="text-lg" />
                <span>{totalTopics * 30}h</span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          {enrolled && (
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-gray-700">Progress</span>
                <span className="text-xs font-bold text-blue-600">{progressPercent.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center gap-1 text-green-600 text-sm font-semibold">
              <FiTrendingUp />
              <span>Beginner</span>
            </div>
            <FiArrowRight className="text-blue-600 text-lg" />
          </div>
        </div>
      </div>
    </Link>
  );
}

export default CourseCard;
