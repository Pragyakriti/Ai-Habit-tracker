const express = require('express');
const router = express.Router();
const db = require('../database');

// Get all habits
router.get('/', async (req, res) => {
    try {
        const habits = await db.queryAll('SELECT * FROM habits ORDER BY created_at DESC');
        
        // Enhance habits with today's log status
        const today = new Date().toISOString().split('T')[0];
        const enhancedHabits = await Promise.all(habits.map(async (habit) => {
            const logsRow = await db.queryGet(
                'SELECT completed FROM habit_logs WHERE habit_id = ? AND date = ?',
                [habit.id, today]
            );
            return {
                ...habit,
                completedToday: logsRow ? !!logsRow.completed : false,
            };
        }));
        
        res.json(enhancedHabits);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create a new habit
router.post('/', async (req, res) => {
    const { name, goal, category } = req.body;
    try {
        const result = await db.queryRun(
            'INSERT INTO habits (name, goal, category) VALUES (?, ?, ?)',
            [name, goal || 'General', category || 'Other']
        );
        const newHabit = await db.queryGet('SELECT * FROM habits WHERE id = ?', [result.id]);
        res.status(201).json({ ...newHabit, completedToday: false });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Toggle habit completion for a specific date
router.post('/:id/toggle', async (req, res) => {
    const { date, completed } = req.body;
    const habitId = req.params.id;
    try {
        // Check if log exists
        const existingLog = await db.queryGet(
            'SELECT * FROM habit_logs WHERE habit_id = ? AND date = ?',
            [habitId, date]
        );

        if (existingLog) {
            await db.queryRun(
                'UPDATE habit_logs SET completed = ? WHERE habit_id = ? AND date = ?',
                [completed ? 1 : 0, habitId, date]
            );
        } else {
            await db.queryRun(
                'INSERT INTO habit_logs (habit_id, date, completed) VALUES (?, ?, ?)',
                [habitId, date, completed ? 1 : 0]
            );
        }

        res.json({ success: true, completed });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get history for a specific habit
router.get('/:id/history', async (req, res) => {
    const habitId = req.params.id;
    try {
        const logs = await db.queryAll(
            'SELECT date, completed FROM habit_logs WHERE habit_id = ? ORDER BY date DESC',
            [habitId]
        );
        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
