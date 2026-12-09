const Greeting = ({ name = 'there' }) => {
  return (
    <p role="status">Hello, {name}!</p>
  )
}

export default Greeting
