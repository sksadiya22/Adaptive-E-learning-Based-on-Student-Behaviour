import React, { useState, useEffect } from 'react';
import { FiSearch, FiPlay, FiDownload, FiEye, FiClock, FiUser } from 'react-icons/fi';
import axios from 'axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotification } from '../hooks/useNotification';

function ExternalCoursesPage() {
  const [videos, setVideos] = useState([]);
  const [filteredVideos, setFilteredVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [activeTab, setActiveTab] = useState('popular');
  const [creatingCourse, setCreatingCourse] = useState(null);
  const { addNotification } = useNotification();

  useEffect(() => {
    fetchContent();
  }, [activeTab]);

  const fetchContent = async () => {
    try {
      setLoading(true);
      let response;

      if (activeTab === 'popular') {
        response = await axios.get('/api/external-courses/popular');
      } else if (activeTab === 'imported') {
        response = await axios.get('/api/external-courses/imported');
      }

      setVideos(response.data.videos || response.data.courses || []);
      setFilteredVideos(response.data.videos || response.data.courses || []);
      addNotification('Content loaded successfully!', 'success');
    } catch (error) {
      addNotification('Failed to load content', 'error');
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setFilteredVideos(videos);
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get('/api/external-courses/youtube/search', {
        params: { q: searchTerm }
      });
      setFilteredVideos(response.data.videos || []);
      addNotification(`Found ${response.data.count} videos`, 'success');
    } catch (error) {
      addNotification('Search failed', 'error');
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (video) => {
    try {
      setCreatingCourse(video.id);
      const response = await axios.post('/api/external-courses/create-from-video', {
        videoId: video.id,
        title: video.title,
        description: video.description,
        topic: searchTerm || 'General'
      });
      addNotification('Course created successfully!', 'success');
    } catch (error) {
      addNotification(error.response?.data?.message || 'Failed to create course', 'error');
      console.error('Error creating course:', error);
    } finally {
      setCreatingCourse(null);
    }
  };

  if (loading && videos.length === 0) return <LoadingSpinner fullScreen />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Educational Videos</h1>
          <p className="text-lg text-gray-600">Discover and learn from YouTube educational content</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('popular')}
            className={`px-6 py-4 font-semibold transition border-b-2 ${
              activeTab === 'popular'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Popular Videos
          </button>
          <button
            onClick={() => setActiveTab('imported')}
            className={`px-6 py-4 font-semibold transition border-b-2 ${
              activeTab === 'imported'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            My Courses
          </button>
        </div>

        {/* Search */}
        {activeTab === 'popular' && (
          <form onSubmit={handleSearch} className="mb-8">
            <div className="relative">
              <FiSearch className="absolute left-4 top-3 text-gray-400 text-xl" />
              <input
                type="text"
                placeholder="Search educational videos (e.g., JavaScript, Python, React)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1 rounded transition"
              >
                Search
              </button>
            </div>
          </form>
        )}

        {/* Video Grid */}
        {filteredVideos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {filteredVideos.map((video, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
                onClick={() => setSelectedVideo(video)}
              >
                {/* Thumbnail */}
                <div className="relative h-40 bg-gray-200 overflow-hidden group">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
                    <FiPlay className="text-white text-4xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2">{video.title}</h3>
                  
                  <div className="flex items-center gap-2 mb-3">
                    <FiUser className="text-gray-600 text-sm" />
                    <p className="text-sm text-gray-600">{video.channel}</p>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2 flex-1">{video.description}</p>

                  {/* Metadata */}
                  <div className="flex items-center gap-4 text-xs text-gray-600 mb-4 pb-4 border-b border-gray-100">
                    <span className="flex items-center gap-1">
                      <FiClock /> {video.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiEye /> {video.views}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <a
                      href={video.watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-2 rounded transition text-sm font-medium"
                    >
                      <FiPlay /> Watch
                    </a>
                    {activeTab === 'popular' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCreateCourse(video);
                        }}
                        disabled={creatingCourse === video.id}
                        className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2 rounded transition text-sm font-medium"
                      >
                        <FiDownload /> {creatingCourse === video.id ? 'Creating...' : 'Create'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600">
              {activeTab === 'popular' ? 'No videos found. Try a different search.' : 'No courses created yet.'}
            </p>
          </div>
        )}

        {/* Video Player Modal */}
        {selectedVideo && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-96 overflow-hidden">
              <div className="relative bg-black">
                <iframe
                  width="100%"
                  height="400"
                  src={selectedVideo.embedUrl}
                  title={selectedVideo.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedVideo.title}</h2>
                <p className="text-gray-600 mb-4">{selectedVideo.description}</p>
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                  <span className="flex items-center gap-1">
                    <FiUser /> {selectedVideo.channel}
                  </span>
                  <span className="flex items-center gap-1">
                    <FiClock /> {selectedVideo.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <FiEye /> {selectedVideo.views}
                  </span>
                </div>
                <div className="flex gap-4">
                  <a
                    href={selectedVideo.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded transition text-center font-medium"
                  >
                    Watch on YouTube
                  </a>
                  <button
                    onClick={() => setSelectedVideo(null)}
                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded transition font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Source Attribution */}
        <div className="mt-12 bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-gray-700">
            Videos are sourced from <strong>YouTube</strong> - the world's largest video platform
          </p>
          <p className="text-sm text-gray-600 mt-2">
            All videos are from verified educational channels and creators
          </p>
        </div>
      </div>
    </div>
  );
}

export default ExternalCoursesPage;
