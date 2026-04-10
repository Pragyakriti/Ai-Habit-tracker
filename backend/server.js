const express = require('express');
const cors = require('cors');

const habitsRouter = require('./routes/habits');
const aiRouter = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/habits', habitsRouter);
app.use('/api/ai', aiRouter);

app.get('/', (req, res) => {
    res.json({ message: 'AI Habit Tracker API is running' });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
