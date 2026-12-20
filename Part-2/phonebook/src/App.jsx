
import { useState, useEffect } from 'react'

import Filter from './components/Filter'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import personService from './services/persons'
import Notification from './components/Notifications'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [searchName, setSearchName] = useState('')
  const [notification, setNotification] = useState({
    message: null,
    type: 'success'
  })

  useEffect(() => {
    personService
      .getAll()
      .then(initialPersons => {
        setPersons(initialPersons)
      })
  }, [])

const showNotification = (message, type = 'success') => {
  setNotification({ message, type })

  setTimeout(() => {
    setNotification({ message: null, type: 'success' })
  }, 5000)
}
const addPerson = (event) => {
  event.preventDefault()

  const existingPerson = persons.find(
    person => person.name === newName
  )

  if (existingPerson) {
    const confirmed = window.confirm(
      `${newName} is already added to phonebook. Replace the old number with a new one?`
    )

    if (!confirmed) {
      return
    }

    const updatedPerson = {
      ...existingPerson,
      number: newNumber
    }

    personService
    .update(existingPerson.id, updatedPerson)
    .then(returnedPerson => {
      setPersons(persons.map(person =>
        person.id !== existingPerson.id
          ? person
          : returnedPerson
      ))

      setNewName('')
      setNewNumber('')
      showNotification(`Updated ${returnedPerson.name}`, 'success')
    })
    .catch(error => {
      showNotification(
        `Information of ${existingPerson.name} has already been removed from server`,
        error
      )
      console.error(error.response?.data?.error || error.message)

      setPersons(persons.filter(person =>
        person.id !== existingPerson.id
      ))
    })

    return
  }

  const personObject = {
    name: newName,
    number: newNumber
  }

  personService
    .create(personObject)
    .then(returnedPerson => {
      setPersons(persons.concat(returnedPerson))
      setNewName('')
      setNewNumber('')
      showNotification(`Added ${returnedPerson.name}`)
    })
}


  const handleNameChange = (event) => {
    setNewName(event.target.value)
  }

  const handleNumberChange = (event) => {
    setNewNumber(event.target.value)
  }

  const handleSearchChange = (event) => {
    setSearchName(event.target.value)
  }

  const filteredPersons = persons.filter(person =>
    person.name.toLowerCase().includes(searchName.toLowerCase())
  )
  const deletePerson = (id, name) => {
  const confirmed = window.confirm(
    `Delete ${name}?`
  )

  if (!confirmed) {
    return
  }

  personService
    .remove(id)
    .then(() => {
      setPersons(persons.filter(person => person.id !== id))
    })
}

  return (
    <div>
      <h2>Phonebook</h2>

    <Notification
      message={notification.message}
      type={notification.type}
    />
      <Filter
        searchName={searchName}
        handleSearchChange={handleSearchChange}
      />

      <h3>Add a new</h3>

      <PersonForm
        addPerson={addPerson}
        newName={newName}
        handleNameChange={handleNameChange}
        newNumber={newNumber}
        handleNumberChange={handleNumberChange}
      />

      <h3>Numbers</h3>

      <Persons
      persons={filteredPersons}
      deletePerson={deletePerson}
    />
    </div>
  )
}

export default App
