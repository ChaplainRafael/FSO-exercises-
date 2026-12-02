  const Header = (props) => {
    return (
      <>
        <h1>{props.course}</h1>
      </>
    )
  }
  
  const Part = ({name,exercise}) => {
    return(
      <p>{name} {exercise}</p>
    )
  }
  
const Content = ({ parts }) => {
  return (
    <div>
      {parts.map(part =>
        <Part
          key={part.id}
          name={part.name}
          exercise={part.exercises}
        />
      )}
    </div>
  )
}

  const Total = ({ parts }) => {
    const total = parts.reduce((sum, part) => {
      return sum + part.exercises
    }, 0)

    return <p>Number of exercises {total}</p>
  }
  
const Course = ({ courses }) => {
  return (
    <div>
    {courses.map(course => {
      return (
        <div key={course.id}>
          <Header course={course.name} />
          <Content parts={course.parts} />
          <Total parts={course.parts} />
        </div>
      )
    })}
  </div>)
}

export default Course;