import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styles from './RegistrationWizard.module.css';
import { 
  FaEye, 
  FaEyeSlash, 
  FaPlus, 
  FaMinus, 
  FaUpload, 
  FaCheck, 
  FaTimes,
  FaArrowLeft,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaIdCard,
  FaLock
} from 'react-icons/fa';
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

// Combined step 1: Personal Information (Names, Gender, Birth Date, Birthplace)
const PersonalInfoStep = ({ formData, setFormData, onNext, onPrev }) => {
  // State for names
  const [names, setNames] = useState(formData.names || [{ value: formData.firstName || '', placeholder: '1st Name' }]);
  const [familyName, setFamilyName] = useState(formData.familyName || '');
  
  // State for birth date
  const [birthDate, setBirthDate] = useState(formData.birthDate || '');
  const [birthDateError, setBirthDateError] = useState('');
  
  // State for birthplace
  const [birthCountry, setBirthCountry] = useState(formData.birthCountry || '');
  const [birthCity, setBirthCity] = useState(formData.birthCity || '');
  const [filteredCountries, setFilteredCountries] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  
  // Refs for dropdowns
  const countryDropdownRef = useRef(null);
  const cityDropdownRef = useRef(null);
  
  // State for errors
  const [nameError, setNameError] = useState('');
  const [familyNameError, setFamilyNameError] = useState('');
  const [birthplaceError, setBirthplaceError] = useState('');
  
  // Handle outside clicks for dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target)) {
        setShowCountryDropdown(false);
      }
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(event.target)) {
        setShowCityDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Name functions
  const handleNameChange = (index, value) => {
    const newNames = [...names];
    newNames[index].value = value;
    setNames(newNames);
    setNameError('');
  };

  const addNameField = () => {
    if (names.length >= 5) {
      setNameError('Maximum 5 names allowed');
      return;
    }
    setNameError('');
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
      setNameError('At least one name is required');
      return;
    }
    setNameError('');
    const newNames = [...names];
    newNames.splice(index, 1);
    setNames(newNames);
  };

  // Birth date functions
  const handleDateChange = (e) => {
    const input = e.target.value.replace(/\D/g, '');
    let formattedDate = '';
    
    if (input.length > 0) {
      // Format as DD
      formattedDate = input.substring(0, 2);
      
      if (input.length > 2) {
        // Format as DD/MM
        formattedDate = `${formattedDate}/${input.substring(2, 4)}`;
        
        if (input.length > 4) {
          // Format as DD/MM/YYYY
          formattedDate = `${formattedDate}/${input.substring(4, 8)}`;
        }
      }
    }
    
    setBirthDate(formattedDate);
    setBirthDateError('');
  };

  const isValidDate = (dateString) => {
    // Check format
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
      setBirthDateError('Date must be in DD/MM/YYYY format');
      return false;
    }
    
    // Parse date parts
    const parts = dateString.split('/');
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    
    // Check ranges
    if (year < 1900 || year > new Date().getFullYear()) {
      setBirthDateError('Invalid year');
      return false;
    }
    if (month < 1 || month > 12) {
      setBirthDateError('Invalid month');
      return false;
    }
    
    // Check days in month
    const daysInMonth = new Date(year, month, 0).getDate();
    if (day < 1 || day > daysInMonth) {
      setBirthDateError(`Invalid day for ${month}/${year}`);
      return false;
    }
    
    // Check if user is at least 18 years old
    const birthDate = new Date(year, month - 1, day);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (age < 18 || (age === 18 && monthDiff < 0) || 
        (age === 18 && monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      setBirthDateError('You must be at least 18 years old');
      return false;
    }
    
    return true;
  };

  // Birthplace functions
  const handleCountryChange = (e) => {
    const value = e.target.value;
    setBirthCountry(value);
    setBirthplaceError('');
    
    if (value.length > 0) {
      const filtered = countries.filter(country => {
        // Check if country is an object with name property or a string
        const countryName = typeof country === 'object' && country !== null ? country.name : country;
        return countryName && countryName.toLowerCase().includes(value.toLowerCase());
      }).slice(0, 5);
      setFilteredCountries(filtered);
      setShowCountryDropdown(true);
    } else {
      setFilteredCountries([]);
      setShowCountryDropdown(false);
    }
  };

  const handleCountrySelect = (selectedCountry) => {
    // If selectedCountry is an object, extract the name
    const countryName = typeof selectedCountry === 'object' && selectedCountry !== null ? 
      selectedCountry.name : selectedCountry;
    
    setBirthCountry(countryName);
    setShowCountryDropdown(false);
    
    // Reset city when country changes
    setBirthCity('');
    setFilteredCities([]);
    
    // Filter cities for the selected country
    if (cities[countryName]) {
      setFilteredCities(cities[countryName].slice(0, 5));
    }
  };

  const handleCityChange = (e) => {
    const value = e.target.value;
    setBirthCity(value);
    setBirthplaceError('');
    
    if (birthCountry && cities[birthCountry] && value.length > 0) {
      const filtered = cities[birthCountry].filter(city => {
        // Check if city is an object with name property or a string
        const cityName = typeof city === 'object' && city !== null ? city.name : city;
        return cityName && cityName.toLowerCase().includes(value.toLowerCase());
      }).slice(0, 5);
      setFilteredCities(filtered);
      setShowCityDropdown(true);
    } else {
      setFilteredCities([]);
      setShowCityDropdown(false);
    }
  };

  const handleCitySelect = (selectedCity) => {
    // If selectedCity is an object, extract the name
    const cityName = typeof selectedCity === 'object' && selectedCity !== null ? 
      selectedCity.name : selectedCity;
    
    setBirthCity(cityName);
    setShowCityDropdown(false);
  };

  // Validation and next step
  const handleNext = () => {
    let isValid = true;
    
    // Validate names
    if (!names[0].value.trim()) {
      setNameError('Please enter at least your first name');
      isValid = false;
    }
    
    // Validate each name has at least 2 characters
    for (let i = 0; i < names.length; i++) {
      const name = names[i].value.trim();
      if (name !== '' && name.length < 2) {
        setNameError(`Each name must be at least 2 characters long (${names[i].placeholder} is too short)`);
        isValid = false;
        break;
      }
    }
    
    // Validate family name
    if (!familyName.trim()) {
      setFamilyNameError('Family name is required');
      isValid = false;
    } else if (familyName.trim().length < 2) {
      setFamilyNameError('Family name must be at least 2 characters long');
      isValid = false;
    }
    
    // Validate birth date
    if (!birthDate) {
      setBirthDateError('Birth date is required');
      isValid = false;
    } else if (!isValidDate(birthDate)) {
      // isValidDate sets its own error message
      isValid = false;
    }
    
    // Validate birthplace
    if (!birthCountry) {
      setBirthplaceError('Birth country is required');
      isValid = false;
    } else if (!birthCity) {
      setBirthplaceError('Birth city is required');
      isValid = false;
    }
    
    if (isValid) {
      // Filter out empty names
      const validNames = names.filter(name => name.value.trim() !== '');
      
      // Update form data
      setFormData({
        ...formData, 
        names: validNames, 
        firstName: validNames[0].value,
        familyName,
        birthDate,
        birthCountry,
        birthCity,
        gender: formData.gender || 'Mister' // Default to Mister if not set
      });
      
      onNext();
    }
  };

  return (
    <div className={styles.step}>
      <h2 className={styles.stepTitle}>Personal Information</h2>
      
      {/* Names Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Your Legal Names</h3>
        <p className={styles.stepSubtitle}>Write the information as written in your identity card</p>
        
        {nameError && <div className={styles.errorMessage}>{nameError}</div>}
        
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
            className={styles.addNameButton}
          >
            <FaPlus /> Add another name
          </button>
        )}
        
        <div className={styles.inputGroup}>
          <label className={styles.label}>Family Name</label>
          {familyNameError && <div className={styles.errorMessage}>{familyNameError}</div>}
          <input
            type="text"
            placeholder="Family Name"
            value={familyName}
            onChange={(e) => {
              setFamilyName(e.target.value);
              setFamilyNameError('');
            }}
            className={styles.input}
          />
        </div>
      </div>
      
      {/* Birth Date Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Birth Date</h3>
        <p className={styles.stepSubtitle}>Enter your date of birth</p>
        
        {birthDateError && <div className={styles.errorMessage}>{birthDateError}</div>}
        
        <div className={styles.inputGroup}>
          <input
            type="text"
            placeholder="DD/MM/YYYY"
            value={birthDate}
            onChange={handleDateChange}
            className={styles.input}
            maxLength={10}
          />
        </div>
      </div>
      
      {/* Birthplace Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Birthplace</h3>
        <p className={styles.stepSubtitle}>Enter your place of birth</p>
        
        {birthplaceError && <div className={styles.errorMessage}>{birthplaceError}</div>}
        
        <div className={styles.inputGroup}>
          <label className={styles.label}>Country of Birth</label>
          <div className={styles.dropdownContainer} ref={countryDropdownRef}>
            <input
              type="text"
              placeholder="Country"
              value={birthCountry}
              onChange={handleCountryChange}
              onClick={() => birthCountry && setShowCountryDropdown(true)}
              className={styles.input}
            />
            {showCountryDropdown && filteredCountries.length > 0 && (
              <div className={styles.dropdown}>
                {filteredCountries.map((country, index) => (
                  <div
                    key={index}
                    className={styles.dropdownItem}
                    onClick={() => handleCountrySelect(country)}
                  >
                    {typeof country === 'object' && country !== null ? country.name : country}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <div className={styles.inputGroup}>
          <label className={styles.label}>City of Birth</label>
          <div className={styles.dropdownContainer} ref={cityDropdownRef}>
            <input
              type="text"
              placeholder="City"
              value={birthCity}
              onChange={handleCityChange}
              onClick={() => birthCity && setShowCityDropdown(true)}
              className={styles.input}
              disabled={!birthCountry}
            />
            {showCityDropdown && filteredCities.length > 0 && (
              <div className={styles.dropdown}>
                {filteredCities.map((city, index) => (
                  <div
                    key={index}
                    className={styles.dropdownItem}
                    onClick={() => handleCitySelect(city)}
                  >
                    {typeof city === 'object' && city !== null ? city.name : city}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      
      <button
        onClick={handleNext}
        className={styles.nextButton}
      >
        Continue
      </button>
    </div>
  );
};

// Combined step 2: Account Details (Username, Password, Identity Document)
const AccountDetailsStep = ({ formData, setFormData, onNext, onPrev }) => {
  // State for username
  const [username, setUsername] = useState(formData.username || '');
  const [usernameError, setUsernameError] = useState('');
  
  // State for password
  const [password, setPassword] = useState(formData.password || '');
  const [confirmPassword, setConfirmPassword] = useState(formData.confirmPassword || '');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  
  // State for identity document
  const [identityDocument, setIdentityDocument] = useState(formData.identityDocument || null);
  const [documentPreview, setDocumentPreview] = useState(formData.documentPreview || null);
  const [documentError, setDocumentError] = useState('');
  
  // Ref for file input
  const fileInputRef = useRef(null);
  
  // Calculate password strength
  const calculateStrength = (pass) => {
    try {
      // If pass is undefined or null, return 0 to prevent errors
      if (!pass) {
        setPasswordStrength(0);
        return 0;
      }
      
      let strength = 0;
      
      if (pass.length >= 8) strength += 1;
      if (/[A-Z]/.test(pass)) strength += 1;
      if (/[a-z]/.test(pass)) strength += 1;
      if (/[0-9]/.test(pass)) strength += 1;
      if (/[^A-Za-z0-9]/.test(pass)) strength += 1;
      
      setPasswordStrength(strength);
      return strength;
    } catch (error) {
      console.error('Error calculating password strength:', error);
      setPasswordStrength(0);
      return 0;
    }
  };
  
  // Handle password change
  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    setPasswordError('');
    
    // Always calculate strength, even when password is empty
    const strength = calculateStrength(newPassword);
    
    if (newPassword && strength < 3) {
      setPasswordError('Password is too weak. Include uppercase, lowercase, numbers, and special characters.');
    }
    
    // Check if confirm password matches
    if (confirmPassword && newPassword !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match');
    } else {
      setConfirmPasswordError('');
    }
  };
  
  // Handle confirm password change
  const handleConfirmPasswordChange = (e) => {
    const newConfirmPassword = e.target.value;
    setConfirmPassword(newConfirmPassword);
    
    if (newConfirmPassword !== password) {
      setConfirmPasswordError('Passwords do not match');
    } else {
      setConfirmPasswordError('');
    }
  };
  
  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setDocumentError('File size exceeds 5MB limit');
      return;
    }
    
    // Check file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setDocumentError('Only JPG, PNG, and PDF files are allowed');
      return;
    }
    
    setIdentityDocument(file);
    setDocumentError('');
    
    // Create preview for image files
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setDocumentPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      // For PDF, just show an icon or text
      setDocumentPreview('pdf-preview');
    }
  };
  
  // Trigger file input
  const triggerFileInput = () => {
    fileInputRef.current.click();
  };
  
  // Skip document upload
  const handleSkip = () => {
    // Update form data without document
    setFormData({
      ...formData,
      username,
      password,
      confirmPassword
    });
    onNext();
  };
  
  // Validation and next step
  const handleNext = () => {
    let isValid = true;
    
    // Validate username
    if (!username.trim()) {
      setUsernameError('Username is required');
      isValid = false;
    } else if (username.trim().length < 3) {
      setUsernameError('Username must be at least 3 characters long');
      isValid = false;
    }
    
    // Validate password
    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters long');
      isValid = false;
    } else if (calculateStrength(password) < 3) {
      setPasswordError('Password is too weak. Include uppercase, lowercase, numbers, and special characters.');
      isValid = false;
    }
    
    // Validate confirm password
    if (!confirmPassword) {
      setConfirmPasswordError('Please confirm your password');
      isValid = false;
    } else if (confirmPassword !== password) {
      setConfirmPasswordError('Passwords do not match');
      isValid = false;
    }
    
    // Identity document is optional, but validate if provided
    if (identityDocument && documentError) {
      isValid = false;
    }
    
    if (isValid) {
      // Update form data
      setFormData({
        ...formData,
        username,
        password,
        confirmPassword,
        identityDocument,
        documentPreview
      });
      
      onNext();
    }
  };
  
  return (
    <div className={styles.step}>
      <h2 className={styles.stepTitle}>Account Details</h2>
      
      {/* Username Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Choose a Username</h3>
        <p className={styles.stepSubtitle}>This will be your public identity on FootLiveTrack</p>
        
        {usernameError && <div className={styles.errorMessage}>{usernameError}</div>}
        
        <div className={styles.inputGroup}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setUsernameError('');
            }}
            className={styles.input}
          />
        </div>
      </div>
      
      {/* Password Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Create a Strong Password</h3>
        <p className={styles.stepSubtitle}>Your password must be at least 8 characters long and include a mix of letters, numbers, and symbols</p>
        
        {passwordError && <div className={styles.errorMessage}>{passwordError}</div>}
        
        <div className={styles.passwordInputContainer}>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={handlePasswordChange}
            className={styles.input}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className={styles.passwordToggle}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </button>
        </div>
        
        {/* Password strength indicator */}
        {password && (
          <div className={styles.passwordStrengthContainer}>
            <div className={styles.passwordStrengthText}>
              Password strength: 
              {passwordStrength === 0 && <span className={styles.strengthWeak}>Very Weak</span>}
              {passwordStrength === 1 && <span className={styles.strengthWeak}>Weak</span>}
              {passwordStrength === 2 && <span className={styles.strengthMedium}>Medium</span>}
              {passwordStrength === 3 && <span className={styles.strengthGood}>Good</span>}
              {passwordStrength === 4 && <span className={styles.strengthStrong}>Strong</span>}
              {passwordStrength === 5 && <span className={styles.strengthVeryStrong}>Very Strong</span>}
            </div>
            <div className={styles.strengthBarContainer}>
              <div 
                className={styles.strengthBar} 
                style={{ width: `${(passwordStrength / 5) * 100}%`, backgroundColor: 
                  passwordStrength <= 1 ? '#ff4d4d' : 
                  passwordStrength === 2 ? '#ffaa00' : 
                  passwordStrength === 3 ? '#ffff00' : 
                  passwordStrength === 4 ? '#00cc00' : 
                  '#00ff00' 
                }}
              ></div>
            </div>
            
            {/* Password validation checklist with ticks */}
            <div className={styles.passwordChecklist}>
              <div className={`${styles.passwordCheckItem} ${password.length >= 8 ? styles.valid : ''}`}>
                {password.length >= 8 ? 
                  <FaCheck className={styles.checkIcon} /> : 
                  <FaTimes className={styles.timesIcon} />}
                At least 8 characters
              </div>
              <div className={`${styles.passwordCheckItem} ${/[A-Z]/.test(password) ? styles.valid : ''}`}>
                {/[A-Z]/.test(password) ? 
                  <FaCheck className={styles.checkIcon} /> : 
                  <FaTimes className={styles.timesIcon} />}
                Contains uppercase letter
              </div>
              <div className={`${styles.passwordCheckItem} ${/[a-z]/.test(password) ? styles.valid : ''}`}>
                {/[a-z]/.test(password) ? 
                  <FaCheck className={styles.checkIcon} /> : 
                  <FaTimes className={styles.timesIcon} />}
                Contains lowercase letter
              </div>
              <div className={`${styles.passwordCheckItem} ${/[0-9]/.test(password) ? styles.valid : ''}`}>
                {/[0-9]/.test(password) ? 
                  <FaCheck className={styles.checkIcon} /> : 
                  <FaTimes className={styles.timesIcon} />}
                Contains number
              </div>
              <div className={`${styles.passwordCheckItem} ${/[^A-Za-z0-9]/.test(password) ? styles.valid : ''}`}>
                {/[^A-Za-z0-9]/.test(password) ? 
                  <FaCheck className={styles.checkIcon} /> : 
                  <FaTimes className={styles.timesIcon} />}
                Contains special character
              </div>
            </div>
          </div>
        )}
        
        {confirmPasswordError && <div className={styles.errorMessage}>{confirmPasswordError}</div>}
        
        <div className={styles.passwordInputContainer}>
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={handleConfirmPasswordChange}
            className={styles.input}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className={styles.passwordToggle}
            aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
          >
            {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
          </button>
        </div>
      </div>
      
      {/* Identity Document Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Identity Verification (Optional)</h3>
        <p className={styles.stepSubtitle}>Upload a photo of your ID card, passport, or driver's license</p>
        
        {documentError && <div className={styles.errorMessage}>{documentError}</div>}
        
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/jpeg,image/png,image/jpg,application/pdf"
          style={{ display: 'none' }}
        />
        
        <div className={styles.uploadContainer}>
          {documentPreview ? (
            <div className={styles.previewContainer}>
              {documentPreview === 'pdf-preview' ? (
                <div className={styles.pdfPreview}>PDF Document</div>
              ) : (
                <img src={documentPreview} alt="ID Preview" className={styles.documentPreview} />
              )}
              <button
                type="button"
                onClick={triggerFileInput}
                className={styles.changeButton}
              >
                Change Document
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={triggerFileInput}
              className={styles.uploadButton}
            >
              <FaUpload className={styles.uploadIcon} />
              <span>Upload Document</span>
            </button>
          )}
        </div>
        
        <p className={styles.documentNote}>
          Supported formats: JPG, PNG, PDF (max 5MB)
        </p>
      </div>
      
      <div className={styles.buttonContainer}>
        <button
          onClick={handleNext}
          className={styles.nextButton}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

// Combined step 3: Contact Information (Email, Address, Phone, Address Verification)
const ContactInfoStep = ({ formData, setFormData, onNext, onPrev }) => {
  // State for email
  const [email, setEmail] = useState(formData.email || '');
  const [emailError, setEmailError] = useState('');
  const [emailExists, setEmailExists] = useState(false);
  
  // State for address
  const [address, setAddress] = useState(formData.address || '');
  const [addressCountry, setAddressCountry] = useState(formData.addressCountry || '');
  const [addressCity, setAddressCity] = useState(formData.addressCity || '');
  const [zipCode, setZipCode] = useState(formData.zipCode || '');
  const [filteredAddressCountries, setFilteredAddressCountries] = useState([]);
  const [filteredAddressCities, setFilteredAddressCities] = useState([]);
  const [showAddressCountryDropdown, setShowAddressCountryDropdown] = useState(false);
  const [showAddressCityDropdown, setShowAddressCityDropdown] = useState(false);
  const [addressError, setAddressError] = useState('');
  
  // State for phone
  const [phoneCountryCode, setPhoneCountryCode] = useState(formData.phoneCountryCode || '+1');
  const [phoneNumber, setPhoneNumber] = useState(formData.phoneNumber || '');
  const [showCountryCodeDropdown, setShowCountryCodeDropdown] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  
  // State for address verification
  const [addressDocument, setAddressDocument] = useState(formData.addressDocument || null);
  const [addressDocumentPreview, setAddressDocumentPreview] = useState(formData.addressDocumentPreview || null);
  const [addressDocumentError, setAddressDocumentError] = useState('');
  const [verificationOption, setVerificationOption] = useState(formData.verificationOption || '');
  
  // Refs for dropdowns
  const addressCountryDropdownRef = useRef(null);
  const addressCityDropdownRef = useRef(null);
  const countryCodeDropdownRef = useRef(null);
  const addressFileInputRef = useRef(null);
  
  // Country codes for phone
  const countryCodes = [
    { code: '+1', country: 'USA/Canada' },
    { code: '+44', country: 'UK' },
    { code: '+33', country: 'France' },
    { code: '+49', country: 'Germany' },
    { code: '+34', country: 'Spain' },
    { code: '+39', country: 'Italy' },
    { code: '+31', country: 'Netherlands' },
    { code: '+351', country: 'Portugal' },
    { code: '+41', country: 'Switzerland' },
    { code: '+32', country: 'Belgium' },
  ];
  
  // Handle outside clicks for dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (addressCountryDropdownRef.current && !addressCountryDropdownRef.current.contains(event.target)) {
        setShowAddressCountryDropdown(false);
      }
      if (addressCityDropdownRef.current && !addressCityDropdownRef.current.contains(event.target)) {
        setShowAddressCityDropdown(false);
      }
      if (countryCodeDropdownRef.current && !countryCodeDropdownRef.current.contains(event.target)) {
        setShowCountryCodeDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  // Email validation
  const isValidEmail = (email) => {
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
  };
  
  // Check if email exists
  const checkEmail = async () => {
    if (!isValidEmail(email)) return;
    
    try {
      const exists = await checkEmailExists(email);
      setEmailExists(exists);
      if (exists) {
        setEmailError('This email is already registered');
      }
    } catch (error) {
      console.error('Error checking email:', error);
    }
  };
  
  // Address country functions
  const handleAddressCountryChange = (e) => {
    const value = e.target.value;
    setAddressCountry(value);
    setAddressError('');
    
    if (value.length > 0) {
      const filtered = countries.filter(country => {
        const countryName = typeof country === 'object' && country !== null ? country.name : country;
        return countryName && countryName.toLowerCase().includes(value.toLowerCase());
      }).slice(0, 5);
      setFilteredAddressCountries(filtered);
      setShowAddressCountryDropdown(true);
    } else {
      setFilteredAddressCountries([]);
      setShowAddressCountryDropdown(false);
    }
  };

  const handleAddressCountrySelect = (selectedCountry) => {
    // If selectedCountry is an object, extract the name
    const countryName = typeof selectedCountry === 'object' && selectedCountry !== null ? 
      selectedCountry.name : selectedCountry;
    
    setAddressCountry(countryName);
    setShowAddressCountryDropdown(false);
    
    // Reset city when country changes
    setAddressCity('');
    setFilteredAddressCities([]);
    
    // Filter cities for the selected country
    if (cities[countryName]) {
      setFilteredAddressCities(cities[countryName].slice(0, 5));
    }
  };

  // Address city functions
  const handleAddressCityChange = (e) => {
    const value = e.target.value;
    setAddressCity(value);
    setAddressError('');
    
    if (addressCountry && cities[addressCountry] && value.length > 0) {
      const filtered = cities[addressCountry].filter(city => {
        const cityName = typeof city === 'object' && city !== null ? city.name : city;
        return cityName && cityName.toLowerCase().includes(value.toLowerCase());
      }).slice(0, 5);
      setFilteredAddressCities(filtered);
      setShowAddressCityDropdown(true);
    } else {
      setFilteredAddressCities([]);
      setShowAddressCityDropdown(false);
    }
  };

  const handleAddressCitySelect = (selectedCity) => {
    // If selectedCity is an object, extract the name
    const cityName = typeof selectedCity === 'object' && selectedCity !== null ? 
      selectedCity.name : selectedCity;
    
    setAddressCity(cityName);
    setShowAddressCityDropdown(false);
  };
  
  // ZIP code formatting
  const handleZipCodeChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setZipCode(value);
  };
  
  // Phone functions
  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setPhoneNumber(value);
    setPhoneError('');
  };
  
  const handleCountryCodeSelect = (code) => {
    setPhoneCountryCode(code);
    setShowCountryCodeDropdown(false);
  };
  
  const isValidPhone = (phoneNumber) => {
    return phoneNumber.length >= 8 && phoneNumber.length <= 15;
  };
  
  // Address verification document functions
  const handleAddressFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setAddressDocumentError('File size exceeds 5MB limit');
      return;
    }
    
    // Check file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setAddressDocumentError('Only JPG, PNG, and PDF files are allowed');
      return;
    }
    
    setAddressDocument(file);
    setAddressDocumentError('');
    
    // Create preview for image files
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAddressDocumentPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      // For PDF, just show an icon or text
      setAddressDocumentPreview('pdf-preview');
    }
  };
  
  const triggerAddressFileInput = () => {
    addressFileInputRef.current.click();
  };
  
  const selectVerificationOption = (option) => {
    setVerificationOption(option);
  };
  
  // Validation and next step
  const handleNext = () => {
    let isValid = true;
    
    // Validate email
    if (!email.trim()) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!isValidEmail(email)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    } else if (emailExists) {
      setEmailError('This email is already registered');
      isValid = false;
    }
    
    // Validate address
    if (!address.trim()) {
      setAddressError('Address is required');
      isValid = false;
    }
    
    if (!addressCountry) {
      setAddressError('Country is required');
      isValid = false;
    }
    
    if (!addressCity) {
      setAddressError('City is required');
      isValid = false;
    }
    
    if (!zipCode) {
      setAddressError('ZIP/Postal code is required');
      isValid = false;
    }
    
    // Validate phone
    if (!phoneNumber) {
      setPhoneError('Phone number is required');
      isValid = false;
    } else if (!isValidPhone(phoneNumber)) {
      setPhoneError('Please enter a valid phone number (8-15 digits)');
      isValid = false;
    }
    
    // Address document is optional, but validate if provided
    if (addressDocument && addressDocumentError) {
      isValid = false;
    }
    
    if (isValid) {
      // Update form data
      setFormData({
        ...formData,
        email,
        address,
        addressCountry,
        addressCity,
        zipCode,
        phoneCountryCode,
        phoneNumber,
        addressDocument,
        addressDocumentPreview,
        verificationOption
      });
      
      onNext();
    }
  };
  
  return (
    <div className={styles.step}>
      <h2 className={styles.stepTitle}>Contact Information</h2>
      
      {/* Email Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Email Address</h3>
        <p className={styles.stepSubtitle}>We'll send a verification link to this email</p>
        
        {emailError && <div className={styles.errorMessage}>{emailError}</div>}
        
        <div className={styles.inputGroup}>
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError('');
              setEmailExists(false);
            }}
            onBlur={checkEmail}
            className={styles.input}
          />
        </div>
      </div>
      
      {/* Address Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Residential Address</h3>
        <p className={styles.stepSubtitle}>Enter your current residential address</p>
        
        {addressError && <div className={styles.errorMessage}>{addressError}</div>}
        
        <div className={styles.inputGroup}>
          <label className={styles.label}>Street Address</label>
          <input
            type="text"
            placeholder="Street Address"
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              setAddressError('');
            }}
            className={styles.input}
          />
        </div>
        
        <div className={styles.inputGroup}>
          <label className={styles.label}>Country</label>
          <div className={styles.dropdownContainer} ref={addressCountryDropdownRef}>
            <input
              type="text"
              placeholder="Country"
              value={addressCountry}
              onChange={handleAddressCountryChange}
              onClick={() => addressCountry && setShowAddressCountryDropdown(true)}
              className={styles.input}
            />
            {showAddressCountryDropdown && filteredAddressCountries.length > 0 && (
              <div className={styles.dropdown}>
                {filteredAddressCountries.map((country, index) => (
                  <div
                    key={index}
                    className={styles.dropdownItem}
                    onClick={() => handleAddressCountrySelect(country)}
                  >
                    {typeof country === 'object' && country !== null ? country.name : country}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <div className={styles.inputGroup}>
          <label className={styles.label}>City</label>
          <div className={styles.dropdownContainer} ref={addressCityDropdownRef}>
            <input
              type="text"
              placeholder="City"
              value={addressCity}
              onChange={handleAddressCityChange}
              onClick={() => addressCity && setShowAddressCityDropdown(true)}
              className={styles.input}
              disabled={!addressCountry}
            />
            {showAddressCityDropdown && filteredAddressCities.length > 0 && (
              <div className={styles.dropdown}>
                {filteredAddressCities.map((city, index) => (
                  <div
                    key={index}
                    className={styles.dropdownItem}
                    onClick={() => handleAddressCitySelect(city)}
                  >
                    {typeof city === 'object' && city !== null ? city.name : city}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <div className={styles.inputGroup}>
          <label className={styles.label}>ZIP/Postal Code</label>
          <input
            type="text"
            placeholder="ZIP/Postal Code"
            value={zipCode}
            onChange={handleZipCodeChange}
            className={styles.input}
            maxLength={10}
          />
        </div>
      </div>
      
      {/* Phone Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Phone Number</h3>
        <p className={styles.stepSubtitle}>We'll use this for account verification and notifications</p>
        
        {phoneError && <div className={styles.errorMessage}>{phoneError}</div>}
        
        <div className={styles.phoneInputContainer}>
          <div className={styles.countryCodeContainer} ref={countryCodeDropdownRef}>
            <button
              type="button"
              className={styles.countryCodeButton}
              onClick={() => setShowCountryCodeDropdown(!showCountryCodeDropdown)}
            >
              {phoneCountryCode}
            </button>
            {showCountryCodeDropdown && (
              <div className={styles.countryCodeDropdown}>
                {countryCodes.map((item, index) => (
                  <div
                    key={index}
                    className={styles.countryCodeItem}
                    onClick={() => handleCountryCodeSelect(item.code)}
                  >
                    <span>{item.code}</span>
                    <span className={styles.countryName}>{item.country}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <input
            type="text"
            placeholder="Phone Number"
            value={phoneNumber}
            onChange={handlePhoneChange}
            className={styles.phoneInput}
            maxLength={15}
          />
        </div>
      </div>
      
      {/* Address Verification Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Address Verification (Optional)</h3>
        <p className={styles.stepSubtitle}>Upload a document to verify your address</p>
        
        {addressDocumentError && <div className={styles.errorMessage}>{addressDocumentError}</div>}
        
        <div className={styles.verificationOptions}>
          <div 
            className={`${styles.verificationOption} ${verificationOption === 'utility' ? styles.selectedOption : ''}`}
            onClick={() => selectVerificationOption('utility')}
          >
            <div className={styles.optionIcon}>
              <FaCheck className={verificationOption === 'utility' ? styles.visibleCheck : styles.hiddenCheck} />
            </div>
            <div className={styles.optionText}>
              <h4>Utility Bill</h4>
              <p>Gas, electricity, water, internet bill</p>
            </div>
          </div>
          
          <div 
            className={`${styles.verificationOption} ${verificationOption === 'bank' ? styles.selectedOption : ''}`}
            onClick={() => selectVerificationOption('bank')}
          >
            <div className={styles.optionIcon}>
              <FaCheck className={verificationOption === 'bank' ? styles.visibleCheck : styles.hiddenCheck} />
            </div>
            <div className={styles.optionText}>
              <h4>Bank Statement</h4>
              <p>Recent bank statement with your address</p>
            </div>
          </div>
          
          <div 
            className={`${styles.verificationOption} ${verificationOption === 'other' ? styles.selectedOption : ''}`}
            onClick={() => selectVerificationOption('other')}
          >
            <div className={styles.optionIcon}>
              <FaCheck className={verificationOption === 'other' ? styles.visibleCheck : styles.hiddenCheck} />
            </div>
            <div className={styles.optionText}>
              <h4>Other Document</h4>
              <p>Government-issued document with address</p>
            </div>
          </div>
        </div>
        
        <input
          type="file"
          ref={addressFileInputRef}
          onChange={handleAddressFileChange}
          accept="image/jpeg,image/png,image/jpg,application/pdf"
          style={{ display: 'none' }}
        />
        
        {verificationOption && (
          <div className={styles.uploadContainer}>
            {addressDocumentPreview ? (
              <div className={styles.previewContainer}>
                {addressDocumentPreview === 'pdf-preview' ? (
                  <div className={styles.pdfPreview}>PDF Document</div>
                ) : (
                  <img src={addressDocumentPreview} alt="Document Preview" className={styles.documentPreview} />
                )}
                <button
                  type="button"
                  onClick={triggerAddressFileInput}
                  className={styles.changeButton}
                >
                  Change Document
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={triggerAddressFileInput}
                className={styles.uploadButton}
              >
                <FaUpload className={styles.uploadIcon} />
                <span>Upload Document</span>
              </button>
            )}
          </div>
        )}
        
        <p className={styles.documentNote}>
          Supported formats: JPG, PNG, PDF (max 5MB)
        </p>
      </div>
      
      <div className={styles.buttonContainer}>
        <button
          onClick={handleNext}
          className={styles.nextButton}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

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
              value={typeof country === 'object' && country !== null ? country.name : country}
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
              value={typeof city === 'object' && city !== null ? city.name : city}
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
    // Clear any previous errors
    setError('');
    
    if (!idType) {
      setError('Please select an identity document type');
      return;
    }

    // Document upload is now required
    if (!idDocument) {
      setError('Please confirm your identity');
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

  // Skip functionality removed

  return (
      <div>
        <h2 className={styles.stepTitle}>Identity Verification</h2>
        <p className={styles.stepSubtitle}>Please confirm your identity with one of the following documents</p>
        
        {!idDocument && idType !== 'skipped' && (
          <div className={styles.requiredField}>Identity verification is required</div>
        )}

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
              disabled={!idType || !idDocument}
          >
            {!idType ? 'Select Document Type' : !idDocument ? 'Document Required' : 'Next Step'}
          </button>
          
          {idType && !idDocument && (
            <div className={styles.documentRequiredMessage}>
              <FaTimes className={styles.timesIcon} /> Document upload is required
            </div>
          )}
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
  const hasSpecialChar = /[^A-Za-z0-9]/.test(password);
  const hasNoWhitespace = !/\s/.test(password);
  const passwordsMatch = password === confirmPassword;

  // Calculate password strength
  const calculateStrength = (password) => {
    try {
      // If password is undefined or null, return a default value to prevent errors
      if (!password) {
        return { text: 'Weak', color: '#ff4d4d' };
      }
      
      let strength = 0;
      const hasLowerCase = /[a-z]/.test(password);
      const hasUpperCase = /[A-Z]/.test(password);
      const hasNumber = /[0-9]/.test(password);
      const hasSpecialChar = /[^A-Za-z0-9]/.test(password);
      
      if (password.length >= 8) strength += 1;
      if (hasLowerCase) strength += 1;
      if (hasUpperCase) strength += 1;
      if (hasNumber) strength += 1;
      if (hasSpecialChar) strength += 1;

      if (strength <= 2) return { text: 'Weak', color: '#ff4d4d' };
      if (strength <= 4) return { text: 'Medium', color: '#ffaa00' };
      return { text: 'Strong', color: '#00cc44' };
    } catch (error) {
      console.error('Error calculating password strength:', error);
      return { text: 'Weak', color: '#ff4d4d' };
    }
  };

  const passwordStrength = calculateStrength(password);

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
                      width: `${(calculateStrength(password).text === 'Weak' ? 33 : calculateStrength(password).text === 'Medium' ? 66 : 100)}%`,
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
              value={typeof country === 'object' && country !== null ? country.name : country}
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
              value={typeof city === 'object' && city !== null ? city.name : city}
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
      // Format names array from PersonalInfoStep
      let namesList = [];
      if (formData.names && Array.isArray(formData.names)) {
        namesList = formData.names.map(name => name.value).filter(name => name && name.trim() !== '');
      }
      
      // Add family name to the end of names array if provided
      if (formData.familyName && formData.familyName.trim() !== '') {
        namesList.push(formData.familyName.trim());
      }
      
      // Ensure we have at least one name
      if (namesList.length === 0) {
        namesList = ['User'];
      }
      
      // Format birth date to ISO format for backend
      let formattedBirthDate = null;
      if (formData.birthDate) {
        // If birthDate is in DD/MM/YYYY format, convert to YYYY-MM-DD
        if (formData.birthDate.includes('/')) {
          const [day, month, year] = formData.birthDate.split('/');
          formattedBirthDate = `${year}-${month}-${day}`;
        } else {
          formattedBirthDate = formData.birthDate;
        }
      }
      
      // Prepare the final data for submission according to UserRequestDTO format
      const finalData = {
        // User information
        names: namesList,
        email: formData.email,
        password: formData.password,
        birthDate: formattedBirthDate,
        
        // Birthplace information
        country: formData.birthCountry || formData.country || '',
        city: formData.birthCity || formData.city || '',
        
        // Contact information
        phoneCountryCode: formData.phoneCountryCode || formData.countryCode || '+33',
        phoneNumber: formData.phoneNumber || formData.phone || '',
        
        // Address information
        addressLine1: formData.addressLine1 || formData.address || '',
        addressLine2: formData.addressLine2 || formData.addressExtra || '',
        zipCode: formData.zipCode || '',
        
        // Identity document
        identityDocumentType: formData.identityDocumentType || 'OTHER',
        // Only include identityDocumentNumber if we have an image or if it was explicitly provided
        ...(formData.identityDocumentImage || formData.identityDocumentNumber ? 
          { identityDocumentNumber: formData.identityDocumentNumber || '' } : {}),
        // Only include the image if it was provided
        ...(formData.identityDocumentImage ? { identityDocumentImage: formData.identityDocumentImage } : {}),
        
        // Terms and marketing preferences
        termsAccepted: termsAccepted,
        marketingAccepted: marketingAccepted
      };
      
      // Log the data being sent for debugging
      console.log('Submitting registration with data:', finalData);
      console.log('names:', finalData.names);
      console.log('email:', finalData.email);
      console.log('password:', finalData.password ? '******' : 'not set');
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
      console.log('identityDocumentImage:', finalData.identityDocumentImage ? 'provided' : 'not provided');
      console.log('addressVerificationDocument:', formData.addressDocument ? 'provided' : 'not provided');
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

  // Define all steps - condensed to 3 main pages plus welcome and final
  const steps = [
    { name: 'Welcome', component: WelcomeStep },
    { name: 'Personal Information', component: PersonalInfoStep },
    { name: 'Account Details', component: AccountDetailsStep },
    { name: 'Contact Information', component: ContactInfoStep },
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
