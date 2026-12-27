
import { useState } from "react";
import "./App.css";

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app">
      <header className="navbar">
        <a href="/" className="logo">
          HOME <span>NAIJA</span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          ☰
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#properties" onClick={() => setMenuOpen(false)}>Properties</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>

        <a href="#contact" className="list-button">
          List a Property
        </a>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow">WELCOME TO HOME NAIJA</p>

            <h1>
              Find Your Perfect
              <span> Home in Nigeria.</span>
            </h1>

            <p className="hero-description">
              Discover beautiful houses, apartments and properties
              across Nigeria. Your dream home starts here.
            </p>

            <a href="#properties" className="primary-button">
              Explore Properties →
            </a>
          </div>
        </section>

        <section className="properties" id="properties">
          <p className="eyebrow">FIND YOUR PLACE</p>
          <h2>Explore Properties</h2>

          <div className="property-grid">
            <article className="property-card">
              <div className="property-image house-one">
                <span>For Sale</span>
              </div>
              <div className="property-info">
                <h3>Modern Family Home</h3>
                <p>Lekki, Lagos</p>
                <strong>₦85,000,000</strong>
              </div>
            </article>

            <article className="property-card">
              <div className="property-image house-two">
                <span>For Rent</span>
              </div>
              <div className="property-info">
                <h3>Luxury Apartment</h3>
                <p>Victoria Island, Lagos</p>
                <strong>₦5,000,000 / year</strong>
              </div>
            </article>

            <article className="property-card">
              <div className="property-image house-three">
                <span>For Sale</span>
              </div>
              <div className="property-info">
                <h3>Beautiful Duplex</h3>
                <p>GRA, Port Harcourt</p>
                <strong>₦120,000,000</strong>
              </div>
            </article>
          </div>
        </section>

        <section className="about" id="about">
          <p className="eyebrow">ABOUT HOME NAIJA</p>
          <h2>Your Home. Your Future. Your Nigeria.</h2>
          <p>
            HOME NAIJA connects people with properties across Nigeria,
            making it easier to discover places to live, invest and grow.
          </p>
        </section>

        <section className="contact" id="contact">
          <h2>Ready to Find Your Dream Home?</h2>
          <p>Get in touch with HOME NAIJA today.</p>
          <a href="mailto:hello@homenaija.com">
            Contact Us
          </a>
        </section>
      </main>

      <footer>
        <p>© {new Date().getFullYear()} HOME NAIJA. All rights reserved.</p>
        <p>Made with ❤️ in Nigeria 🇳🇬</p>
      </footer>
    </div>
  );
}

export default App;
