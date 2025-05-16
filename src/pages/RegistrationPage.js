import React from 'react';
import RegistrationWizard from '../components/RegistrationWizard';
import styles from './RegistrationPage.module.css';

const RegistrationPage = () => {
  return (
    <div className={styles.container}>
      <RegistrationWizard />
    </div>
  );
};

export default RegistrationPage;
