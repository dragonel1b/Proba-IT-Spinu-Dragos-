import turtleImg from '../assets/Testoasa.png';
import phoneImg from '../assets/telefon nou.png';
import socializareImg from '../assets/socializare.png';
import '../pages/AuthPages.css';

export default function AuthLayout({ children }) {
  return (
    <main className="auth-page">
      <div className="auth-bg-stage">
        <img src={turtleImg} alt="" className="auth-bg-turtle" />
        <img src={socializareImg} alt="" className="auth-bg-sketch" />
        <img src={phoneImg} alt="" className="auth-bg-selfie" />
      </div>

      {children}
    </main>
  );
}
