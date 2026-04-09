import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { quizAPI } from '../services/api';
import { FiArrowLeft, FiCheckCircle, FiX, FiAward } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotification } from '../hooks/useNotification';

function Quiz() {
  const { id: topicId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addNotification } = useNotification();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const courseId = location.state?.courseId;

  useEffect(() => {
    fetchQuiz();
  }, [topicId]);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const res = await quizAPI.getQuiz(topicId);
      setQuiz(res.data);
      setAnswers(new Array(res.data.questions.length).fill(null));
    } catch (error) {
      addNotification('Failed to load quiz', 'error');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (optionIndex) => {
    if (!submitted) {
      const newAnswers = [...answers];
      newAnswers[currentQuestion] = optionIndex;
      setAnswers(newAnswers);
    }
  };

  const handleNext = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    if (answers.includes(null)) {
      addNotification('Please answer all questions before submitting', 'warning');
      return;
    }

    try {
      setSubmitting(true);
      const submitData = {
        answers,
        questions: quiz.questions
      };
      
      // Add courseId if available
      if (courseId) {
        submitData.courseId = courseId;
      } else if (quiz.courseId) {
        submitData.courseId = quiz.courseId;
      }

      const res = await quizAPI.submitQuiz(topicId, submitData);
      setResult(res.data);
      setSubmitted(true);
      addNotification(res.data.message, res.data.passed ? 'success' : 'warning');
      
      // Check if course is now completed
      if (res.data.courseCompleted) {
        addNotification('🎉 Congratulations! You completed this course!', 'success');
        window.dispatchEvent(new CustomEvent('courseCompleted', { 
          detail: { courseId: courseId || quiz.courseId, completionDate: new Date() } 
        }));
      }
      
      // Trigger a refresh of the course detail page after a short delay
      setTimeout(() => {
        if (courseId) {
          window.dispatchEvent(new CustomEvent('quizCompleted', { detail: { courseId, topicId } }));
        }
      }, 1000);
    } catch (error) {
      addNotification('Error submitting quiz', 'error');
      console.error('Error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!quiz) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-xl text-gray-600">Quiz not found</p>
    </div>
  );

  const question = quiz.questions[currentQuestion];
  const selectedAnswer = answers[currentQuestion];

  if (submitted && result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
        <div className="max-w-2xl mx-auto px-4">
          {/* Result Header */}
          <div className={`bg-white rounded-xl shadow-lg p-8 mb-8 text-center ${
            result.passed ? 'border-t-4 border-green-500' : 'border-t-4 border-red-500'
          }`}>
            <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
              result.passed ? 'bg-green-100' : 'bg-red-100'
            }`}>
              {result.passed ? (
                <FiCheckCircle className={`text-4xl ${result.passed ? 'text-green-600' : 'text-red-600'}`} />
              ) : (
                <FiX className="text-4xl text-red-600" />
              )}
            </div>
            <h1 className={`text-4xl font-bold mb-2 ${result.passed ? 'text-green-600' : 'text-red-600'}`}>
              {result.passed ? 'Quiz Passed!' : 'Quiz Failed'}
            </h1>
            <p className="text-gray-600 mb-6">{result.message}</p>

            {/* Score Display */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm">Score</p>
                <p className="text-3xl font-bold text-blue-600">{result.score}%</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm">Correct</p>
                <p className="text-3xl font-bold text-green-600">{result.correctCount}/{result.totalQuestions}</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm">Passing Score</p>
                <p className="text-3xl font-bold text-purple-600">70%</p>
              </div>
            </div>

            {/* Detailed Results */}
            <div className="text-left mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Review Your Answers</h2>
              <div className="space-y-4">
                {result.detailedResults.map((item, idx) => (
                  <div key={idx} className={`p-4 rounded-lg border-l-4 ${
                    item.isCorrect ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'
                  }`}>
                    <p className="font-semibold text-gray-900 mb-2">Q{idx + 1}: {item.question}</p>
                    <p className={`text-sm mb-2 ${item.isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                      Your answer: {item.studentAnswer}
                    </p>
                    {!item.isCorrect && (
                      <p className="text-sm text-green-700 mb-2">
                        Correct answer: {item.correctAnswer}
                      </p>
                    )}
                    <p className="text-sm text-gray-600 italic">{item.explanation}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => navigate(-1)}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Back to Course
              </button>
              {!result.passed && (
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setCurrentQuestion(0);
                    setAnswers(new Array(quiz.questions.length).fill(null));
                    fetchQuiz();
                  }}
                  className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition"
                >
                  Retake Quiz
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-2xl mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mb-8 transition"
        >
          <FiArrowLeft /> Back
        </button>

        {/* Quiz Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{quiz.topicTitle}</h1>
              <p className="text-gray-600 mt-2">Quiz - {quiz.difficulty} Level</p>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-4 rounded-lg">
              <FiAward className="text-4xl text-white" />
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-semibold text-gray-700">Question {currentQuestion + 1} of {quiz.questions.length}</span>
              <span className="text-sm font-bold text-blue-600">{Math.round(((currentQuestion + 1) / quiz.questions.length) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Question */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{question.text}</h2>

            {/* Options */}
            <div className="space-y-3">
              {question.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswerSelect(idx)}
                  disabled={submitted}
                  className={`w-full p-4 rounded-lg border-2 transition text-left font-medium ${
                    selectedAnswer === idx
                      ? 'border-blue-500 bg-blue-50 text-blue-900'
                      : 'border-gray-200 bg-white text-gray-900 hover:border-blue-300'
                  } ${submitted ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedAnswer === idx
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedAnswer === idx && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                    <span>{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {currentQuestion < quiz.questions.length - 1 ? (
              <button
                onClick={handleNext}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting || answers.includes(null)}
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting...' : 'Submit Quiz'}
              </button>
            )}
          </div>

          {/* Question Indicator */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-3">Questions answered: {answers.filter(a => a !== null).length}/{quiz.questions.length}</p>
            <div className="flex flex-wrap gap-2">
              {quiz.questions.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentQuestion(idx)}
                  className={`w-10 h-10 rounded-lg font-semibold transition ${
                    idx === currentQuestion
                      ? 'bg-blue-600 text-white'
                      : answers[idx] !== null
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Quiz;
