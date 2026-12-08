
const Countries = ({ countries }) => {
  return (
    <div>
      {countries.map(country =>
        <p key={country.cca3}>
          {country.name.common}
        </p>
      )}
    </div>
  )
}

export default Countries
