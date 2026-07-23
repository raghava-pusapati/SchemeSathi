/**
 * Query routes - Forward queries to Python RAG service
 */
import express from 'express';
import axios from 'axios';
import { body, validationResult } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import { queryHistory } from '../data/queries.js';

const router = express.Router();

const PYTHON_RAG_SERVICE_URL = process.env.PYTHON_RAG_SERVICE_URL || 'http://localhost:8000';

/**
 * POST /api/query/ask
 * Submit a query to the RAG system
 */
router.post(
  '/ask',
  authenticate,
  [
    body('query').trim().notEmpty().withMessage('Query is required'),
    body('topK').optional().isInt({ min: 1, max: 20 }),
    body('state').optional().trim(),
    body('category').optional().trim()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { query, topK = 5, state, category } = req.body;
    const userId = req.user.userId;

    try {
      // Forward query to Python RAG service
      const response = await axios.post(`${PYTHON_RAG_SERVICE_URL}/query`, {
        query,
        top_k: topK,
        state: state || null,
        category: category || null
      }, {
        timeout: 30000 // 30 second timeout
      });

      // Store query in history
      queryHistory.push({
        id: queryHistory.length + 1,
        userId,
        query,
        answer: response.data.answer,
        sources: response.data.sources,
        timestamp: new Date()
      });

      res.json(response.data);
    } catch (error) {
      console.error('Query error:', error.message);
      
      if (error.code === 'ECONNREFUSED') {
        return res.status(503).json({
          error: 'RAG service unavailable. Please ensure Python service is running.'
        });
      }

      res.status(500).json({
        error: 'Failed to process query',
        details: error.response?.data || error.message
      });
    }
  }
);

/**
 * GET /api/query/history
 * Get user's query history
 */
router.get('/history', authenticate, (req, res) => {
  const userId = req.user.userId;
  const userQueries = queryHistory
    .filter(q => q.userId === userId)
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 50); // Last 50 queries

  res.json(userQueries);
});

/**
 * GET /api/query/stats
 * Get statistics from RAG service
 */
router.get('/stats', authenticate, async (req, res) => {
  try {
    const response = await axios.get(`${PYTHON_RAG_SERVICE_URL}/stats`);
    res.json(response.data);
  } catch (error) {
    console.error('Stats error:', error.message);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

export default router;
