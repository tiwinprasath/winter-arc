import { Link } from 'react-router-dom'

const Home = () => {
  return (
    <main className="home-page">
      <p className="products-eyebrow">Winter Arc</p>
      <h1>Find your next favorite</h1>
      <p>Explore the collection, keep track of your tasks, and create an account.</p>
      <div className="home-links">
        <Link to="/products">Browse products</Link>
        <Link to="/tasks">Open task list</Link>
        <Link to="/about">About us</Link>
        <Link to="/service">Our services</Link>
        <Link to="/register">Register</Link>
      </div>
    </main>
  )
}

export default Home
