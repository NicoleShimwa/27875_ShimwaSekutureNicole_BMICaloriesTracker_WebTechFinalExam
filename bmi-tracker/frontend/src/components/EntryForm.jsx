import { useState } from 'react'

// Today's date as YYYY-MM-DD in the user's own time zone
const today = () => new Date().toLocaleDateString('en-CA')

export default function EntryForm({ editing, latest, onSave }) {
  // Editing: fill in the old values. New: reuse height, age and gender.
  const [form, setForm] = useState(
    editing ?? {
      logDate: today(),
      heightCm: latest?.heightCm ?? '',
      weightKg: '',
      age: latest?.age ?? '',
      gender: latest?.gender ?? 'MALE',
      note: '',
    },
  )
  const [errors, setErrors] = useState({})

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  // Check the input before sending it. The back end checks again.
  function validate() {
    const found = {}
    const checkRange = (name, min, max) => {
      const value = form[name]
      if (value === '' || Number(value) < min || Number(value) > max) {
        found[name] = `Enter a number from ${min} to ${max}`
      }
    }
    checkRange('heightCm', 100, 250)
    checkRange('weightKg', 30, 300)
    checkRange('age', 18, 100)
    if (!Number.isInteger(Number(form.age))) found.age = 'Age must be a whole number'
    if (!form.logDate || form.logDate > today()) found.logDate = 'Choose today or an earlier date'
    return found
  }

  function handleSubmit(event) {
    event.preventDefault() // stop the page from reloading
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    onSave({
      logDate: form.logDate,
      heightCm: Number(form.heightCm),
      weightKg: Number(form.weightKg),
      age: Number(form.age),
      gender: form.gender,
      note: form.note ?? '',
    })
  }

  // One labelled input with its error message
  const field = (label, name, type, extra = {}) => (
    <label>
      {label}
      <input name={name} type={type} value={form[name] ?? ''} onChange={handleChange} {...extra} />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </label>
  )

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2>{editing ? 'Edit entry' : 'New body check-in'}</h2>
      <div className="grid">
        {field('Date', 'logDate', 'date', { max: today() })}
        {field('Height (cm)', 'heightCm', 'number')}
        {field('Weight (kg)', 'weightKg', 'number', { step: '0.1' })}
        {field('Age (years)', 'age', 'number')}
        <label>
          Gender
          <select name="gender" value={form.gender} onChange={handleChange}>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
        </label>
      </div>
      {field('Note (optional)', 'note', 'text', { maxLength: 200 })}
      <button type="submit" className="primary">{editing ? 'Update' : 'Save'}</button>
    </form>
  )
}
