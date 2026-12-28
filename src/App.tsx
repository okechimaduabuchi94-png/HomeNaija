import { useState } from "react";
import "./App.css";

interface Property {
  id: string;
  title: string;
  type: string;
  location: string;
  price: string;
  landlordName: string;
  whatsapp: string;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [showForm, setShowForm] = useState(false);

  // Landlord form state
  const [title, setTitle] = useState("");
  const [type, setType] = useState("For Rent");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [landlordName, setLandlordName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");

  function handleAddProperty(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !location.trim() || !price.trim() || !landlordName.trim()) {
      return;
    }

    const newProperty: Property = {
      id: Date.now().toString(),
      title: title.trim(),
      type,
      location: location.trim(),
      price: price.trim(),
      landlordName: landlordName.trim(),
      whatsapp: whatsapp.replace(/\D/g, ""),
    };

    setProperties((prev) => [newProperty, ...prev]);
    setTitle("");
    setLocation("");
    setPrice("");
    setLandlordName("");
    setWhatsapp("");
    setShowForm(false);
  }

  function getWhatsAppLink(p: Property) {
    const text = encodeURIComponent(
      `Hello ${p.landlordName}, I saw "${p.title}" in ${p.location} (${p.price}) on Home Naija. I would like to book an inspection.`
    );
    return p.whatsapp
      ? `https://wa.me/${p.whatsapp}?text=${text}`
      : `https://wa.me/?text=${text}`;
  }

  return (
    <>
      <nav className="navbar">
        <a href="#home" className="logo">
          HOME <span>NAIJA</span>
        </a>

        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>
            Home
          </a>
          <a href="#properties" onClick={() => setMenuOpen(false)}>
            Properties
          </a>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            About
          </a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>
            Contact
          </a>
        </div>

        <a
          href="#properties"
          className="list-button"
          onClick={() => setShowForm(true)}
        >
          List Property
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          ☰
        </button>
      </nav>

      <section id="home" className="hero">
        <div className="hero-content">
          <p className="eyebrow">DIRECT LANDLORDS &amp; HOUSE SEEKERS</p>
          <h1>
            Find Your Place,
            <span>Build Your Future.</span>
          </h1>
          <p className="hero-description">
            Connect directly with property owners and house seekers across
            Nigeria—no middlemen, no demo listings.
          </p>
          <a href="#properties" className="primary-button">
            Browse Listings
          </a>
        </div>
      </section>

      <section id="properties" className="properties">
        <h2>{showForm ? "Post a Property (Landlord)" : "Available Properties"}</h2>

        {showForm ? (
          <form
            onSubmit={handleAddProperty}
            style={{
              maxWidth: "560px",
              margin: "0 auto",
              textAlign: "left",
              display: "grid",
              gap: "14px",
            }}
          >
            <input
              type="text"
              placeholder="Property Title (e.g. 2-Bedroom Flat)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{ padding: "12px", borderRadius: "6px", border: "1px solid #ccc" }}
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              style={{ padding: "12px", borderRadius: "6px", border: "1px solid #ccc" }}
            >
              <option value="For Rent">For Rent</option>
              <option value="For Sale">For Sale</option>
              <option value="Shortlet">Shortlet</option>
              <option value="Land">Land</option>
              <option value="Commercial">Commercial</option>
            </select>
            <input
              type="text"
              placeholder="Location (e.g. Choba, Port Harcourt)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              style={{ padding: "12px", borderRadius: "6px", border: "1px solid #ccc" }}
            />
            <input
              type="text"
              placeholder="Price (e.g. ₦1,500,000 / yr)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              style={{ padding: "12px", borderRadius: "6px", border: "1px solid #ccc" }}
            />
            <input
              type="text"
              placeholder="Landlord Name"
              value={landlordName}
              onChange={(e) => setLandlordName(e.target.value)}
              required
              style={{ padding: "12px", borderRadius: "6px", border: "1px solid #ccc" }}
            />
            <input
              type="text"
              placeholder="WhatsApp Number (e.g. 2348012345678)"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              style={{ padding: "12px", borderRadius: "6px", border: "1px solid #ccc" }}
            />
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                type="submit"
                className="primary-button"
                style={{ border: "none", cursor: "pointer", flex: 1 }}
              >
                Publish Listing
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{
                  padding: "14px 24px",
                  borderRadius: "6px",
                  border: "1px solid #153c2a",
                  background: "white",
                  color: "#153c2a",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : properties.length === 0 ? (
          <div>
            <p style={{ color: "#666", marginBottom: "24px" }}>
              No landlord listings have been published yet.
            </p>
            <button
              className="primary-button"
              style={{ border: "none", cursor: "pointer" }}
              onClick={() => setShowForm(true)}
            >
              Post as Landlord
            </button>
          </div>
        ) : (
          <div className="property-grid">
            {properties.map((p) => (
              <div key={p.id} className="property-card">
                <div className="property-image house-one">
                  <span>{p.type}</span>
                </div>
                <div className="property-info">
                  <h3>{p.title}</h3>
                  <p>{p.location}</p>
                  <strong>{p.price}</strong>
                  <p style={{ marginTop: "10px", fontSize: "14px" }}>
                    Landlord: {p.landlordName}
                  </p>
                  <a
                    href={getWhatsAppLink(p)}
                    target="_blank"
                    rel="noreferrer"
                    className="primary-button"
                    style={{ marginTop: "12px" }}
                  >
                    Book Inspection
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="about" className="about">
        <h2>About Home Naija</h2>
        <p>
          Home Naija connects direct landlords and house seekers across Nigeria
          for transparent rentals, sales, shortlets, land, and commercial
          spaces—with direct WhatsApp inspection booking.
        </p>
      </section>

      <section id="contact" className="contact">
        <h2>Ready to List Your Property?</h2>
        <p>Reach serious house seekers directly without middlemen.</p>
        <a href="#properties" onClick={() => setShowForm(true)}>
          List as Landlord
        </a>
      </section>

      <footer>
        <span>© {new Date().getFullYear()} Home Naija</span>
        <span>Direct Landlords &amp; House Seekers</span>
      </footer>
    </>
  );
}
