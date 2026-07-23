import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaSearch, FaHistory, FaDatabase, FaArrowRight } from 'react-icons/fa';
import Navbar from '../components/Navbar';
import { queryAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await queryAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const quickActions = [
    {
      title: 'Ask a Question',
      description: 'Query about government schemes',
      icon: FaSearch,
      link: '/query',
      color: 'primary',
    },
    {
      title: 'View History',
      description: 'See your past queries',
      icon: FaHistory,
      link: '/history',
      color: 'accent',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-xl text-gray-600">
            How can I help you find government schemes today?
          </p>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link
                  to={action.link}
                  className={`card hover:scale-105 transition-transform ${
                    action.color === 'primary' ? 'border-l-4 border-primary-500' : 'border-l-4 border-accent-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`p-4 rounded-lg ${
                        action.color === 'primary' ? 'bg-primary-100' : 'bg-accent-100'
                      }`}>
                        <Icon className={`text-3xl ${
                          action.color === 'primary' ? 'text-primary-600' : 'text-accent-600'
                        }`} />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">{action.title}</h3>
                        <p className="text-gray-600">{action.description}</p>
                      </div>
                    </div>
                    <FaArrowRight className="text-gray-400" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Stats Section */}
        {stats && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="card bg-gradient-to-r from-primary-500 to-accent-500 text-white"
          >
            <div className="flex items-center space-x-4 mb-4">
              <FaDatabase className="text-4xl" />
              <div>
                <h3 className="text-2xl font-bold">Database Statistics</h3>
                <p className="text-primary-100">Information about indexed documents</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div className="bg-white/10 rounded-lg p-4 backdrop-blur">
                <div className="text-3xl font-bold mb-1">{stats.total_chunks || 'N/A'}</div>
                <div className="text-primary-100">Document Chunks Indexed</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4 backdrop-blur">
                <div className="text-3xl font-bold mb-1">35+</div>
                <div className="text-primary-100">Government Schemes</div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Popular Categories */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-12"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Popular Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['Education', 'Healthcare', 'Farmers', 'Social Welfare'].map((category, index) => (
              <Link
                key={index}
                to={`/query?category=${category.toLowerCase().replace(' ', '_')}`}
                className="card text-center hover:shadow-xl transition-shadow"
              >
                <h3 className="font-semibold text-gray-900">{category}</h3>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
