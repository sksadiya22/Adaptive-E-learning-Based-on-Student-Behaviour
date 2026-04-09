import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { courseAPI, progressAPI } from '../services/api';
import { FiPlay, FiCheckCircle, FiClock, FiArrowLeft, FiBook, FiCheck, FiAward } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotification } from '../hooks/useNotification';

function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [viewedTopics, setViewedTopics] = useState({});
  const { addNotification } = useNotification();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const courseRes = await courseAPI.getCourse(id);
      setCourse(courseRes.data);

      try {
        const progressRes = await progressAPI.getProgress(id);
        setProgress(progressRes.data);
      } catch (err) {
        console.log('Progress not available');
      }
    } catch (error) {
      addNotification('Failed to load course', 'error');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [id, addNotification]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Listen for quiz completion events to refresh data
  useEffect(() => {
    const handleQuizCompleted = (event) => {
      if (event.detail.courseId === id) {
        fetchData();
      }
    };

    window.addEventListener('quizCompleted', handleQuizCompleted);
    return () => window.removeEventListener('quizCompleted', handleQuizCompleted);
  }, [id, fetchData]);

  const handleTopicClick = async (topicId) => {
    try {
      await progressAPI.trackTime({ courseId: id, topicId, timeSpent: 5 });
      fetchData();
    } catch (error) {
      console.error('Error tracking time:', error);
    }
  };

  const handleMarkViewed = async (topicId) => {
    try {
      const res = await progressAPI.markViewed({ courseId: id, topicId });
      setViewedTopics({ ...viewedTopics, [topicId]: true });
      addNotification('Topic marked as viewed and completed!', 'success');
      
      // Check if course is now completed
      if (res.data.courseCompleted) {
        addNotification('🎉 Congratulations! You completed this course!', 'success');
        window.dispatchEvent(new CustomEvent('courseCompleted', { 
          detail: { courseId: id, completionDate: new Date() } 
        }));
      }
      
      fetchData();
    } catch (error) {
      addNotification('Error marking topic as viewed', 'error');
      console.error('Error:', error);
    }
  };

  const handleTakeQuiz = (topicId, topicTitle) => {
    navigate(`/quiz/${topicId}`, { state: { courseId: id, topicTitle } });
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!course) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-xl text-gray-600">Course not found</p>
    </div>
  );

  const completedTopics = progress?.topicProgress?.filter(t => t.completed).length || 0;
  const totalTopics = course.topics?.length || 0;
  const progressPercent = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mb-8 transition"
        >
          <FiArrowLeft /> Back
        </button>

        {/* Course Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-3">{course.title}</h1>
              <p className="text-lg text-gray-600">{course.description}</p>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-4 rounded-lg">
              <FiBook className="text-4xl text-white" />
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-semibold text-gray-700">Course Progress</span>
              <span className="text-sm font-bold text-blue-600">{progressPercent.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <p className="text-gray-600 text-sm font-medium">Total Topics</p>
              <p className="text-2xl font-bold text-blue-600 mt-1">{totalTopics}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-100">
              <p className="text-gray-600 text-sm font-medium">Completed</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{completedTopics}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
              <p className="text-gray-600 text-sm font-medium">Avg Score</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">{progress?.averageScore?.toFixed(1) || 0}%</p>
            </div>
          </div>
        </div>

        {/* Topics List */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Course Topics</h2>
          
          {/* Video Player */}
          {selectedTopic && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">{selectedTopic.title}</h3>
                <button
                  onClick={() => setSelectedTopic(null)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
              <div className="relative w-full bg-black rounded-lg overflow-hidden" style={{ paddingBottom: '56.25%' }}>
                <iframe
                  className="absolute top-0 left-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${selectedTopic.videoId}`}
                  title={selectedTopic.videoTitle}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
              <p className="text-gray-600 mt-4">{selectedTopic.description}</p>
              {selectedTopic.notes && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-gray-700"><strong>Notes:</strong> {selectedTopic.notes}</p>
                </div>
              )}
              
              {/* Mark as Viewed Checkbox */}
              <div className="mt-6 flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                <input
                  type="checkbox"
                  id={`viewed-${selectedTopic._id}`}
                  checked={viewedTopics[selectedTopic._id] || false}
                  onChange={() => handleMarkViewed(selectedTopic._id)}
                  className="w-5 h-5 text-green-600 rounded cursor-pointer"
                />
                <label htmlFor={`viewed-${selectedTopic._id}`} className="flex-1 cursor-pointer">
                  <span className="font-semibold text-green-700">Mark as Viewed</span>
                  <p className="text-sm text-green-600">Checking this will mark the topic as completed and increase your progress</p>
                </label>
                {viewedTopics[selectedTopic._id] && (
                  <FiCheck className="text-green-600 text-xl" />
                )}
              </div>
            </div>
          )}

          <div className="space-y-4">
            {course.topics?.map((topic, idx) => {
              const topicProgress = progress?.topicProgress?.find(t => t.topicId?.toString() === topic._id?.toString());
              const isCompleted = topicProgress?.completed;

              return (
                <div
                  key={idx}
                  className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
                >
                  <div className="p-6 flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                          isCompleted ? 'bg-green-500' : 'bg-blue-500'
                        }`}>
                          {isCompleted ? <FiCheckCircle /> : idx + 1}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">{topic.title}</h3>
                          <p className="text-sm text-gray-600">{topic.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-gray-600 mt-4">
                        <span className="flex items-center gap-1">
                          <FiClock className="text-lg" />
                          {topic.estimatedTime || 30} min
                        </span>
                        {topicProgress?.timeSpent && (
                          <span className="flex items-center gap-1 text-blue-600 font-semibold">
                            <FiPlay className="text-lg" />
                            {topicProgress.timeSpent} min spent
                          </span>
                        )}
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          topic.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                          topic.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {topic.difficulty.charAt(0).toUpperCase() + topic.difficulty.slice(1)}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2 flex-col">
                      <button
                        onClick={() => {
                          setSelectedTopic(topic);
                          handleTopicClick(topic._id);
                        }}
                        className={`px-6 py-3 rounded-lg font-semibold transition flex items-center gap-2 whitespace-nowrap ${
                          isCompleted
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {isCompleted ? (
                          <>
                            <FiCheckCircle /> Review
                          </>
                        ) : (
                          <>
                            <FiPlay /> Start
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleTakeQuiz(topic._id, topic.title)}
                        className="px-6 py-3 rounded-lg font-semibold transition flex items-center gap-2 whitespace-nowrap bg-purple-600 text-white hover:bg-purple-700"
                      >
                        <FiAward /> Quiz
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CourseDetail;
