
import { useState, useEffect } from 'react'

import countryService from './services/countries'
import Search from './components/search'
import Countries from './components/countries'
import Country from './components/country'

const App = () => {
  const [countries, setCountries] = useState([])
  const [search, setSearch] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)

  useEffect(() => {
    countryService
      .getAll()
      .then(initialCountries => {
        setCountries(initialCountries)
      })
      .catch(error => {
        console.error('Failed to fetch countries:', error)
      })
  }, [])
  const showCountry = (country) => {
    setSelectedCountry(country)
  }
  const handleSearchChange = (event) => {
    setSearch(event.target.value)
    setSelectedCountry(null)
  }

  const filteredCountries = countries.filter(country =>
    country.name.common
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const renderCountries = () => {
    if (search.trim() === '') {
      return null
    }

    if (filteredCountries.length > 10) {
      return <p>Too many matches, specify another filter</p>
    }

    if (selectedCountry) {
      return <Country country={selectedCountry} />
    }

    if (filteredCountries.length > 1) {
      return (
        <Countries
          countries={filteredCountries}
          showCountry={showCountry}
        />
      )
    }

    if (filteredCountries.length === 1) {
      return <Country country={filteredCountries[0]} />
    }

    return <p>No countries found</p>
  }

  return (
    <div>
      <h2>Find countries</h2>

      <Search
        search={search}
        handleSearchChange={handleSearchChange}
      />

      {renderCountries()}
    </div>
  )
}

export default App
