import Greeting from './Greeting'

const Child = ({ name }) => {
  return (
    <section aria-label="Child component">
      <Greeting name={name} />
    </section>
  )
}

export default Child
