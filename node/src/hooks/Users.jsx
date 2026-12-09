const Users = ({ user }) => {
  if (!user) {
    return null
  }

  return (
    <section aria-live="polite" role="status">
      <h2>Registration successful</h2>
      <p>Welcome, {user.name}. Your account was created for {user.email}.</p>
    </section>
  )
}

export default Users
