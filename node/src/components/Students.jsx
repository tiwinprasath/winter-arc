import { useStudents } from '../contexts/useStudents'

const Students = ({name,age}) => {
  const students = useStudents()

  if (name && age !== undefined) {
    return <p>I am {name} and my age is {age}.</p>
  }

  return (
    <ul className="students-list" aria-label="Students">
      {students.map((student) => (
        <li key={student.id}>
          <strong>{student.name}</strong> — age {student.age}
        </li>
      ))}
    </ul>
  )
}

export default Students
