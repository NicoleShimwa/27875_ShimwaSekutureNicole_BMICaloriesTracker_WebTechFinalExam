import { useState } from 'react'
import { saveGoal, deleteGoal } from '../api.js'

export default function GoalPage({ goal, onAction }) {
  const [targetWeight, setTargetWeight] = useState(goal?.targetWeight ?? '')
  const [dailyCalories, setDailyCalories] = useState(goal?.dailyCalories ?? '')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const weight = Number(targetWeight)
    const calories = Number(dailyCalories)
    if (weight < 30 || weight > 300) return setError('Target weight must be from 30 to 300 kg')
    if (!Number.isInteger(calories) || calories < 1000 || calories > 6000) {
      return setError('Daily calories must be a whole number from 1000 to 6000')
    }
    setError('')
    onAction(() => saveGoal({ targetWeight: weight, dailyCalories: calories }), 'Goal saved.')
  }

  return (
    <form className="card narrow" onSubmit={handleSubmit} noValidate>
      <h2>My goal</h2>
      <label>
        Target weight (kg)
        <input type="number" step="0.1" value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} />
      </label>
      <label>
        Daily calorie target (kcal)
        <input type="number" value={dailyCalories} onChange={(e) => setDailyCalories(e.target.value)} />
      </label>
      {error && <p className="field-error">{error}</p>}
      <button type="submit" className="primary">Save goal</button>
      {goal && (
        <button type="button" className="danger" onClick={() => onAction(deleteGoal, 'Goal removed.')}>
          Remove goal
        </button>
      )}
    </form>
  )
}
