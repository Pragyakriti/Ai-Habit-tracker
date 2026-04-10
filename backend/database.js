const fs = require('fs');
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.json');

// Initialize DB if not exists
if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify({ habits: [], habit_logs: [] }));
}

let dbData;
try {
    dbData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
} catch (e) {
    dbData = { habits: [], habit_logs: [] };
}

function saveDb() {
    fs.writeFileSync(dbPath, JSON.stringify(dbData, null, 2));
}

let habitIdCounter = dbData.habits.length > 0 ? Math.max(...dbData.habits.map(h => h.id)) + 1 : 1;
let logIdCounter = dbData.habit_logs.length > 0 ? Math.max(...dbData.habit_logs.map(l => l.id)) + 1 : 1;

// Stubbing out the sqlite methods to use the JSON data directly
const db = {};

db.queryAll = async (sql, params = []) => {
    return new Promise((resolve) => {
        if (sql.includes('FROM habits ORDER BY created_at DESC')) {
            resolve([...dbData.habits].reverse());
        } else if (sql.includes('FROM habits')) {
            resolve(dbData.habits);
        } else if (sql.includes('FROM habit_logs WHERE habit_id = ? ORDER BY date DESC LIMIT 7')) {
            const logs = dbData.habit_logs
                .filter(l => l.habit_id == params[0])
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, 7);
            resolve(logs);
        } else if (sql.includes('FROM habit_logs WHERE habit_id = ? ORDER BY date DESC')) {
            const logs = dbData.habit_logs
                .filter(l => l.habit_id == params[0])
                .sort((a, b) => new Date(b.date) - new Date(a.date));
            resolve(logs);
        } else {
            resolve([]);
        }
    });
};

db.queryGet = async (sql, params = []) => {
    return new Promise((resolve) => {
        if (sql.includes('WHERE habit_id = ? AND date = ?')) {
            const log = dbData.habit_logs.find(l => l.habit_id == params[0] && l.date == params[1]);
            resolve(log);
        } else if (sql.includes('WHERE id = ?')) {
            const habit = dbData.habits.find(h => h.id == params[0]);
            resolve(habit);
        } else {
            resolve(null);
        }
    });
};

db.queryRun = async (sql, params = []) => {
    return new Promise((resolve) => {
        if (sql.includes('INSERT INTO habits')) {
            const newHabit = {
                id: habitIdCounter++,
                name: params[0],
                goal: params[1],
                category: params[2],
                created_at: new Date().toISOString()
            };
            dbData.habits.push(newHabit);
            saveDb();
            resolve({ id: newHabit.id, changes: 1 });
        } else if (sql.includes('UPDATE habit_logs')) {
            const completed = params[0] === 1 || params[0] === true;
            const log = dbData.habit_logs.find(l => l.habit_id == params[1] && l.date == params[2]);
            if (log) {
                log.completed = completed;
                saveDb();
                resolve({ id: log.id, changes: 1 });
            } else {
                resolve({ id: 0, changes: 0 });
            }
        } else if (sql.includes('INSERT INTO habit_logs')) {
            const completed = params[2] === 1 || params[2] === true;
            const newLog = {
                id: logIdCounter++,
                habit_id: params[0],
                date: params[1],
                completed: completed
            };
            dbData.habit_logs.push(newLog);
            saveDb();
            resolve({ id: newLog.id, changes: 1 });
        } else {
            resolve({ id: 0, changes: 0 });
        }
    });
};

module.exports = db;
