// Fixed BirthplaceStep component
const BirthplaceStep = ({ formData, setFormData, onNext }) => {
  const [country, setCountry] = useState(formData.country || '');
  const [city, setCity] = useState(formData.city || '');
  const [countrySearch, setCountrySearch] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [filteredCountries, setFilteredCountries] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [error, setError] = useState('');
  
  const countryInputRef = useRef(null);
  const cityInputRef = useRef(null);
  
  // Filter countries based on search term using the imported filterCountries function
  useEffect(() => {
    if (countrySearch.trim() === '') {
      setFilteredCountries([]);
      return;
    }
    
    const filtered = filterCountries(countrySearch);
    setFilteredCountries(filtered);
  }, [countrySearch]);
  
  // Filter cities based on selected country and search term using the imported filterCities function
  useEffect(() => {
    if (!country || citySearch.trim() === '') {
      setFilteredCities([]);
      return;
    }
    
    const filtered = filterCities(country, citySearch);
    setFilteredCities(filtered);
  }, [country, citySearch]);
  
  // Handle country selection
  const handleCountrySelect = (selectedCountry) => {
    setCountry(selectedCountry);
    setCountrySearch('');
    setShowCountryDropdown(false);
    // Reset city when country changes
    setCity('');
    setCitySearch('');
    // Focus on city input after selecting country
    setTimeout(() => {
      if (cityInputRef.current) {
        cityInputRef.current.focus();
      }
    }, 100);
  };
  
  // Handle city selection
  const handleCitySelect = (selectedCity) => {
    setCity(selectedCity);
    setCitySearch('');
    setShowCityDropdown(false);
  };
  
  // Handle country input change
  const handleCountryChange = (e) => {
    const value = e.target.value;
    setCountrySearch(value);
    setCountry(value);
    setShowCountryDropdown(true);
  };
  
  // Handle city input change
  const handleCityChange = (e) => {
    const value = e.target.value;
    setCitySearch(value);
    setCity(value);
    setShowCityDropdown(true);
  };
  
  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (countryInputRef.current && !countryInputRef.current.contains(event.target)) {
        setShowCountryDropdown(false);
      }
      if (cityInputRef.current && !cityInputRef.current.contains(event.target)) {
        setShowCityDropdown(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  const handleNext = () => {
    if (!country.trim()) {
      setError('Please enter your country of birth');
      return;
    }
    
    if (!city.trim()) {
      setError('Please enter your city of birth');
      return;
    }
    
    setFormData({...formData, country, city});
    onNext();
  };
  
  return (
    <div>
      <h2 className={styles.stepTitle}>Where were you born?</h2>
      
      {error && <div className={styles.errorMessage}>{error}</div>}
      
      <div className={styles.autocompleteContainer} ref={countryInputRef}>
        <input
          type="text"
          placeholder="Country"
          value={country}
          onChange={handleCountryChange}
          onFocus={() => setShowCountryDropdown(true)}
          className={styles.input}
        />
        {showCountryDropdown && filteredCountries.length > 0 && (
          <div className={styles.autocompleteDropdown}>
            {filteredCountries.map((c, index) => (
              <div 
                key={index} 
                className={styles.autocompleteItem}
                onClick={() => handleCountrySelect(c.name)}
              >
                {c.name}
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className={styles.autocompleteContainer} ref={cityInputRef}>
        <input
          type="text"
          placeholder="City"
          value={city}
          onChange={handleCityChange}
          onFocus={() => setShowCityDropdown(true)}
          className={styles.input}
          disabled={!country} // Disable city input until country is selected
        />
        {showCityDropdown && filteredCities.length > 0 && (
          <div className={styles.autocompleteDropdown}>
            {filteredCities.map((c, index) => (
              <div 
                key={index} 
                className={styles.autocompleteItem}
                onClick={() => handleCitySelect(c)}
              >
                {c}
              </div>
            ))}
          </div>
        )}
      </div>
      
      {!country && (
        <div className={styles.inputHint}>Select a country first</div>
      )}
      
      <div>
        <button
          onClick={handleNext}
          className={styles.nextButton}
        >
          Next Step
        </button>
      </div>
    </div>
  );
};
