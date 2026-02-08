const express = require('express');
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(auth);

// GET /api/tasks - List tasks with filtering, search, pagination, sorting
router.get('/', async (req, res) => {
    try {
        const { done, q, page = 1, limit = 5, sort = 'createdAt', order = 'desc' } = req.query;

        // Build query
        const query = { userId: req.userId };

        // Filter by done status
        if (done === 'true') {
            query.done = true;
        } else if (done === 'false') {
            query.done = false;
        }

        // Search by keyword (case-insensitive)
        if (q && q.trim()) {
            query.text = { $regex: q.trim(), $options: 'i' };
        }

        // Pagination
        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
        const skip = (pageNum - 1) * limitNum;

        // Sorting - validate sort field and order
        const validSortFields = ['createdAt', 'updatedAt', 'text', 'done'];
        const sortField = validSortFields.includes(sort) ? sort : 'createdAt';
        const sortOrder = order === 'asc' ? 1 : -1;

        // Execute queries
        const [items, total, totalCompleted] = await Promise.all([
            Task.find(query)
                .sort({ [sortField]: sortOrder })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            Task.countDocuments(query),
            Task.countDocuments({ userId: req.userId, done: true })
        ]);

        // Get total tasks count (without filters)
        const totalTasks = await Task.countDocuments({ userId: req.userId });

        res.json({
            items: items.map(t => ({
                id: t._id,
                text: t.text,
                done: t.done,
                createdAt: t.createdAt,
                updatedAt: t.updatedAt
            })),
            total,
            page: pageNum,
            limit: limitNum,
            pages: Math.ceil(total / limitNum),
            counters: {
                total: totalTasks,
                completed: totalCompleted,
                active: totalTasks - totalCompleted
            }
        });
    } catch (err) {
        console.error('Get tasks error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/tasks - Create task
router.post('/', [
    body('text').trim().notEmpty().withMessage('Task text is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ error: errors.array()[0].msg });
        }

        const task = new Task({
            userId: req.userId,
            text: req.body.text.trim()
        });

        await task.save();

        res.status(201).json({
            id: task._id,
            text: task.text,
            done: task.done,
            createdAt: task.createdAt,
            updatedAt: task.updatedAt
        });
    } catch (err) {
        console.error('Create task error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/tasks/:id - Get single task by ID
router.get('/:id', async (req, res) => {
    try {
        const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json({
            id: task._id,
            text: task.text,
            done: task.done,
            createdAt: task.createdAt,
            updatedAt: task.updatedAt
        });
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(404).json({ error: 'Task not found' });
        }
        console.error('Get task error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/tasks/:id - Update task
router.put('/:id', async (req, res) => {
    try {
        const { text, done } = req.body;

        // Find task
        const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        // Update fields
        if (text !== undefined) {
            if (!text.trim()) {
                return res.status(400).json({ error: 'Task text cannot be empty' });
            }
            task.text = text.trim();
        }
        if (done !== undefined) {
            task.done = Boolean(done);
        }

        await task.save();

        res.json({
            id: task._id,
            text: task.text,
            done: task.done,
            createdAt: task.createdAt,
            updatedAt: task.updatedAt
        });
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(404).json({ error: 'Task not found' });
        }
        console.error('Update task error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/tasks/:id - Delete task
router.delete('/:id', async (req, res) => {
    try {
        const result = await Task.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId
        });

        if (!result) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json({ message: 'Task deleted successfully' });
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(404).json({ error: 'Task not found' });
        }
        console.error('Delete task error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
