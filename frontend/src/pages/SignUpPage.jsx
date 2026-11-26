import { useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import InputField from '../components/InputField';
import personIcon from '../assets/person.png';
import phoneIcon from '../assets/phone.png';
import mailIcon from '../assets/mail.png';
import lockIcon from '../assets/lock.png';

export default function SignUpPage() {
  const [fullName, setFullName] = useState('');
  const [telephone, setTelephone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const server = 'http://localhost:6969';

  async function handleSignUp(e) {
    e.preventDefault();
    const requestBody = {
      name: fullName,
      telephone,
      email,
      parola: password,
      confirmPassword,
    };

    try {
      const response = await fetch(`${server}/user-post`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      console.log(response);
    } catch (error) {
      console.error('Sign up request failed:', error);
    }
  }

  return (
    <AuthLayout>
      <form className="auth-card" onSubmit={handleSignUp}>
        <div className="title-wrapper">
          <p>Pregatit sa devii influencer IT?</p>
        </div>

        <div className="inputs-wrapper">
          <InputField
            placeholder="Full Name"
            icon={personIcon}
            value={fullName}
            onChange={setFullName}
          />
          <InputField
            placeholder="Telephone"
            icon={phoneIcon}
            type="tel"
            value={telephone}
            onChange={setTelephone}
          />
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
          <InputField
            placeholder="Confirm Password"
            icon={lockIcon}
            type="password"
            value={confirmPassword}
            onChange={setConfirmPassword}
          />
        </div>

        <div className="button-wrapper">
          <button type="submit" className="auth-submit-btn">
            Sign up
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
