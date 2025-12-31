import express from 'express';
import { executeQuery } from '../db/postgres.js';
import { getDB } from '../db/mongodb.js';
import { validateQuery, sanitizeQuery } from '../utils/queryValidator.js';

const router = express.Router();

const QUERY_TIMEOUT = 10000; // 10 seconds

/**
 * POST /api/queries/execute
 * Execute a SELECT query against PostgreSQL
 */
router.post('/execute', async (req, res, next) => {
  try {
    const { query, assignmentId } = req.body;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Query is required'
      });
    }

    // Validate query
    validateQuery(query);
    const sanitized = sanitizeQuery(query);

    // Execute query with timeout
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Query execution timeout')), QUERY_TIMEOUT)
    );

    const queryPromise = executeQuery(sanitized);
    const result = await Promise.race([queryPromise, timeoutPromise]);

    // Log attempt to MongoDB
    if (assignmentId) {
      const db = getDB();
      const { ObjectId } = await import('mongodb');
      
      await db.collection('attempts').insertOne({
        assignmentId: new ObjectId(assignmentId),
        query: sanitized,
        success: true,
        rowCount: result.rows.length,
        executedAt: new Date()
      });
    }

    res.json({
      success: true,
      data: {
        rows: result.rows,
        rowCount: result.rowCount,
        columns: result.fields.map(f => ({
          name: f.name,
          type: f.dataTypeID
        }))
      }
    });
  } catch (err) {
    // Log failed attempt
    const assignmentId = req.body.assignmentId;
    if (assignmentId) {
      try {
        const db = getDB();
        const { ObjectId } = await import('mongodb');
        
        await db.collection('attempts').insertOne({
          assignmentId: new ObjectId(assignmentId),
          query: req.body.query,
          success: false,
          error: err.message || err.error,
          executedAt: new Date()
        });
      } catch (logErr) {
        console.error('Failed to log attempt:', logErr);
      }
    }

    next(err);
  }
});

/**
 * GET /api/queries/attempts/:assignmentId
 * Get attempt history for an assignment
 */
router.get('/attempts/:assignmentId', async (req, res, next) => {
  try {
    const db = getDB();
    const { ObjectId } = await import('mongodb');

    const attempts = await db
      .collection('attempts')
      .find({ assignmentId: new ObjectId(req.params.assignmentId) })
      .sort({ executedAt: -1 })
      .limit(50)
      .toArray();

    res.json({
      success: true,
      data: attempts
    });
  } catch (err) {
    next(err);
  }
});

export default router;
