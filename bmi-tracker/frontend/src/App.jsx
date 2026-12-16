import { useEffect, useState } from 'react'
import * as api from './api.js'
import Home from './components/Home.jsx'
import AuthForm from './components/AuthForm.jsx'
import Dashboard from './components/Dashboard.jsx'
import EntryForm from './components/EntryForm.jsx'
import History from './components/History.jsx'
import RecordPage from './components/RecordPage.jsx'
import GoalPage from './components/GoalPage.jsx'

export default function App() {
  const [user, setUser] = useState(api.getUser) // null when logged out
  const [entries, setEntries] = useState([])
  const [meals, setMeals] = useState([])
  const [workouts, setWorkouts] = useState([])
  const [goal, setGoal] = useState(null)
  const [page, setPage] = useState('home')
  const [editing, setEditing] = useState(null) // the entry being edited, if any
  const [message, setMessage] = useState(null) // { type, text }

  // Show the error. If the login is no longer valid, log out.
  function showError(error) {
    if (error.status === 401 && user) {
      endSession()
      setPage('login')
    }
    setMessage({ type: 'error', text: error.message })
  }

  // READ: get this user's records from the back end
  async function loadData() {
    try {
      const [newEntries, newMeals, newWorkouts, newGoal] = await Promise.all([
        api.getEntries(),
        api.getRecords('meals'),
        api.getRecords('workouts'),
        api.getGoal(),
      ])
      setEntries(newEntries)
      setMeals(newMeals)
      setWorkouts(newWorkouts)
      setGoal(newGoal)
    } catch (error) {
      showError(error)
    }
  }

  // Used by the meals, workouts and goal pages: do it, reload, show a message
  async function runAction(action, successText) {
    try {
      await action()
      await loadData()
      setMessage({ type: 'success', text: successText })
      return true
    } catch (error) {
      showError(error)
      return false
    }
  }

  // Load when the app starts and whenever the user changes
  useEffect(() => {
    if (user) loadData()
  }, [user])

  function goTo(newPage) {
    setPage(newPage)
    setEditing(null)
    setMessage(null)
  }

  function endSession() {
    api.saveUser(null)
    setUser(null)
    setEntries([])
    setMeals([])
    setWorkouts([])
    setGoal(null)
  }

  // Register or log in
  async function handleAuth(form) {
    try {
      const loggedIn = page === 'register' ? await api.register(form) : await api.login(form)
      api.saveUser(loggedIn)
      setUser(loggedIn)
      goTo('dashboard')
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    }
  }

  async function handleLogout() {
    try {
      await api.logout()
    } catch {
      // log out in the browser even if the server cannot be reached
    }
    endSession()
    goTo('home')
  }

  // CREATE or UPDATE
  async function handleSave(entry) {
    try {
      if (editing) {
        await api.updateEntry(editing.id, entry)
      } else {
        await api.createEntry(entry)
      }
      await loadData()
      const text = editing ? 'Entry updated.' : 'Entry saved.'
      goTo('history')
      setMessage({ type: 'success', text })
    } catch (error) {
      showError(error)
    }
  }

  // DELETE
  async function handleDelete(entry) {
    if (!window.confirm(`Delete the entry for ${entry.logDate}?`)) return
    try {
      await api.deleteEntry(entry.id)
      await loadData()
      setMessage({ type: 'success', text: 'Entry deleted.' })
    } catch (error) {
      showError(error)
    }
  }

  function handleEdit(entry) {
    goTo('form')
    setEditing(entry)
  }

  // A button in the navigation bar
  const link = (name, label) => (
    <button className={page === name ? 'active' : ''} onClick={() => goTo(name)}>
      {label}
    </button>
  )

  // Private pages are only for logged-in users
  const isPrivate = ['dashboard', 'form', 'history', 'meals', 'workouts', 'goal'].includes(page)
  const current = isPrivate && !user ? 'login' : page
  const latest = entries[entries.length - 1] // the list is sorted by date

  return (
    <div className="container">
      <header>
        <h1>&#10084; BMI &amp; Calorie Tracker</h1>
        <nav>
          {link('home', 'Home')}
          {user ? (
            <>
              {link('dashboard', 'Dashboard')}
              {link('form', 'Check-in')}
              {link('history', 'History')}
              {link('meals', 'Meals')}
              {link('workouts', 'Workouts')}
              {link('goal', 'My goal')}
              <button onClick={handleLogout}>Log out ({user.name})</button>
            </>
          ) : (
            <>
              {link('login', 'Log in')}
              {link('register', 'Register')}
            </>
          )}
        </nav>
      </header>

      {message && <p className={`message ${message.type}`}>{message.text}</p>}

      {current === 'home' && <Home user={user} onStart={goTo} />}
      {(current === 'login' || current === 'register') && (
        <AuthForm key={current} isRegister={current === 'register'} onSubmit={handleAuth} />
      )}
      {current === 'dashboard' && (
        <Dashboard user={user} entries={entries} meals={meals} workouts={workouts} goal={goal} onGo={goTo} />
      )}
      {current === 'meals' && <RecordPage key="meals" type="meals" records={meals} onAction={runAction} />}
      {current === 'workouts' && (
        <RecordPage key="workouts" type="workouts" records={workouts} onAction={runAction} />
      )}
      {current === 'goal' && (
        <GoalPage key={goal?.id ?? 'none'} goal={goal} onAction={runAction} />
      )}
      {current === 'form' && (
        <EntryForm key={editing?.id ?? 'new'} editing={editing} latest={latest} onSave={handleSave} />
      )}
      {current === 'history' && (
        <History entries={entries} onEdit={handleEdit} onDelete={handleDelete} />
      )}
    </div>
  )
}
