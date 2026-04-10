const express = require('express');
const router = express.Router();
const db = require('../database');

// Mock AI Logic to predict probability of success for today based on recent 7-day history
router.get('/insights', async (req, res) => {
    try {
        const habits = await db.queryAll('SELECT * FROM habits');
        const insights = [];
        
        const today = new Date();

        for (const habit of habits) {
            // Get last 7 days of logs (approximate by looking at recently completed)
            const logs = await db.queryAll(
                'SELECT date, completed FROM habit_logs WHERE habit_id = ? ORDER BY date DESC LIMIT 7',
                [habit.id]
            );

            let completionCount = 0;
            let streak = 0;
            let breakStreak = false;

            // Calculate mock probability
            for (let i = 0; i < logs.length; i++) {
                if (logs[i].completed) {
                    completionCount++;
                    if (!breakStreak) streak++;
                } else {
                    breakStreak = true;
                }
            }

            // Simple heuristic to calculate probability:
            // Base 20%, +10% for every recent completion (up to 70%), + 10% for streak > 2
            let probability = 20 + (completionCount * 10);
            if (streak >= 3) probability += 10;
            if (probability > 98) probability = 98; // Leave some margin of error

            let message = "";
            if (probability > 80) message = "You're on fire! High chance of completion.";
            else if (probability > 50) message = "Looking good, keep the momentum going.";
            else message = "Let's turn things around today. You can do it!";

            if (logs.length === 0) {
                 probability = 50;
                 message = "Start your journey today!";
                 streak = 0;
            }

            insights.push({
                habitId: habit.id,
                habitName: habit.name,
                probability: Math.round(probability),
                streak,
                message
            });
        }

        res.json({ insights });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Mock AI suggestion based on categories
router.post('/suggest', async (req, res) => {
    const { category } = req.body;
    
    const suggestions = {
        'Fitness': ['Drink 2L Water', '10 Min Stretch', 'Morning Walk'],
        'Productivity': ['Read 10 Pages', 'Inbox Zero', 'Plan Tomorrow'],
        'Mindfulness': ['5 Min Meditation', 'Gratitude Journal', 'Deep Breathing']
    };

    const defaultSuggestions = ['Read an article', 'Stay hydrated', 'Sleep 8 hours'];
    
    // Slight simulated delay to mimic AI processing
    setTimeout(() => {
         res.json({ 
             suggestions: suggestions[category] || defaultSuggestions 
         });
    }, 800);
});

module.exports = router;
