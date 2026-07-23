import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaHistory, FaClock, FaQuestionCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import { queryAPI } from '../services/api';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuery, setSelectedQuery] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await queryAPI.getHistory();
      setHistory(response.data);
    } catch (error) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center space-x-3 mb-8">
            <FaHistory className="text-4xl text-primary-600" />
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Query History</h1>
              <p className="text-gray-600">View your past queries and answers</p>
            </div>
          </div>

          {loading ? (
            <div className="card text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading history...</p>
            </div>
          ) : history.length === 0 ? (
            <div className="card text-center py-12">
              <FaQuestionCircle className="text-6xl text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No queries yet</h3>
              <p className="text-gray-600 mb-4">Start asking questions to build your history</p>
              <a href="/query" className="btn-primary">
                Ask a Question
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* History List */}
              <div className="space-y-4">
                {history.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`card cursor-pointer hover:shadow-xl transition-shadow ${
                      selectedQuery?.id === item.id ? 'ring-2 ring-primary-500' : ''
                    }`}
                    onClick={() => setSelectedQuery(item)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 flex-1">{item.query}</h3>
                      <span className="text-xs text-gray-500 ml-2 whitespace-nowrap">
                        {formatDate(item.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{item.answer}</p>
                    {item.sources && item.sources.length > 0 && (
                      <div className="mt-3 flex items-center space-x-2 text-xs text-gray-500">
                        <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded">
                          {item.sources.length} source{item.sources.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Details Panel */}
              <div className="lg:sticky lg:top-6">
                {selectedQuery ? (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="card"
                  >
                    <div className="flex items-center space-x-2 text-sm text-gray-500 mb-4">
                      <FaClock />
                      <span>{formatDate(selectedQuery.timestamp)}</span>
                    </div>

                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Question</h2>
                    <p className="text-gray-700 mb-6">{selectedQuery.query}</p>

                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Answer</h2>
                    <div className="prose max-w-none text-gray-700 mb-6 whitespace-pre-line">
                      {selectedQuery.answer}
                    </div>

                    {selectedQuery.sources && selectedQuery.sources.length > 0 && (
                      <>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">
                          Sources ({selectedQuery.sources.length})
                        </h2>
                        <div className="space-y-3">
                          {selectedQuery.sources.map((source, index) => (
                            <div
                              key={index}
                              className="border-l-4 border-primary-500 bg-gray-50 p-3 rounded-r-lg"
                            >
                              <h3 className="font-semibold text-gray-900">{source.scheme_name}</h3>
                              <div className="text-sm text-gray-600 mt-1 space-y-1">
                                <div>State: {source.state}</div>
                                <div>Category: {source.category}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </motion.div>
                ) : (
                  <div className="card text-center py-12 bg-gray-100">
                    <p className="text-gray-600">Select a query to view details</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default History;
