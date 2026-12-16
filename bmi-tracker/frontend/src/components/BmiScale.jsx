// A coloured BMI bar from 15 to 40, with a marker at the user's BMI
const MIN = 15
const MAX = 40

const ranges = [
  { name: 'Underweight', from: 15, to: 18.5, color: '#60a5fa' },
  { name: 'Normal', from: 18.5, to: 25, color: '#34d399' },
  { name: 'Overweight', from: 25, to: 30, color: '#fbbf24' },
  { name: 'Obese', from: 30, to: 40, color: '#f87171' },
]

export default function BmiScale({ bmi }) {
  // Keep the marker inside the bar
  const position = ((Math.min(Math.max(bmi, MIN), MAX) - MIN) / (MAX - MIN)) * 100

  return (
    <div>
      <div className="scale">
        {ranges.map((r) => (
          <div key={r.name} style={{ flex: r.to - r.from, background: r.color }} />
        ))}
        <span className="marker" style={{ left: `${position}%` }} />
      </div>
      <ul className="legend">
        {ranges.map((r) => (
          <li key={r.name}>
            <span style={{ background: r.color }} />
            {r.name} ({r.from}–{r.to})
          </li>
        ))}
      </ul>
    </div>
  )
}
