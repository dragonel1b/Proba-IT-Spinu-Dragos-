import { useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import InputField from '../components/InputField';
import mailIcon from '../assets/mail.png';
import lockIcon from '../assets/lock.png';

export default function SignInPage({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    console.log('Login:', { email, password });
    onNavigate('profile');
  };

  return (
    <AuthLayout>
      <form className="auth-card" onSubmit={handleLogin}>
        <div className="title-wrapper">
          <p>Bine ai revenit influencer IT!</p>
        </div>

        <div className="inputs-wrapper">
          <InputField
            placeholder="E-mail"
            icon={mailIcon}
            type="email"
            value={email}
            onChange={setEmail}
          />
          <InputField
            placeholder="Password"
            icon={lockIcon}
            type="password"
            value={password}
            onChange={setPassword}
          />
        </div>

        <div className="button-wrapper">
          <button type="submit" className="auth-submit-btn">
            Log in
          </button>
        </div>

        <div className="auth-links">
          <button
            type="button"
            className="auth-link-btn"
            onClick={() => onNavigate('forgot')}
          >
            Forgot password
          </button>
          <p className="auth-link-text">
            No account? Press here to{' '}
            <button
              type="button"
              className="auth-link-btn"
              onClick={() => onNavigate('signup')}
            >
              Sign up
            </button>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}
