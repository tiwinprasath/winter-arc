import { useState } from 'react'
import Count from '../hooks/count'
import Parent from '../components/Parent'
import Students from '../components/Students'
import { StudentProvider } from '../contexts/StudentContext'

const sampleStudents = [
  { id: 1, name: 'Avery', age: 20 },
  { id: 2, name: 'Jordan', age: 22 },
  { id: 3, name: 'Morgan', age: 19 },
]

const StudentContextPage = () => {
  const [count, setCount] = useState(0)

  return (
    <main className="simple-page">
      <h1>React learning demos</h1>
      <p>Examples of context, component composition, props, and state.</p>

      <section aria-labelledby="student-context-heading">
        <h2 id="student-context-heading">Context</h2>
        <StudentProvider students={sampleStudents}>
          <Students />
        </StudentProvider>
      </section>

      <section aria-labelledby="props-heading">
        <h2 id="props-heading">Props and component composition</h2>
        <Parent name="Winter Arc visitor" />
      </section>

      <section aria-labelledby="state-heading">
        <h2 id="state-heading">State</h2>
        <Count value={count} onIncrement={() => setCount((value) => value + 1)} />
      </section>
    </main>
  )
}

export default StudentContextPage