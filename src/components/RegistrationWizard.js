import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styles from './RegistrationWizard.module.css';
import { FaEye, FaEyeSlash, FaPlus, FaMinus, FaUpload, FaCheck, FaArrowLeft } from 'react-icons/fa';
import { countries, cities } from '../data/countries';
import { registerUser, checkEmailExists } from '../services/api';

// Step components
const WelcomeStep = ({ onNext }) => (
    <div className={styles.welcomeContainer}>
      <div className={styles.welcomeHeader}>
        <h2 className={styles.welcomeTitle}>READY TO DISCOVER</h2>
        <p className={styles.welcomeSubtitle}>Your Welcome Gift?</p>
      </div>

      <h3 className={styles.welcomeQuestion}>Ready? To start off, how should we call you?</h3>

      <div className={styles.buttonGroup}>
        <button
            onClick={() => onNext('Mister')}
            className={styles.titleButton}
        >
          Mister
        </button>
        <button
            onClick={() => onNext('Miss')}
            className={styles.titleButton}
        >
          Miss
        </button>
      </div>
    </div>
);

const NameStep = ({ formData, setFormData, onNext, onPrev }) => {
  const [names, setNames] = useState(formData.names || [{ value: formData.firstName || '', placeholder: '1st Name' }]);
  const [error, setError] = useState('');

  const handleNameChange = (index, value) => {
    const newNames = [...names];
    newNames[index].value = value;
    setNames(newNames);
  };

  const addNameField = () => {
    if (names.length >= 5) {
      setError('Maximum 5 names allowed');
      return;
    }
    setError('');
    setNames([...names, { value: '', placeholder: `${names.length + 1}${getOrdinalSuffix(names.length + 1)} Name` }]);
  };

  const getOrdinalSuffix = (num) => {
    const j = num % 10;
    const k = num % 100;
    if (j === 1 && k !== 11) return 'st';
    if (j === 2 && k !== 12) return 'nd';
    if (j === 3 && k !== 13) return 'rd';
    return 'th';
  };

  const removeNameField = (index) => {
    if (names.length <= 1) {
      setError('At least one name is required');
      return;
    }
    setError('');
    const newNames = [...names];
    newNames.splice(index, 1);
    setNames(newNames);
  };

  const handleNext = () => {
    // Check if at least the first name is provided
    if (!names[0].value.trim()) {
      setError('Please enter at least your first name');
      return;
    }

    // Validate each name has at least 2 characters (backend requirement)
    for (let i = 0; i < names.length; i++) {
      const name = names[i].value.trim();
      if (name !== '' && name.length < 2) {
        setError(`Each name must be at least 2 characters long (${names[i].placeholder} is too short)`);
        return;
      }
    }

    // Filter out empty names
    const validNames = names.filter(name => name.value.trim() !== '');

    // Keep firstName for backward compatibility
    setFormData({...formData, names: validNames, firstName: validNames[0].value});
    onNext();
  };

  return (
      <div>
        <h2 className={styles.stepTitle}>What is your legal name?</h2>
        <p className={styles.stepSubtitle}>Write the information as written in your identity card</p>

        {error && <div className={styles.errorMessage}>{error}</div>}

        {names.map((name, index) => (
            <div key={index} className={styles.nameInputContainer}>
              <input
                  type="text"
                  placeholder={name.placeholder}
                  value={name.value}
                  onChange={(e) => handleNameChange(index, e.target.value)}
                  className={styles.input}
              />
              {index > 0 && (
                  <button
                      type="button"
                      onClick={() => removeNameField(index)}
                      className={styles.nameActionButton}
                      aria-label="Remove name"
                  >
                    <FaMinus />
                  </button>
              )}
            </div>
        ))}

        {names.length < 5 && (
            <button
                type="button"
                onClick={addNameField}
                className={styles.addButton}
            >
              <FaPlus /> Add another name (up to 5)
            </button>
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

const FamilyNameStep = ({ formData, setFormData, onNext, onPrev }) => {
  const [lastName, setLastName] = useState(formData.lastName || '');
  const [error, setError] = useState('');

  const handleNext = () => {
    // Reset error
    setError('');

    // Validate family name is provided
    if (!lastName.trim()) {
      setError('Please enter your family name');
      return;
    }

    // Validate family name is at least 2 characters (backend requirement)
    if (lastName.trim().length < 2) {
      setError('Family name must be at least 2 characters long');
      return;
    }

    setFormData({...formData, lastName});
    onNext();
  };

  return (
      <div>
        <h2 className={styles.stepTitle}>Thank you {formData.names[0].value}, what is your family name?</h2>
        <p className={styles.stepSubtitle}>Family name must be at least 2 characters long</p>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <input
            type="text"
            placeholder="Family Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className={styles.input}
        />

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

const BirthDateStep = ({ formData, setFormData, onNext, onPrev }) => {
  const [birthDate, setBirthDate] = useState(formData.birthDate || '');
  const [error, setError] = useState('');

  // Function to format date as user types
  const handleDateChange = (e) => {
    const input = e.target.value;

    // Remove any non-digit characters
    const digitsOnly = input.replace(/\D/g, '');

    // Format the date as DD/MM/YYYY
    let formattedDate = '';

    if (digitsOnly.length > 0) {
      // Add day
      formattedDate = digitsOnly.substring(0, Math.min(2, digitsOnly.length));

      // Add month
      if (digitsOnly.length > 2) {
        formattedDate += '/' + digitsOnly.substring(2, Math.min(4, digitsOnly.length));
      }

      // Add year
      if (digitsOnly.length > 4) {
        formattedDate += '/' + digitsOnly.substring(4, Math.min(8, digitsOnly.length));
      }
    }

    setBirthDate(formattedDate);
  };

  // Validate the date
  const isValidDate = (dateString) => {
    // Check format
    const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    if (!regex.test(dateString)) return false;

    // Extract parts
    const parts = dateString.split('/');
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);

    // Check ranges
    if (year < 1900 || year > new Date().getFullYear()) return false;
    if (month < 1 || month > 12) return false;

    // Check days in month
    const daysInMonth = new Date(year, month, 0).getDate();
    if (day < 1 || day > daysInMonth) return false;

    // Check if user is at least 18 years old
    const birthDate = new Date(year, month - 1, day);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1 >= 18;
    }

    return age >= 18;
  };

  const handleNext = () => {
    if (!birthDate.trim()) {
      setError('Please enter your birth date');
      return;
    }

    if (!isValidDate(birthDate)) {
      setError('Please enter a valid birth date (DD/MM/YYYY) and ensure you are at least 18 years old');
      return;
    }

    // Convert DD/MM/YYYY to YYYY-MM-DD format for backend
    const parts = birthDate.split('/');
    const formattedDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    console.log('Storing birth date in format YYYY-MM-DD:', formattedDate);

    setFormData({...formData, birthDate: formattedDate});
    onNext();
  };

  return (
      <div>
        <h2 className={styles.stepTitle}>Perfect, what is your date of birth?</h2>
        <p className={styles.stepSubtitle}>You must be at least 18 years old</p>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <input
            type="text"
            placeholder="DD/MM/YYYY"
            value={birthDate}
            onChange={handleDateChange}
            maxLength="10"
            className={styles.input}
        />

        <div className={styles.dateFormatHint}>
          Example: 20/12/2000 for December 20, 2000
        </div>

        <div>
          <button
              onClick={onPrev}
              className={styles.prevButton}
          >
            Previous
          </button>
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

const BirthplaceStep = ({ formData, setFormData, onNext, onPrev }) => {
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

  // Filter countries based on search term
  useEffect(() => {
    if (countrySearch.trim() === '') {
      setFilteredCountries([]);
      return;
    }

    const filtered = countries.filter(c =>
        c.name.toLowerCase().includes(countrySearch.toLowerCase())
    ).slice(0, 10);

    setFilteredCountries(filtered);
  }, [countrySearch]);

  // Filter cities based on selected country and search term
  useEffect(() => {
    if (!country || citySearch.trim() === '') {
      setFilteredCities([]);
      return;
    }

    // Check if we have cities for this country
    const countryCities = cities[country] || [];

    if (countryCities.length === 0) {
      setFilteredCities([]);
      return;
    }

    const filtered = countryCities.filter(c =>
        c.toLowerCase().includes(citySearch.toLowerCase())
    ).slice(0, 10);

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
              placeholder="Country of Birth"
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
              placeholder="City of Birth"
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
              onClick={onPrev}
              className={styles.prevButton}
          >
            Previous
          </button>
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

const IdentityStep = ({ formData, setFormData, onNext, onPrev }) => {
  const [idType, setIdType] = useState(formData.idType || '');
  const [idDocument, setIdDocument] = useState(formData.idDocument || null);
  const [previewUrl, setPreviewUrl] = useState(formData.idDocumentPreview || '');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file type
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a valid file (JPEG, PNG, or PDF)');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5MB limit');
      return;
    }

    setError('');
    setIdDocument(file);

    // Create preview URL for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      // For PDFs, just show an icon or text
      setPreviewUrl('pdf');
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleNext = () => {
    if (!idType) {
      setError('Please select an identity document type');
      return;
    }

    if (idType !== 'skipped' && !idDocument) {
      setError('Please upload your identity document');
      return;
    }

    // Map the selected ID type to the backend enum values
    let identityDocumentType = 'PASSPORT';
    if (idType === 'Identity Card') identityDocumentType = 'NATIONAL_ID';
    else if (idType === 'Passport') identityDocumentType = 'PASSPORT';
    else if (idType === "Driver's License") identityDocumentType = 'DRIVERS_LICENSE';
    else if (idType === 'Residence Permit') identityDocumentType = 'RESIDENCE_PERMIT';

    // Convert file to base64 if it exists
    if (idDocument) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // Store both the document type and the base64 data
        setFormData({
          ...formData,
          idType,
          idDocument,
          idDocumentPreview: previewUrl,
          identityDocumentType,
          identityDocumentNumber: 'ID-' + Math.floor(Math.random() * 1000000), // Generate a placeholder ID number
          identityDocumentImage: reader.result
        });
        onNext();
      };
      reader.readAsDataURL(idDocument);
    } else {
      // If no document, still provide a document number
      setFormData({
        ...formData,
        idType,
        idDocument,
        idDocumentPreview: previewUrl,
        identityDocumentType,
        identityDocumentNumber: 'ID-' + Math.floor(Math.random() * 1000000), // Generate a placeholder ID number
        identityDocumentImage: ''
      });
      onNext();
    }
  };

  const handleSkip = () => {
    setFormData({
      ...formData,
      idType: 'skipped',
      idDocument: null,
      idDocumentPreview: '',
      identityDocumentType: 'OTHER',
      identityDocumentNumber: 'NOT_PROVIDED',
      identityDocumentImage: null
    });
    onNext();
  };

  return (
      <div>
        <h2 className={styles.stepTitle}>Can you communicate with us a Identity Card?</h2>
        <p className={styles.stepSubtitle}>It will be mandatory to retrieve your gains later on</p>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <div className={styles.optionsContainer}>
          {['Identity Card', 'Passport', 'Driver\'s License', 'Residence Permit'].map(type => (
              <button
                  key={type}
                  onClick={() => setIdType(type)}
                  className={idType === type ? styles.optionButtonSelected : styles.optionButtonUnselected}
              >
                {type}
              </button>
          ))}
        </div>

        {idType && idType !== 'skipped' && (
            <div className={styles.documentUploadSection}>
              <p>Please upload a scan or photo of your {idType}</p>

              <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/jpeg,image/png,image/jpg,application/pdf"
                  style={{ display: 'none' }}
              />

              <button
                  onClick={triggerFileInput}
                  className={styles.uploadButton}
              >
                <FaUpload /> {idDocument ? 'Change Document' : 'Upload Document'}
              </button>

              {previewUrl && (
                  <div className={styles.documentPreview}>
                    {previewUrl === 'pdf' ? (
                        <div className={styles.pdfPreview}>PDF Document Selected</div>
                    ) : (
                        <img src={previewUrl} alt="ID Document Preview" className={styles.imagePreview} />
                    )}
                    <div className={styles.documentInfo}>
                      <FaCheck className={styles.checkIcon} /> Document ready to upload
                    </div>
                  </div>
              )}
            </div>
        )}

        <div>
          <button
              onClick={onPrev}
              className={styles.prevButton}
          >
            Previous
          </button>
          <button
              onClick={handleNext}
              className={styles.nextButton}
              disabled={idType !== 'skipped' && !idDocument}
          >
            Next Step
          </button>

          <button
              onClick={handleSkip}
              className={styles.skipButton}
          >
            Do it later
          </button>
        </div>
      </div>
  );
};

const UsernameStep = ({ formData, setFormData, onNext, onPrev }) => {
  const [username, setUsername] = useState(formData.username || '');

  const handleNext = () => {
    if (!username.trim() || username.length < 4) {
      alert('Please enter a username with at least 4 characters');
      return;
    }
    setFormData({...formData, username});
    onNext();
  };

  return (
      <div>
        <h2 className={styles.stepTitle}>Choose your username, it will never leave you!</h2>

        <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={styles.input}
        />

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

const PasswordStep = ({ formData, setFormData, onNext, onPrev }) => {
  const [password, setPassword] = useState(formData.password || '');
  const [confirmPassword, setConfirmPassword] = useState(formData.confirmPassword || '');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');

  // Check password requirements - must match backend validation
  // Backend requires: at least 8 chars, 1 digit, 1 lowercase, 1 uppercase, 1 special char, no whitespace
  const hasMinLength = password.length >= 8;
  const hasLowerCase = /[a-z]/.test(password);
  const hasUpperCase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[@#$%^&+=]/.test(password);
  const hasNoWhitespace = !/\s/.test(password);
  const passwordsMatch = password === confirmPassword;

  // Calculate password strength
  const calculateStrength = () => {
    let strength = 0;
    if (hasMinLength) strength += 1;
    if (hasLowerCase) strength += 1;
    if (hasUpperCase) strength += 1;
    if (hasNumber) strength += 1;
    if (hasSpecialChar) strength += 1;

    if (strength <= 2) return { text: 'Weak', color: '#ff4d4d' };
    if (strength <= 4) return { text: 'Medium', color: '#ffaa00' };
    return { text: 'Strong', color: '#00cc44' };
  };

  const passwordStrength = calculateStrength();

  const handleNext = () => {
    // Reset error
    setError('');

    // Check password requirements
    if (!password.trim()) {
      setError('Please enter a password');
      return;
    }

    // Check if password meets all backend requirements
    if (!hasMinLength) {
      setError('Password must be at least 8 characters long');
      return;
    }

    if (!hasLowerCase) {
      setError('Password must contain at least one lowercase letter');
      return;
    }

    if (!hasUpperCase) {
      setError('Password must contain at least one uppercase letter');
      return;
    }

    if (!hasNumber) {
      setError('Password must contain at least one number');
      return;
    }

    if (!hasSpecialChar) {
      setError('Password must contain at least one special character (@#$%^&+=)');
      return;
    }

    if (!hasNoWhitespace) {
      setError('Password must not contain whitespace');
      return;
    }

    // Check if passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setFormData({...formData, password, confirmPassword});
    onNext();
  };

  return (
      <div>
        <h2 className={styles.stepTitle}>And your password</h2>
        <p className={styles.stepSubtitle}>Create a strong password with at least 8 characters, including uppercase, lowercase, number, and special character (@#$%^&+=)</p>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <div className={styles.passwordContainer}>
          <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={styles.passwordInput}
          />
          <button
              type="button"
              className={styles.passwordToggle}
              onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
          </button>
        </div>

        <div className={styles.passwordContainer}>
          <input
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={styles.passwordInput}
          />
          <button
              type="button"
              className={styles.passwordToggle}
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
          </button>
        </div>

        {password && (
            <div className={styles.passwordStrengthContainer}>
              <div className={styles.passwordStrengthLabel}>Password Strength:</div>
              <div className={styles.passwordStrengthText} style={{ color: passwordStrength.color }}>
                {passwordStrength.text}
              </div>
              <div className={styles.passwordStrengthBar}>
                <div
                    className={styles.passwordStrengthFill}
                    style={{
                      width: `${(calculateStrength().text === 'Weak' ? 33 : calculateStrength().text === 'Medium' ? 66 : 100)}%`,
                      backgroundColor: passwordStrength.color
                    }}
                />
              </div>
            </div>
        )}

        <div className={styles.passwordRequirements}>
          <div className={hasMinLength ? styles.requirementMet : styles.requirementUnmet}>
            <span className={styles.checkmark}>{hasMinLength ? '✓' : '○'}</span>
            <span>At least 7 characters</span>
          </div>
          <div className={hasLowerCase ? styles.requirementMet : styles.requirementUnmet}>
            <span className={styles.checkmark}>{hasLowerCase ? '✓' : '○'}</span>
            <span>At least one lowercase letter</span>
          </div>
          <div className={hasUpperCase ? styles.requirementMet : styles.requirementUnmet}>
            <span className={styles.checkmark}>{hasUpperCase ? '✓' : '○'}</span>
            <span>At least one uppercase letter</span>
          </div>
          <div className={hasNumber ? styles.requirementMet : styles.requirementUnmet}>
            <span className={styles.checkmark}>{hasNumber ? '✓' : '○'}</span>
            <span>At least one number</span>
          </div>
          <div className={hasSpecialChar ? styles.requirementMet : styles.requirementUnmet}>
            <span className={styles.checkmark}>{hasSpecialChar ? '✓' : '○'}</span>
            <span>At least one special character</span>
          </div>
          {confirmPassword && (
              <div className={passwordsMatch ? styles.requirementMet : styles.requirementUnmet}>
                <span className={styles.checkmark}>{passwordsMatch ? '✓' : '○'}</span>
                <span>Passwords match</span>
              </div>
          )}
        </div>

        <div>
          <button
              onClick={onPrev}
              className={styles.prevButton}
          >
            Previous
          </button>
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

const EmailStep = ({ formData, setFormData, onNext, onPrev }) => {
  const [email, setEmail] = useState(formData.email || '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Validate email format
  const isValidEmail = (email) => {
    // More comprehensive email validation regex that matches backend requirements
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return regex.test(email);
  };

  const handleNext = async () => {
    // Reset error
    setError('');

    // Validate email format
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    // Check if email already exists
    try {
      setLoading(true);
      // Temporarily skip email existence check due to API issues
      // Just proceed with the valid email
      setFormData({...formData, email});
      onNext();
    } catch (error) {
      console.error('Error during email validation:', error);
      setError('An error occurred while validating your email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
      <div>
        <h2 className={styles.stepTitle}>And an email address?</h2>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={styles.input}
        />

        <div>
          <button
              onClick={onPrev}
              className={styles.prevButton}
          >
            Previous
          </button>
          <button
              onClick={handleNext}
              className={styles.nextButton}
              disabled={loading}
          >
            {loading ? 'Checking...' : 'Next Step'}
          </button>
        </div>
      </div>
  );
};

const AddressStep = ({ formData, setFormData, onNext, onPrev }) => {
  const [address, setAddress] = useState(formData.address || '');
  const [addressExtra, setAddressExtra] = useState(formData.addressExtra || '');
  const [country, setCountry] = useState(formData.country || '');
  const [city, setCity] = useState(formData.city || '');
  const [zipCode, setZipCode] = useState(formData.zipCode || '');
  const [error, setError] = useState('');

  // Country and city autocomplete
  const [countrySearch, setCountrySearch] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [filteredCountries, setFilteredCountries] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  const countryInputRef = useRef(null);
  const cityInputRef = useRef(null);

  // Filter countries based on search term
  useEffect(() => {
    if (countrySearch.trim() === '') {
      setFilteredCountries([]);
      return;
    }

    const filtered = countries.filter(c =>
        c.name.toLowerCase().includes(countrySearch.toLowerCase())
    ).slice(0, 10);

    setFilteredCountries(filtered);
  }, [countrySearch]);

  // Filter cities based on selected country and search term
  useEffect(() => {
    if (!country || citySearch.trim() === '') {
      setFilteredCities([]);
      return;
    }

    // Check if we have cities for this country
    const countryCities = cities[country] || [];

    if (countryCities.length === 0) {
      setFilteredCities([]);
      return;
    }

    const filtered = countryCities.filter(c =>
        c.toLowerCase().includes(citySearch.toLowerCase())
    ).slice(0, 10);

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

  // Format ZIP code
  const handleZipCodeChange = (e) => {
    // Allow only alphanumeric characters
    const value = e.target.value.replace(/[^a-zA-Z0-9]/g, '');
    setZipCode(value);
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
    // Reset error
    setError('');

    if (!address.trim()) {
      setError('Please enter your street address');
      return;
    }

    if (!city.trim()) {
      setError('Please enter your city');
      return;
    }

    if (!country.trim()) {
      setError('Please enter your country');
      return;
    }

    if (!zipCode.trim()) {
      setError('Please enter your ZIP/Postal code');
      return;
    }

    setFormData({
      ...formData,
      // Store current residence information
      address,
      addressExtra,
      city, // Current city of residence
      country, // Current country of residence
      zipCode
    });
    onNext();
  };

  return (
      <div>
        <h2 className={styles.stepTitle}>What is your current address?</h2>
        <p className={styles.stepSubtitle}>This is where you currently live (may be different from your birthplace)</p>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <input
            type="text"
            placeholder="Street Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={styles.input}
        />

        <input
            type="text"
            placeholder="Apartment, suite, unit, etc. (optional)"
            value={addressExtra}
            onChange={(e) => setAddressExtra(e.target.value)}
            className={styles.input}
        />

        <div className={styles.autocompleteContainer} ref={countryInputRef}>
          <input
              type="text"
              placeholder="Country of Residence"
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
              placeholder="City of Residence"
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

        <input
            type="text"
            placeholder="ZIP/Postal Code"
            value={zipCode}
            onChange={handleZipCodeChange}
            className={styles.input}
            maxLength="10"
        />

        <div>
          <button
              onClick={onPrev}
              className={styles.prevButton}
          >
            Previous
          </button>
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

const PhoneStep = ({ formData, setFormData, onNext, onPrev }) => {
  const [countryCode, setCountryCode] = useState(formData.countryCode || '+1');
  const [phone, setPhone] = useState(formData.phone || '');
  const [showCountryCodeDropdown, setShowCountryCodeDropdown] = useState(false);
  const [countryCodeSearch, setCountryCodeSearch] = useState('');
  const [filteredCountryCodes, setFilteredCountryCodes] = useState([]);
  const [error, setError] = useState('');

  const countryCodeRef = useRef(null);

  // Filter country codes based on search
  useEffect(() => {
    if (countryCodeSearch.trim() === '') {
      setFilteredCountryCodes(countries.slice(0, 10));
      return;
    }

    const filtered = countries.filter(country =>
        country.name.toLowerCase().includes(countryCodeSearch.toLowerCase()) ||
        country.phoneCode.includes(countryCodeSearch)
    ).slice(0, 10);

    setFilteredCountryCodes(filtered);
  }, [countryCodeSearch]);

  // Initialize filtered country codes
  useEffect(() => {
    setFilteredCountryCodes(countries.slice(0, 10));
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (countryCodeRef.current && !countryCodeRef.current.contains(event.target)) {
        setShowCountryCodeDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Format phone number as user types
  const handlePhoneChange = (e) => {
    // Remove any non-digit characters
    const digitsOnly = e.target.value.replace(/\D/g, '');
    setPhone(digitsOnly);
  };

  // Handle country code selection
  const handleCountryCodeSelect = (code) => {
    setCountryCode(code);
    setShowCountryCodeDropdown(false);
  };

  // Validate phone number
  const isValidPhone = (phoneNumber) => {
    // Basic validation: at least 7 digits
    return phoneNumber.length >= 7;
  };

  const handleNext = () => {
    if (!phone.trim()) {
      setError('Please enter your phone number');
      return;
    }

    if (!isValidPhone(phone)) {
      setError('Please enter a valid phone number (at least 7 digits)');
      return;
    }

    setFormData({...formData, phone, countryCode});
    onNext();
  };

  return (
      <div>
        <h2 className={styles.stepTitle}>And a mobile phone number?</h2>
        <p className={styles.stepSubtitle}>To secure your account</p>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <div className={styles.phoneInputContainer}>
          <div className={styles.countryCodeContainer} ref={countryCodeRef}>
            <button
                className={styles.countryCodeButton}
                onClick={() => setShowCountryCodeDropdown(!showCountryCodeDropdown)}
            >
              {countryCode}
            </button>

            {showCountryCodeDropdown && (
                <div className={styles.countryCodeDropdown}>
                  <input
                      type="text"
                      placeholder="Search country or code"
                      value={countryCodeSearch}
                      onChange={(e) => setCountryCodeSearch(e.target.value)}
                      className={styles.countryCodeSearch}
                      onClick={(e) => e.stopPropagation()}
                  />
                  <div className={styles.countryCodeList}>
                    {filteredCountryCodes.map((country, index) => (
                        <div
                            key={index}
                            className={styles.countryCodeItem}
                            onClick={() => handleCountryCodeSelect(country.phoneCode)}
                        >
                          <span>{country.name}</span>
                          <span>{country.phoneCode}</span>
                        </div>
                    ))}
                  </div>
                </div>
            )}
          </div>

          <input
              type="tel"
              placeholder="Phone Number"
              value={phone}
              onChange={handlePhoneChange}
              className={styles.phoneInput}
          />
        </div>

        <div className={styles.phoneFormatHint}>
          Example: {countryCode} 123 456 7890
        </div>

        <div>
          <button
              onClick={onPrev}
              className={styles.prevButton}
          >
            Previous
          </button>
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

const AddressVerificationStep = ({ formData, setFormData, onNext, onPrev }) => {
  const [verificationOption, setVerificationOption] = useState(formData.addressVerification || '');
  const [addressDocument, setAddressDocument] = useState(formData.addressDocument || null);
  const [previewUrl, setPreviewUrl] = useState(formData.addressDocumentPreview || '');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file type
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a valid file (JPEG, PNG, or PDF)');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5MB limit');
      return;
    }

    setError('');
    setAddressDocument(file);

    // Create preview URL for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      // For PDFs, just show an icon or text
      setPreviewUrl('pdf');
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleNext = () => {
    if (!verificationOption) {
      setError('Please select a verification option');
      return;
    }

    if (verificationOption === 'upload' && !addressDocument) {
      setError('Please upload a proof of address document');
      return;
    }

    setFormData({
      ...formData,
      addressVerification: verificationOption,
      addressDocument: verificationOption === 'upload' ? addressDocument : null,
      addressDocumentPreview: verificationOption === 'upload' ? previewUrl : ''
    });
    onNext();
  };

  const handleSkip = () => {
    setFormData({...formData, addressVerification: 'skipped', addressDocument: null, addressDocumentPreview: ''});
    onNext();
  };

  const selectOption = (option) => {
    setVerificationOption(option);
    setError('');
  };

  return (
      <div>
        <h2 className={styles.stepTitle}>Confirm your postal address</h2>
        <p className={styles.stepSubtitle}>In order to make your account valid, we need to verify your address</p>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <div className={styles.verificationOptionsContainer}>
          <button
              onClick={() => selectOption('upload')}
              className={`${styles.verificationOption} ${verificationOption === 'upload' ? styles.verificationOptionSelected : ''}`}
          >
            <div className={styles.verificationOptionTitle}>The fastest</div>
            <div className={styles.verificationOptionSubtitle}>Send proof of address</div>
            <div className={styles.verificationOptionDescription}>Your account will be valid quickly after</div>
          </button>

          <div className={styles.divider}>Or</div>

          <button
              onClick={() => selectOption('mail')}
              className={`${styles.verificationOption} ${verificationOption === 'mail' ? styles.verificationOptionSelected : ''}`}
          >
            <div className={styles.verificationOptionSubtitle}>Receive a code by mail</div>
            <div className={styles.verificationOptionDescription}>You will receive a code by postal mail under 7 days</div>
          </button>
        </div>

        {verificationOption === 'upload' && (
            <div className={styles.documentUploadSection}>
              <p>Please upload a proof of address document (utility bill, bank statement, etc.)</p>

              <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/jpeg,image/png,image/jpg,application/pdf"
                  style={{ display: 'none' }}
              />

              <button
                  onClick={triggerFileInput}
                  className={styles.uploadButton}
              >
                <FaUpload /> {addressDocument ? 'Change Document' : 'Upload Document'}
              </button>

              {previewUrl && (
                  <div className={styles.documentPreview}>
                    {previewUrl === 'pdf' ? (
                        <div className={styles.pdfPreview}>PDF Document Selected</div>
                    ) : (
                        <img src={previewUrl} alt="Address Document Preview" className={styles.imagePreview} />
                    )}
                    <div className={styles.documentInfo}>
                      <FaCheck className={styles.checkIcon} /> Document ready to upload
                    </div>
                  </div>
              )}
            </div>
        )}

        {verificationOption === 'mail' && (
            <div className={styles.mailVerificationInfo}>
              <p>We will send a verification code to the address you provided:</p>
              <div className={styles.addressSummary}>
                <p>{formData.address}</p>
                {formData.addressExtra && <p>{formData.addressExtra}</p>}
                <p>{formData.addressCity}, {formData.zipCode}</p>
                <p>{formData.addressCountry}</p>
              </div>
              <p>Please ensure this address is correct before proceeding.</p>
            </div>
        )}

        <div>
          <button
              onClick={onPrev}
              className={styles.prevButton}
          >
            Previous
          </button>
          <button
              onClick={handleNext}
              className={styles.nextButton}
              disabled={verificationOption === 'upload' && !addressDocument}
          >
            Next Step
          </button>

          <button
              onClick={handleSkip}
              className={styles.skipButton}
          >
            Do it later
          </button>
        </div>
      </div>
  );
};

const FinalStep = ({ formData, setFormData, onComplete, onPrev }) => {
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingAccepted, setMarketingAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // No need for this function anymore since we're storing the date in the correct format already

  const handleComplete = async () => {
    if (!termsAccepted) {
      alert('You must accept the terms and conditions to continue');
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare the final data for submission
      // Format data according to backend requirements

      // Extract names as an array of strings
      let namesList = [];
      if (formData.names && Array.isArray(formData.names)) {
        namesList = formData.names.map(name => name.value).filter(name => name && name.trim() !== '');
      } else if (formData.firstName) {
        namesList = [formData.firstName];
        if (formData.lastName) {
          namesList.push(formData.lastName);
        }
      }

      // Ensure we have at least one name
      if (namesList.length === 0) {
        namesList = ['User'];
      }

      console.log('Names list:', namesList);

      // Birth date should already be in the correct format (YYYY-MM-DD)
      const formattedBirthDate = formData.birthDate;

      // Create the final data object with exact field names expected by backend
      const finalData = {
        // Ensure names is a plain array of strings (not objects with 'value' property)
        names: namesList,

        // Email and password validation
        email: formData.email,
        password: formData.password,

        // Ensure birthDate is in the correct format (YYYY-MM-DD)
        // If it's already in that format, use it directly
        birthDate: formattedBirthDate,

        // Birthplace information (country and city)
        country: formData.country || '',
        city: formData.city || '',

        // Phone information - must match the required pattern
        phoneCountryCode: formData.countryCode || '+33',
        phoneNumber: formData.phone || '',

        // Address information - required fields
        addressLine1: formData.address || '',
        addressLine2: formData.addressExtra || '',
        zipCode: formData.zipCode || '',

        // Identity document - use values from the identity step
        identityDocumentType: formData.identityDocumentType || 'OTHER',
        identityDocumentNumber: formData.identityDocumentNumber || 'NOT_PROVIDED',
        identityDocumentImage: formData.identityDocumentImage || '',

        // Terms and marketing preferences
        termsAccepted: termsAccepted,
        marketingAccepted: marketingAccepted
      };

      // Ensure all required fields have at least empty string values instead of undefined/null
      Object.keys(finalData).forEach(key => {
        if (finalData[key] === undefined || finalData[key] === null) {
          if (key === 'birthDate') {
            // Leave birthDate as null if not provided
          } else if (key === 'names') {
            // Ensure names is always an array
            finalData[key] = ['User'];
          } else {
            // For other fields, use empty string
            finalData[key] = '';
          }
        }
      });

      // Log the data being sent to help with debugging
      console.log('Sending registration data:', JSON.stringify(finalData, null, 2));

      // Log each field individually for clarity
      console.log('--- Registration Data Fields ---');
      console.log('names:', finalData.names);
      console.log('email:', finalData.email);
      console.log('password:', finalData.password);
      console.log('birthDate:', finalData.birthDate);
      console.log('country:', finalData.country);
      console.log('city:', finalData.city);
      console.log('phoneCountryCode:', finalData.phoneCountryCode);
      console.log('phoneNumber:', finalData.phoneNumber);
      console.log('addressLine1:', finalData.addressLine1);
      console.log('addressLine2:', finalData.addressLine2);
      console.log('zipCode:', finalData.zipCode);
      console.log('identityDocumentType:', finalData.identityDocumentType);
      console.log('identityDocumentNumber:', finalData.identityDocumentNumber);
      console.log('identityDocumentImage:', finalData.identityDocumentImage ? 'Present (not shown)' : 'Missing');
      console.log('termsAccepted:', finalData.termsAccepted);
      console.log('marketingAccepted:', finalData.marketingAccepted);

      // Call the registration API
      const result = await registerUser(finalData);
      console.log('Registration successful:', result);

      // Complete the registration process
      onComplete();
    } catch (error) {
      console.error('Registration failed:', error);

      // Provide more detailed error information
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
        console.error('Error response headers:', error.response.headers);

        let errorMessage = 'Registration failed: ';
        if (error.response.data && error.response.data.message) {
          errorMessage += error.response.data.message;
        } else if (error.response.status === 400) {
          errorMessage += 'Invalid registration data. Please check your information.';
        } else if (error.response.status === 409) {
          errorMessage += 'A user with this email or username already exists.';
        } else {
          errorMessage += 'Server error. Please try again later.';
        }

        alert(errorMessage);
      } else if (error.request) {
        // The request was made but no response was received
        console.error('Error request:', error.request);
        alert('No response from server. Please check your internet connection and try again.');
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error('Error message:', error.message);
        alert('Error: ' + error.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
      <div>
        <h2 className={styles.stepTitle}>Last step before joining the FootLiveTrack community</h2>

        <div>
          <div className={styles.checkbox}>
            <label className={styles.checkboxLabel}>
              I certify being aged of 18 or more. I have read and accepted the General Conditions of Use and the Privacy Policy
            </label>
            <div>
              <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={() => setTermsAccepted(!termsAccepted)}
                  className={styles.checkboxInput}
              />
            </div>
          </div>

          <div className={styles.checkbox}>
            <label className={styles.checkboxLabel}>
              I accept to receive the special offers and information from FootLiveTrack
            </label>
            <div>
              <input
                  type="checkbox"
                  checked={marketingAccepted}
                  onChange={() => setMarketingAccepted(!marketingAccepted)}
                  className={styles.checkboxInput}
              />
            </div>
          </div>
        </div>

        <p className={styles.legalText}>
          By creating your account, we inform you that we will be in the obligation of treating your data, in order to realise daily controls to fight against fraud, the whitening of money and the terrorism financement, and to conform to our obligations in subject of responsible gambling. For more information on your rights and the use of your data you can consult the Privacy Policy
        </p>

        <div className={styles.promoSection}>
          <p className={styles.promoTitle}>Not yet added:</p>
          <div>
            <div className={styles.promoOption}>
              <span>I have a promo code or sponsor</span>
              <span>›</span>
            </div>
            <div>I have a sponsor</div>
            <div>I have a promo code</div>
          </div>
        </div>

        <div className={styles.ageVerification}>
          <div className={styles.ageIcon}>
            <span className={styles.ageText}>18</span>
          </div>
        </div>

        <button
            onClick={handleComplete}
            className={styles.createButton}
            disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating Account...' : 'Create Account'}
        </button>
      </div>
  );
};

// Main Registration Wizard Component
const RegistrationWizard = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({});

  // Define all steps
  const steps = [
    { name: 'Welcome', component: WelcomeStep },
    { name: 'First Name', component: NameStep },
    { name: 'Last Name', component: FamilyNameStep },
    { name: 'Birth Date', component: BirthDateStep },
    { name: 'Birthplace', component: BirthplaceStep },
    { name: 'Identity', component: IdentityStep },
    { name: 'Username', component: UsernameStep },
    { name: 'Password', component: PasswordStep },
    { name: 'Email', component: EmailStep },
    { name: 'Address', component: AddressStep },
    { name: 'Phone', component: PhoneStep },
    { name: 'Address Verification', component: AddressVerificationStep },
    { name: 'Final', component: FinalStep },
  ];

  const goToNextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      window.scrollTo(0, 0);
    }
  };

  const goToPrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      window.scrollTo(0, 0);
    }
  };

  const handleComplete = () => {
    // Registration complete, redirect to login
    alert('Registration successful! Please check your email to verify your account.');
    navigate('/login');
  };

  // Calculate progress percentage
  const progressPercentage = ((currentStep + 1) / steps.length) * 100;

  // Get current step component
  const CurrentStepComponent = steps[currentStep].component;

  return (
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          {currentStep > 0 ? (
              <button
                  onClick={goToPrevStep}
                  className={styles.backButton}
              >
                <FaArrowLeft />
              </button>
          ) : (
              <Link to="/login" className={styles.loginButton}>
                Log In
              </Link>
          )}

          {/* Progress bar */}
          <div className={styles.progressContainer}>
            <div
                className={styles.progressBar}
                style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>

          <button
              onClick={() => navigate('/')}
              className={styles.quitButton}
          >
            Quit
          </button>
        </div>

        {/* Main content */}
        <div className={styles.content}>
          <CurrentStepComponent
              formData={formData}
              setFormData={setFormData}
              onNext={goToNextStep}
              onPrev={goToPrevStep}
              onComplete={handleComplete}
          />
        </div>
      </div>
  );
};

export default RegistrationWizard;
