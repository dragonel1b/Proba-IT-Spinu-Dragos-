import turtleImg from '../assets/Testoasa.png';
import logoSvg from '../assets/logo.svg';
import vlogsImg from '../assets/VLOGS.png';
import phoneImg from '../assets/telefon nou.png';
import iconsImg from '../assets/icons.png';
import socializareImg from '../assets/socializare.png';
import './HomePage.css';

export default function HomePage() {
  return (
    <main className="home-page">
      <section className="hero-section">
        <span className="vf-corner vf-tl" />
        <span className="vf-corner vf-tr" />
        <span className="vf-corner vf-bl" />
        <span className="vf-corner vf-br" />

        <div className="hero-decor-left">
          <img src={turtleImg} alt="IT Turtle" className="hero-turtle" />
        </div>

        <div className="hero-center">
          <img src={logoSvg} alt="IT" className="hero-it-logo" />
          <img src={vlogsImg} alt="VLOGS" className="hero-vlogs-logo" />
        </div>

        <div className="hero-decor-right">
          <img src={phoneImg} alt="Selfie phone" className="hero-selfie" />
        </div>

        <img src={socializareImg} alt="" className="hero-sketch-chars" />
      </section>

      <section className="welcome-banner">
        <p>Bine ai venit la platforma de vloguri a departamentului de IT!</p>
      </section>

      <section className="lower-section">
        <div className="lower-decor-left">
          <img src={phoneImg} alt="Selfie phone" className="lower-selfie" />
        </div>
        <div className="lower-decor-right">
          <img src={turtleImg} alt="IT Turtle" className="lower-turtle" />
        </div>
        <img src={socializareImg} alt="" className="lower-sketch-chars" />
      </section>

      <footer className="home-footer">
        <img src={iconsImg} alt="Social media" className="social-icons" />
      </footer>
    </main>
  );
}
