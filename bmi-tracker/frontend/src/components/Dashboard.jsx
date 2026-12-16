import { Chart as ChartJS, registerables } from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import BmiScale from './BmiScale.jsx'

ChartJS.register(...registerables) // needed once before drawing charts

const options = { responsive: true, maintainAspectRatio: false }
const tips = [
  'Drink water regularly through the day.',
  'Add a fruit or vegetable to each meal.',
  'A short walk is better than no walk.',
  'Good sleep helps your body recover.',
  'Take a break from sitting every hour.',
]

// The last 7 dates, oldest first, as YYYY-MM-DD
function lastSevenDays() {
  return [6, 5, 4, 3, 2, 1, 0].map((back) => {
    const day = new Date()
    day.setDate(day.getDate() - back)
    return day.toLocaleDateString('en-CA')
  })
}

// Add up one number for all records on a date
const total = (records, date, key) =>
  records.filter((r) => r.logDate === date).reduce((sum, r) => sum + r[key], 0)

export default function Dashboard({ user, entries, meals, workouts, goal, onGo }) {
  const days = lastSevenDays()
  const today = days[6]
  const latest = entries[entries.length - 1]

  const eaten = total(meals, today, 'calories')
  const burned = total(workouts, today, 'caloriesBurned')
  const target = goal?.dailyCalories ?? latest?.caloriesNeeded ?? 2000
  const left = target - eaten + burned

  // How far the weight has moved from the first check-in to the target
  let progress = null
  if (goal && latest) {
    const start = entries[0].weightKg
    const whole = start - goal.targetWeight
    const reached = Math.abs(latest.weightKg - goal.targetWeight) < 0.05
    progress = reached ? 100 : whole === 0 ? 0 : Math.round(((start - latest.weightKg) / whole) * 100)
    progress = Math.min(100, Math.max(0, progress))
  }

  const ring = {
    labels: ['Net calories', 'Remaining'],
    datasets: [{
      data: [Math.max(eaten - burned, 0), Math.max(Math.min(left, target), 0)],
      backgroundColor: [left < 0 ? '#ef4444' : '#10b981', '#e2e8f0'],
    }],
  }

  const weights = {
    labels: entries.map((e) => e.logDate),
    datasets: [
      { label: 'Weight (kg)', data: entries.map((e) => e.weightKg), borderColor: '#0d9488', backgroundColor: '#0d948833', fill: true, tension: 0.3 },
      ...(goal ? [{ label: 'Target', data: entries.map(() => goal.targetWeight), borderColor: '#f59e0b', borderDash: [6, 6], pointRadius: 0 }] : []),
    ],
  }

  const week = {
    labels: days.map((d) => d.slice(5)),
    datasets: [
      { label: 'Eaten', data: days.map((d) => total(meals, d, 'calories')), backgroundColor: '#10b981', borderRadius: 6 },
      { label: 'Burned', data: days.map((d) => total(workouts, d, 'caloriesBurned')), backgroundColor: '#f97316', borderRadius: 6 },
    ],
  }

  return (
    <>
      <section className="banner">
        <h2>Hello, {user.name} 👋</h2>
        <p>💡 {tips[new Date().getDay() % tips.length]}</p>
        <div>
          <button className="light" onClick={() => onGo('meals')}>+ Meal</button>
          <button className="light" onClick={() => onGo('workouts')}>+ Workout</button>
          <button className="light" onClick={() => onGo('form')}>+ Check-in</button>
        </div>
      </section>

      <section className="stats">
        <div className="card stat green"><p>🥗 Eaten today</p><strong>{eaten}</strong><p>kcal</p></div>
        <div className="card stat orange"><p>🔥 Burned today</p><strong>{burned}</strong><p>kcal</p></div>
        <div className="card stat blue"><p>⚖️ BMI</p><strong>{latest?.bmi ?? '-'}</strong><p>{latest?.category ?? 'No check-in yet'}</p></div>
      </section>

      <section className="two">
        <div className="card">
          <h2>Today's calories</h2>
          <div className="ring">
            <Doughnut data={ring} options={{ ...options, cutout: '75%' }} />
          </div>
          <p className="center">
            <strong>{Math.abs(left)}</strong> kcal {left < 0 ? 'over' : 'left'} of {target}
          </p>
        </div>
        <div className="card">
          <h2>My goal</h2>
          {goal ? (
            <>
              <p>Target weight: <strong>{goal.targetWeight} kg</strong></p>
              {latest ? (
                <>
                  <p>Current weight: <strong>{latest.weightKg} kg</strong></p>
                  <div className="bar"><div style={{ width: `${progress}%` }} /></div>
                  <p>{progress}% of the way there</p>
                </>
              ) : (
                <p>Add a check-in to see your progress.</p>
              )}
            </>
          ) : (
            <>
              <p>No goal yet. A goal helps you stay motivated.</p>
              <button className="primary" onClick={() => onGo('goal')}>Set my goal</button>
            </>
          )}
        </div>
      </section>

      {latest && (
        <section className="card">
          <h2>Your BMI chart</h2>
          <BmiScale bmi={latest.bmi} />
        </section>
      )}

      {entries.length > 0 && (
        <section className="card">
          <h2>Weight progress</h2>
          <div className="chart"><Line data={weights} options={options} /></div>
        </section>
      )}

      <section className="card">
        <h2>Calories in the last 7 days</h2>
        <div className="chart"><Bar data={week} options={options} /></div>
      </section>
    </>
  )
}
