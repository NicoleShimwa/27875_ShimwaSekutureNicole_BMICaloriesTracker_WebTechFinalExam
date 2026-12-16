export default function History({ entries, onEdit, onDelete }) {
  if (entries.length === 0) return <p className="card">No entries yet.</p>

  return (
    <div className="card table-scroll">
      <h2>Check-in history</h2>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Weight</th>
            <th>BMI</th>
            <th>Category</th>
            <th>Note</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {/* newest first */}
          {[...entries].reverse().map((entry) => (
            <tr key={entry.id}>
              <td>{entry.logDate}</td>
              <td>{entry.weightKg} kg</td>
              <td>{entry.bmi}</td>
              <td>{entry.category}</td>
              <td>{entry.note}</td>
              <td className="actions">
                <button onClick={() => onEdit(entry)}>Edit</button>
                <button className="danger" onClick={() => onDelete(entry)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
