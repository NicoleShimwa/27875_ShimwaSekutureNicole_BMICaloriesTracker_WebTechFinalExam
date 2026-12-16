// All calls to the Spring Boot REST API are in this file
const BASE = 'http://localhost:8080/api'

async function request(path, method = 'GET', data) {
  const headers = { 'Content-Type': 'application/json' }
  const user = getUser()
  if (user) headers.Authorization = `Bearer ${user.token}`

  let response
  try {
    response = await fetch(BASE + path, { method, headers, body: data && JSON.stringify(data) })
  } catch {
    throw new Error('Cannot reach the server. Is Spring Boot running?')
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    const error = new Error(body.message || 'Something went wrong')
    error.status = response.status
    throw error
  }
  // 204 means there is no body
  return response.status === 204 ? null : response.json()
}

// The logged-in user is kept in the browser, so a refresh does not log out
export function getUser() {
  return JSON.parse(localStorage.getItem('user'))
}
export function saveUser(user) {
  if (user) localStorage.setItem('user', JSON.stringify(user))
  else localStorage.removeItem('user')
}

export const register = (form) => request('/auth/register', 'POST', form)
export const login = (form) => request('/auth/login', 'POST', form)
export const logout = () => request('/auth/logout', 'POST')

export const getEntries = () => request('/entries')
export const createEntry = (entry) => request('/entries', 'POST', entry)
export const updateEntry = (id, entry) => request(`/entries/${id}`, 'PUT', entry)
export const deleteEntry = (id) => request(`/entries/${id}`, 'DELETE')

// Meals and workouts work the same way. "type" is 'meals' or 'workouts'.
export const getRecords = (type) => request(`/${type}`)
export const createRecord = (type, data) => request(`/${type}`, 'POST', data)
export const updateRecord = (type, id, data) => request(`/${type}/${id}`, 'PUT', data)
export const deleteRecord = (type, id) => request(`/${type}/${id}`, 'DELETE')

export const getGoal = () => request('/goal')
export const saveGoal = (goal) => request('/goal', 'PUT', goal)
export const deleteGoal = () => request('/goal', 'DELETE')
