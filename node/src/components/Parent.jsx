import Child from './Child'

const Parent = ({ name }) => {
  return (
    <section aria-label="Parent component">
      <h2>Parent component</h2>
      <Child name={name} />
    </section>
  )
}

export default Parent
