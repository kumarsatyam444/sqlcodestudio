import express from 'express';
import { getDB } from '../db/mongodb.js';

const router = express.Router();

/**
 * GET /api/assignments
 * Fetch all assignments
 */
router.get('/', async (req, res, next) => {
  try {
    const db = getDB();
    const assignments = await db
      .collection('assignments')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    res.json({
      success: true,
      data: assignments,
      count: assignments.length
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/assignments/:id
 * Get specific assignment details
 */
router.get('/:id', async (req, res, next) => {
  try {
    const db = getDB();
    const { ObjectId } = await import('mongodb');
    
    const assignment = await db
      .collection('assignments')
      .findOne({ _id: new ObjectId(req.params.id) });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }

    res.json({
      success: true,
      data: assignment
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/assignments
 * Create new assignment (admin only)
 */
router.post('/', async (req, res, next) => {
  try {
    const { title, description, difficulty, tables, sampleData, testQuery } = req.body;

    if (!title || !description || !difficulty) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: title, description, difficulty'
      });
    }

    const db = getDB();
    const assignment = {
      title,
      description,
      difficulty, // Easy, Medium, Hard
      tables,
      sampleData,
      testQuery,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('assignments').insertOne(assignment);

    res.status(201).json({
      success: true,
      data: { _id: result.insertedId, ...assignment }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
