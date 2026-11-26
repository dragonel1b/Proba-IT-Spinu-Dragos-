import { useState } from 'react';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ProfilePage from './pages/ProfilePage';
import VlogsPage from './pages/VlogsPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');

  return (
    <>
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
      {currentPage === 'home' && <HomePage />}
      {currentPage === 'signin' && <SignInPage onNavigate={setCurrentPage} />}
      {currentPage === 'signup' && <SignUpPage />}
      {currentPage === 'forgot' && <ForgotPasswordPage />}
      {currentPage === 'profile' && <ProfilePage />}
      {currentPage === 'vlogs' && <VlogsPage />}
    </>
  );
}
