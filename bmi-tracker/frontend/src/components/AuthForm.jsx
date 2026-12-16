import { useState } from 'react'

// One form used for both "Log in" and "Register"
export default function AuthForm({ isRegister, onSubmit }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (isRegister && !form.name.trim()) return setError('Enter your name')
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError('Enter a valid email')
    if (!form.password) return setError('Enter your password')
    if (isRegister && form.password.length < 8) {
      return setError('Password must be at least 8 characters')
    }
    setError('')
    onSubmit({ ...form, email: form.email.trim() })
  }

  return (
    <form className="card narrow" onSubmit={handleSubmit} noValidate>
      <h2>{isRegister ? 'Create an account' : 'Log in'}</h2>
      {isRegister && (
        <label>
          Name
          <input name="name" value={form.name} onChange={handleChange} maxLength={50} />
        </label>
      )}
      <label>
        Email
        <input name="email" type="email" value={form.email} onChange={handleChange} />
      </label>
      <label>
        Password
        <input name="password" type="password" value={form.password} onChange={handleChange} maxLength={64} />
      </label>
      {error && <p className="field-error">{error}</p>}
      <button type="submit" className="primary">{isRegister ? 'Register' : 'Log in'}</button>
    </form>
  )
}
