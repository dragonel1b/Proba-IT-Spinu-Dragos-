import { useState } from 'react';
import logoImg from '../assets/logo.png';
import './Navbar.css';

export default function Navbar({ currentPage, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (page) => {
    onNavigate(page);
    setMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="navbar-left" onClick={() => handleNav('home')}>
        <span className="navbar-brand-text">Vlog</span>
        <img src={logoImg} alt="IT" className="navbar-logo" />
      </div>

      <nav className="navbar-links">
        <button
          type="button"
          className={`nav-link ${currentPage === 'vlogs' ? 'nav-link-active' : ''}`}
          onClick={() => handleNav('vlogs')}
        >
          Search
        </button>
        <button
          type="button"
          className={`nav-link ${currentPage === 'profile' ? 'nav-link-active' : ''}`}
          onClick={() => handleNav('profile')}
        >
          Profil
        </button>
        <button
          type="button"
          className={`nav-link ${currentPage === 'signin' ? 'nav-link-active' : ''}`}
          onClick={() => handleNav('signin')}
        >
          Login
        </button>
        <button
          type="button"
          className={`nav-link ${currentPage === 'signup' ? 'nav-link-active' : ''}`}
          onClick={() => handleNav('signup')}
        >
          Register
        </button>
      </nav>

      <button
        type="button"
        className="navbar-hamburger"
        aria-label="Toggle menu"
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span />
        <span />
        <span />
      </button>

      {menuOpen && (
        <div className="navbar-dropdown">
          <button type="button" onClick={() => handleNav('vlogs')}>
            Search
          </button>
          <button type="button" onClick={() => handleNav('profile')}>
            Profil
          </button>
          <button type="button" onClick={() => handleNav('signin')}>
            Login
          </button>
          <button type="button" onClick={() => handleNav('signup')}>
            Register
          </button>
        </div>
      )}
    </header>
  );
}
