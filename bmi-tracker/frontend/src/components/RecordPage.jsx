import { useState } from 'react'
import { createRecord, updateRecord, deleteRecord } from '../api.js'

const today = () => new Date().toLocaleDateString('en-CA')

// This one component builds both the Meals page and the Workouts page
const pages = {
  meals: {
    title: 'Meals',
    item: 'Meal',
    fields: [
      { name: 'mealType', label: 'Meal', options: ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'] },
      { name: 'foodName', label: 'Food' },
      { name: 'calories', label: 'Calories (kcal)', min: 1, max: 5000 },
    ],
  },
  workouts: {
    title: 'Workouts',
    item: 'Workout',
    fields: [
      { name: 'activity', label: 'Activity' },
      { name: 'minutes', label: 'Minutes', min: 1, max: 600 },
      { name: 'caloriesBurned', label: 'Calories burned', min: 1, max: 5000 },
    ],
  },
}

export default function RecordPage({ type, records, onAction }) {
  const { title, item, fields } = pages[type]
  const empty = { logDate: today() }
  fields.forEach((f) => (empty[f.name] = f.options ? f.options[0] : ''))

  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function reset() {
    setForm(empty)
    setEditId(null)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.logDate || form.logDate > today()) return setError('Choose today or an earlier date')
    const data = { logDate: form.logDate }
    for (const f of fields) {
      const value = String(form[f.name]).trim()
      if (!value) return setError(`${f.label} is required`)
      if (f.min) {
        const number = Number(value)
        if (!Number.isInteger(number) || number < f.min || number > f.max) {
          return setError(`${f.label}: enter a whole number from ${f.min} to ${f.max}`)
        }
        data[f.name] = number
      } else {
        data[f.name] = value
      }
    }
    setError('')
    const saved = await onAction(
      () => (editId ? updateRecord(type, editId, data) : createRecord(type, data)),
      `${item} ${editId ? 'updated' : 'saved'}.`,
    )
    if (saved) reset()
  }

  function handleDelete(record) {
    if (!window.confirm(`Delete this ${item.toLowerCase()}?`)) return
    onAction(() => deleteRecord(type, record.id), `${item} deleted.`)
    if (record.id === editId) reset()
  }

  return (
    <>
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2>{editId ? `Edit ${item.toLowerCase()}` : `Add ${item.toLowerCase()}`}</h2>
        <div className="grid">
          <label>
            Date
            <input type="date" name="logDate" value={form.logDate} max={today()} onChange={handleChange} />
          </label>
          {fields.map((f) => (
            <label key={f.name}>
              {f.label}
              {f.options ? (
                <select name={f.name} value={form[f.name]} onChange={handleChange}>
                  {f.options.map((o) => (
                    <option key={o} value={o}>{o.toLowerCase()}</option>
                  ))}
                </select>
              ) : (
                <input
                  name={f.name}
                  type={f.min ? 'number' : 'text'}
                  maxLength={100}
                  value={form[f.name]}
                  onChange={handleChange}
                />
              )}
            </label>
          ))}
        </div>
        {error && <p className="field-error">{error}</p>}
        <button type="submit" className="primary">{editId ? 'Update' : 'Save'}</button>
        {editId && <button type="button" onClick={reset}>Cancel</button>}
      </form>

      <div className="card table-scroll">
        <h2>{title}</h2>
        {records.length === 0 ? (
          <p>Nothing recorded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                {fields.map((f) => <th key={f.name}>{f.label}</th>)}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td>{record.logDate}</td>
                  {fields.map((f) => (
                    <td key={f.name}>{f.options ? record[f.name].toLowerCase() : record[f.name]}</td>
                  ))}
                  <td className="actions">
                    <button onClick={() => { setForm(record); setEditId(record.id); setError('') }}>Edit</button>
                    <button className="danger" onClick={() => handleDelete(record)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
