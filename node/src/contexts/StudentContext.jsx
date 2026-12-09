import { StudentContext } from './studentContextValue'

export const StudentProvider = ({ students, children }) => (
  <StudentContext.Provider value={students}>{children}</StudentContext.Provider>
)
