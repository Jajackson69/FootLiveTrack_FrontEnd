import React from 'react';
import { FaArrowLeft } from 'react-icons/fa';
import styles from './WizardComponents.module.css';

// Common step container with navigation
export const StepContainer = ({ title, subtitle, children, onPrev, showBackButton = true }) => (
  <div className={styles.stepContainer}>
    {showBackButton && (
      <button className={styles.backButton} onClick={onPrev}>
        <FaArrowLeft /> Back
      </button>
    )}
    
    <div className={styles.stepHeader}>
      {title && <h2 className={styles.stepTitle}>{title}</h2>}
      {subtitle && <p className={styles.stepSubtitle}>{subtitle}</p>}
    </div>
    
    <div className={styles.stepContent}>
      {children}
    </div>
  </div>
);

// Input field with label and error
export const FormField = ({ 
  label, 
  type = 'text', 
  value, 
  onChange, 
  error, 
  placeholder, 
  required = false,
  autoFocus = false,
  icon = null,
  iconPosition = 'right',
  onIconClick,
  className = '',
  ...props 
}) => (
  <div className={`${styles.fieldContainer} ${error ? styles.hasError : ''} ${className}`}>
    {label && (
      <label className={styles.fieldLabel}>
        {label}
        {required && <span className={styles.requiredMark}>*</span>}
      </label>
    )}
    
    <div className={styles.inputContainer}>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={`${styles.fieldInput} ${icon ? styles.hasIcon : ''} ${iconPosition === 'left' ? styles.iconLeft : styles.iconRight}`}
        {...props}
      />
      
      {icon && (
        <button 
          type="button" 
          className={`${styles.fieldIcon} ${styles[iconPosition]}`}
          onClick={onIconClick}
          tabIndex="-1"
        >
          {icon}
        </button>
      )}
    </div>
    
    {error && <p className={styles.errorText}>{error}</p>}
  </div>
);

// Button group component
export const ButtonGroup = ({ children, className = '' }) => (
  <div className={`${styles.buttonGroup} ${className}`}>
    {children}
  </div>
);

// Primary button component
export const PrimaryButton = ({ 
  children, 
  onClick, 
  disabled = false, 
  type = 'button',
  className = '',
  ...props 
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`${styles.primaryButton} ${className}`}
    {...props}
  >
    {children}
  </button>
);

// Secondary button component
export const SecondaryButton = ({ 
  children, 
  onClick, 
  disabled = false, 
  type = 'button',
  className = '',
  ...props 
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`${styles.secondaryButton} ${className}`}
    {...props}
  >
    {children}
  </button>
);

// Dropdown component
export const Dropdown = ({ 
  options, 
  onSelect, 
  visible, 
  loading = false,
  emptyMessage = 'No options available',
  className = ''
}) => {
  if (!visible) return null;
  
  return (
    <div className={`${styles.dropdown} ${className}`}>
      {loading ? (
        <div className={styles.loadingIndicator}>Loading...</div>
      ) : options.length > 0 ? (
        <ul className={styles.dropdownList}>
          {options.map((option, index) => (
            <li 
              key={index} 
              className={styles.dropdownItem}
              onClick={() => onSelect(option)}
            >
              {typeof option === 'string' ? option : option.label || option.name || option.text}
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.emptyMessage}>{emptyMessage}</div>
      )}
    </div>
  );
};
