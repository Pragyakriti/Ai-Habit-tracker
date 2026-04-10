import { useState, useEffect } from 'react';
import { Check, Plus, Sparkles, Activity } from 'lucide-react';
import './index.css';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [habits, setHabits] = useState([]);
  const [insights, setInsights] = useState([]);
  const [newHabitName, setNewHabitName] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const fetchHabits = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/habits`);
      const data = await res.json();
      setHabits(data);
    } catch (e) {
      console.error('Error fetching habits', e);
    }
  };

  const fetchInsights = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/ai/insights`);
      const data = await res.json();
      setInsights(data.insights);
    } catch (e) {
      console.error('Error fetching insights', e);
    }
  };

  useEffect(() => {
    fetchHabits();
    fetchInsights();
  }, []);

  const toggleHabit = async (id, currentStatus) => {
    // Optimistic UI updates
    setHabits(habits.map(h => 
      h.id === id ? { ...h, completedToday: !currentStatus } : h
    ));

    try {
      const today = new Date().toISOString().split('T')[0];
      await fetch(`${API_BASE_URL}/habits/${id}/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: today, completed: !currentStatus })
      });
      fetchInsights(); // Refresh insights after toggle
    } catch (e) {
      console.error('Error toggling habit', e);
      fetchHabits(); // Revert on failure
    }
  };

  const addHabit = async (e) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    
    try {
      await fetch(`${API_BASE_URL}/habits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newHabitName })
      });
      setNewHabitName('');
      setShowAdd(false);
      fetchHabits();
      fetchInsights();
    } catch (e) {
      console.error('Error adding habit', e);
    }
  };

  return (
    <div className="app-container">
      {/* Left Column: Habits Dashboard */}
      <div className="main-content">
        <header className="header">
          <div>
            <h1>Orbit</h1>
            <p style={{ color: 'var(--text-secondary)' }}>AI-Powered Habit Tracking</p>
          </div>
          <button className="btn" onClick={() => setShowAdd(!showAdd)}>
            <Plus size={20} />
            New Habit
          </button>
        </header>

        {showAdd && (
          <form className="glass-panel animate-fade-in" style={{ marginBottom:('2rem') }} onSubmit={addHabit}>
            <input 
              type="text" 
              placeholder="What do you want to achieve?" 
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              style={{
                width: '100%',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--glass-border)',
                background: 'rgba(255,255,255,0.05)',
                color: 'white',
                marginBottom: '1rem',
                outline: 'none'
              }}
              autoFocus
            />
            <button type="submit" className="btn">Add Habit</button>
          </form>
        )}

        <div className="habits-list">
          {habits.length === 0 && !showAdd ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
              <Activity size={48} style={{ color: 'var(--accent-primary)', marginBottom: '1rem', opacity: 0.5 }} />
              <h3 style={{ marginBottom: '0.5rem' }}>No habits yet</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Create your first habit to start tracking.</p>
            </div>
          ) : null}

          {habits.map((habit, index) => (
            <div 
              key={habit.id} 
              className={`habit-card animate-fade-in ${habit.completedToday ? 'completed' : ''}`}
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => toggleHabit(habit.id, habit.completedToday)}
            >
              <div className="habit-info">
                <h3>{habit.name}</h3>
                <p>{habit.category || 'Daily Goal'}</p>
              </div>
              <div className="checkbox">
                <Check size={16} className="check-icon" strokeWidth={3} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: AI Insights */}
      <aside className="ai-sidebar">
        <div className="ai-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Sparkles size={24} style={{ color: 'var(--accent-secondary)' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Cortex AI Insights</h2>
          </div>
          
          {insights.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Log some habits to receive personalized insights and predictions.
            </p>
          ) : (
            insights.map((insight, index) => (
              <div key={insight.habitId} className="insight-item animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{insight.habitName}</span>
                  <span style={{ fontWeight: 600, color: 'var(--accent-primary)', fontSize: '0.875rem' }}>
                    {insight.probability}%
                  </span>
                </div>
                <div className="probability-bar-bg">
                  <div 
                    className="probability-bar-fill" 
                    style={{ width: `${insight.probability}%` }}
                  ></div>
                </div>
                <p style={{ marginTop: '0.75rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  {insight.message}
                </p>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}

export default App;
