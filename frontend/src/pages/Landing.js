import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaRocket, FaShieldAlt, FaChartLine, FaUserFriends } from 'react-icons/fa';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-primary-600">SchemeSathi</span>
            </div>
            <div className="flex space-x-4">
              <Link to="/login" className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md font-medium">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6">
            Find Government Schemes
            <span className="block text-primary-600 mt-2">You're Eligible For</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            AI-powered assistant that helps you discover and understand government schemes across India.
            Get instant answers about eligibility, benefits, and application processes.
          </p>
          <div className="flex justify-center space-x-4">
            <Link to="/register" className="btn-primary text-lg px-8 py-4">
              Start Exploring
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-4">
              Sign In
            </Link>
          </div>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          <div className="card text-center">
            <FaRocket className="text-5xl text-primary-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Instant Answers</h3>
            <p className="text-gray-600">Get immediate responses powered by advanced RAG technology</p>
          </div>
          <div className="card text-center">
            <FaShieldAlt className="text-5xl text-accent-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Accurate Information</h3>
            <p className="text-gray-600">Data sourced from official government documents</p>
          </div>
          <div className="card text-center">
            <FaChartLine className="text-5xl text-primary-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Smart Filtering</h3>
            <p className="text-gray-600">Filter by state, category, and eligibility criteria</p>
          </div>
          <div className="card text-center">
            <FaUserFriends className="text-5xl text-accent-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">User Friendly</h3>
            <p className="text-gray-600">Simple interface designed for everyone</p>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-24 bg-white rounded-2xl shadow-xl p-12"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">35+</div>
              <div className="text-gray-600">Government Schemes</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-accent-600 mb-2">3 States</div>
              <div className="text-gray-600">Coverage Area</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">AI-Powered</div>
              <div className="text-gray-600">Intelligent Search</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-24 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            © 2026 SchemeSathi. Built with ❤️ for helping citizens access government schemes.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
