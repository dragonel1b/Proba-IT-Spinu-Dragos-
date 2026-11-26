import { useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import InputField from '../components/InputField';
import mailIcon from '../assets/mail.png';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    console.log('Forgot password for:', email);
  };

  return (
    <AuthLayout>
      <form className="auth-card" onSubmit={handleSend}>
        <div className="title-wrapper">
          <p>Forgot password</p>
        </div>

        <div className="inputs-wrapper">
          <InputField
            placeholder="E-mail"
            icon={mailIcon}
            type="email"
            value={email}
            onChange={setEmail}
          />
        </div>

        <div className="button-wrapper">
          <button type="submit" className="auth-submit-btn">
            Send
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
