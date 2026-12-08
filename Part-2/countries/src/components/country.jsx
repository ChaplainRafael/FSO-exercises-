
import { useState, useEffect } from 'react'
import weatherService from '../services/weather'

const Country = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const languages = Object.values(country.languages || {})
  const capitalCoordinates = country.capitalInfo?.latlng

  const coordinatesUnavailable =
    !capitalCoordinates || capitalCoordinates.length < 2

  useEffect(() => {
    if (coordinatesUnavailable) return

    let cancelled = false

    weatherService
      .getWeather(capitalCoordinates[0], capitalCoordinates[1])
      .then(data => {
        if (!cancelled) {
          setWeather(data)
          setError(null)
          setLoading(false)
        }
      })
      .catch(error => {
        if (!cancelled) {
          setError('Weather information unavailable')
          setLoading(false)
          console.error(error)
        }
      })

    return () => {
      cancelled = true
    }
  }, [country, coordinatesUnavailable,capitalCoordinates])

  return (
    <div>
      <h2>{country.name.common}</h2>

      <p>Capital: {country.capital?.join(', ')}</p>
      <p>Area: {country.area}</p>

      <h3>Languages:</h3>
      <ul>
        {languages.map(language =>
          <li key={language}>{language}</li>
        )}
      </ul>

      <img
        src={country.flags.png}
        alt={country.flags.alt || `Flag of ${country.name.common}`}
        width="150"
      />

      <h3>Weather in {country.capital?.[0]}</h3>

      {coordinatesUnavailable && (
        <p>Capital coordinates unavailable</p>
      )}

      {loading && <p>Loading weather...</p>}

      {error && <p>{error}</p>}

      {weather && (
        <div>
          <p>Temperature: {weather.main.temp} °C</p>

          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt={weather.weather[0].description}
          />

          <p>Conditions: {weather.weather[0].description}</p>
          <p>Wind: {weather.wind.speed} m/s</p>
        </div>
      )}
    </div>
  )
}

export default Country
