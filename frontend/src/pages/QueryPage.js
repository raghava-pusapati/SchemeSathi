import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaSearch, FaFilter, FaTimes } from 'react-icons/fa';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import { queryAPI } from '../services/api';

const QueryPage = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [useProfile, setUseProfile] = useState(true);
  const [filters, setFilters] = useState({
    state: '',
    category: '',
    topK: 5,
  });

  const states = ['', 'Central', 'Andhra Pradesh', 'Telangana'];
  const categories = ['', 'education', 'healthcare', 'farmers', 'social_welfare', 'scholarships', 'housing', 'skill_employment'];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!query.trim()) {
      toast.error('Please enter a question');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await queryAPI.ask({
        query: query.trim(),
        topK: filters.topK,
        state: filters.state || null,
        category: filters.category || null,
        useProfile: useProfile,
      });

      setResult(response.data);
      toast.success('Answer generated successfully!');
    } catch (error) {
      console.error('Query error:', error);
      toast.error(error.response?.data?.error || 'Failed to process query');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Ask a Question</h1>
          <p className="text-xl text-gray-600 mb-8">
            Ask me anything about government schemes and eligibility
          </p>

          {/* Query Form */}
          <div className="card mb-6">
            <form onSubmit={handleSubmit}>
              <div className="flex items-center space-x-2 mb-4">
                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    showFilters ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  <FaFilter />
                  <span>Filters</span>
                </button>
                {(filters.state || filters.category) && (
                  <div className="flex items-center space-x-2">
                    {filters.state && (
                      <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm flex items-center space-x-1">
                        <span>{filters.state}</span>
                        <button
                          type="button"
                          onClick={() => setFilters({ ...filters, state: '' })}
                          className="hover:text-primary-900"
                        >
                          <FaTimes size={12} />
                        </button>
                      </span>
                    )}
                    {filters.category && (
                      <span className="px-3 py-1 bg-accent-100 text-accent-700 rounded-full text-sm flex items-center space-x-1">
                        <span>{filters.category}</span>
                        <button
                          type="button"
                          onClick={() => setFilters({ ...filters, category: '' })}
                          className="hover:text-accent-900"
                        >
                          <FaTimes size={12} />
                        </button>
                      </span>
                    )}
                  </div>
                )}
              </div>

              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 p-4 bg-gray-50 rounded-lg"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                    <select
                      value={filters.state}
                      onChange={(e) => setFilters({ ...filters, state: e.target.value })}
                      className="input-field"
                    >
                      {states.map((state) => (
                        <option key={state} value={state}>
                          {state || 'All States'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      value={filters.category}
                      onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                      className="input-field"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category ? category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'All Categories'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Results ({filters.topK})
                    </label>
                    <input
                      type="range"
                      min="3"
                      max="10"
                      value={filters.topK}
                      onChange={(e) => setFilters({ ...filters, topK: parseInt(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                </motion.div>
              )}

              {/* Use Profile Toggle */}
              <div className="flex items-center space-x-3 mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <input
                  type="checkbox"
                  id="useProfile"
                  checked={useProfile}
                  onChange={(e) => setUseProfile(e.target.checked)}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
                <label htmlFor="useProfile" className="text-sm text-gray-700 cursor-pointer">
                  Use my profile for personalized results (age, state, category, income, etc.)
                </label>
              </div>

              <div className="flex space-x-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g., What are the scholarship schemes for SC/ST students?"
                  className="input-field flex-1"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex items-center space-x-2"
                >
                  <FaSearch />
                  <span>{loading ? 'Searching...' : 'Ask'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Loading State */}
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="card text-center py-12"
            >
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Searching through government schemes...</p>
            </motion.div>
          )}

          {/* Results */}
          {result && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              {/* Answer */}
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Answer</h2>
                <div className="prose max-w-none text-gray-700 whitespace-pre-line">
                  {result.answer}
                </div>
                <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                  <span>Retrieved {result.retrieved_chunks} relevant document chunks</span>
                  {result.usedProfile && (
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                      ✓ Personalized with your profile
                    </span>
                  )}
                </div>
              </div>

              {/* Sources */}
              {result.sources && result.sources.length > 0 && (
                <div className="card">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">
                    Sources ({result.sources.length})
                  </h2>
                  <div className="space-y-4">
                    {result.sources.map((source, index) => (
                      <div
                        key={index}
                        className="border-l-4 border-primary-500 bg-gray-50 p-4 rounded-r-lg"
                      >
                        <h3 className="font-semibold text-lg text-gray-900 mb-2">
                          {source.scheme_name}
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                          <div>
                            <span className="text-gray-600">State:</span>
                            <span className="ml-1 font-medium">{source.state}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Category:</span>
                            <span className="ml-1 font-medium">{source.category}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Year:</span>
                            <span className="ml-1 font-medium">{source.year}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Type:</span>
                            <span className="ml-1 font-medium">{source.doc_type}</span>
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">
                          Source: {source.source_domain}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Example Questions */}
          {!result && !loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="card"
            >
              <h2 className="text-xl font-bold text-gray-900 mb-4">Example Questions</h2>
              <div className="space-y-2">
                {[
                  'What are the PM-KISAN scheme benefits?',
                  'Which healthcare schemes are available in Andhra Pradesh?',
                  'What scholarships can SC/ST students apply for?',
                  'Tell me about Rythu Bandhu scheme eligibility',
                  'What are the pension schemes for senior citizens?',
                ].map((example, index) => (
                  <button
                    key={index}
                    onClick={() => setQuery(example)}
                    className="block w-full text-left px-4 py-3 bg-gray-50 hover:bg-primary-50 rounded-lg transition-colors text-gray-700 hover:text-primary-700"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default QueryPage;
