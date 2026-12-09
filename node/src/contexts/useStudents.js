import { useContext } from 'react'
import { StudentContext } from './studentContextValue'

export const useStudents = () => useContext(StudentContext)
