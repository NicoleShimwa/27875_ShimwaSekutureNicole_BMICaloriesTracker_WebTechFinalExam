import { useState } from 'react'
import BmiScale from './BmiScale.jsx'

const features = [
  { icon: '⚖️', title: 'BMI check-ins', text: 'Save your weight and see your BMI range.' },
  { icon: '🥗', title: 'Meal diary', text: 'Add what you eat. Calories are totalled for you.' },
  { icon: '🏃', title: 'Workouts', text: 'Record exercise and the calories you burn.' },
  { icon: '🎯', title: 'Personal goals', text: 'Set a target weight and follow your progress.' },
]

// The public page, with a BMI calculator that works without an account
export default function Home({ user, onStart }) {
  const [height, setHeight] = useState(170)
  const [weight, setWeight] = useState(65)
  const bmi = Math.round((weight / (height / 100) ** 2) * 10) / 10

  return (
    <>
      <section className="hero">
        <div>
          <h2>Small steps every day, a healthier you.</h2>
          <p>Track your BMI, meals and workouts in one place.</p>
          <button className="light" onClick={() => onStart(user ? 'dashboard' : 'register')}>
            {user ? 'Open my dashboard' : 'Get started free'}
          </button>
        </div>
        <div className="hero-art" aria-hidden="true">🍎</div>
      </section>

      <section className="card">
        <h2>Try it now: BMI calculator</h2>
        <label>
          Height: {height} cm
          <input type="range" min="120" max="220" value={height} onChange={(e) => setHeight(Number(e.target.value))} />
        </label>
        <label>
          Weight: {weight} kg
          <input type="range" min="35" max="180" value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
        </label>
        <p className="big">Your BMI: <strong>{bmi}</strong></p>
        <BmiScale bmi={bmi} />
        <small>For adults. BMI is a general guide, not a medical diagnosis.</small>
      </section>

      <section className="features">
        {features.map((f) => (
          <div className="card feature" key={f.title}>
            <span className="icon">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </div>
        ))}
      </section>
    </>
  )
}
