
:root {
  font-family: "Inter", Arial, sans-serif;
  color: #17251e;
  background: #ffffff;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  min-width: 320px;
}

a {
  text-decoration: none;
  color: inherit;
}

.navbar {
  width: 100%;
  min-height: 80px;
  padding: 18px 8%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #ffffff;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.logo {
  font-size: 25px;
  font-weight: 900;
  color: #153c2a;
}

.logo span {
  color: #d49b32;
}

.nav-links {
  display: flex;
  gap: 32px;
  font-size: 14px;
  font-weight: 600;
}

.nav-links a:hover {
  color: #d49b32;
}

.list-button,
.primary-button {
  background: #153c2a;
  color: white;
  padding: 14px 24px;
  border-radius: 6px;
  font-weight: 600;
  display: inline-block;
  transition: 0.3s;
}

.list-button:hover,
.primary-button:hover {
  background: #d49b32;
  color: #17251e;
}

.menu-toggle {
  display: none;
  border: none;
  background: none;
  font-size: 27px;
  cursor: pointer;
}

.hero {
  min-height: 620px;
  display: flex;
  align-items: center;
  padding: 80px 10%;
  background:
    linear-gradient(90deg, rgba(9, 28, 19, 0.88), rgba(9, 28, 19, 0.25)),
    url("https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1800&q=85");
  background-size: cover;
  background-position: center;
  color: white;
}

.hero-content {
  max-width: 650px;
}

.eyebrow {
  color: #d49b32;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 3px;
  margin-bottom: 20px;
}

.hero h1 {
  font-size: clamp(40px, 6vw, 68px);
  line-height: 1.12;
  margin-bottom: 25px;
}

.hero h1 span {
  color: #e4b44e;
  display: block;
}

.hero-description {
  max-width: 520px;
  font-size: 17px;
  line-height: 1.8;
  margin-bottom: 35px;
  color: #eeeeee;
}

.properties {
  padding: 100px 8%;
  text-align: center;
}

.properties h2,
.about h2 {
  font-size: 36px;
  margin-bottom: 45px;
  color: #153c2a;
}

.property-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;
  text-align: left;
}

.property-card {
  border-radius: 12px;
  overflow: hidden;
  background: white;
  box-shadow: 0 5px 25px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s;
}

.property-card:hover {
  transform: translateY(-8px);
}

.property-image {
  height: 240px;
  background-size: cover;
  background-position: center;
  position: relative;
}

.house-one {
  background-image: url("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80");
}

.house-two {
  background-image: url("https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80");
}

.house-three {
  background-image: url("https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=900&q=80");
}

.property-image span {
  position: absolute;
  top: 18px;
  left: 18px;
  background: #d49b32;
  color: #17251e;
  padding: 8px 14px;
  font-size: 12px;
  font-weight: 800;
  border-radius: 4px;
}

.property-info {
  padding: 24px;
}

.property-info h3 {
  font-size: 19px;
  margin-bottom: 12px;
}

.property-info p {
  color: #777;
  margin-bottom: 18px;
}

.property-info strong {
  color: #153c2a;
  font-size: 17px;
}

.about {
  background: #f5f7f4;
  text-align: center;
  padding: 100px 12%;
}

.about h2 {
  margin-bottom: 20px;
}

.about > p:last-child {
  max-width: 700px;
  margin: auto;
  color: #666;
  font-size: 17px;
  line-height: 1.9;
}

.contact {
  padding: 90px 20px;
  text-align: center;
  background: #153c2a;
  color: white;
}

.contact h2 {
  font-size: 32px;
  margin-bottom: 15px;
}

.contact p {
  color: #ddd;
  margin-bottom: 30px;
}

.contact a {
  display: inline-block;
  background: #d49b32;
  color: #17251e;
  padding: 14px 30px;
  border-radius: 5px;
  font-weight: 700;
}

footer {
  background: #10271b;
  color: white;
  padding: 25px 8%;
  display: flex;
  justify-content: space-between;
  gap: 15px;
  flex-wrap: wrap;
  font-size: 13px;
}

@media (max-width: 900px) {
  .property-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .nav-links {
    gap: 15px;
  }
}

@media (max-width: 650px) {
  .navbar {
    padding: 18px 5%;
  }

  .menu-toggle {
    display: block;
  }

  .nav-links {
    display: none;
    position: absolute;
    top: 75px;
    left: 0;
    width: 100%;
    background: white;
    flex-direction: column;
    padding: 25px;
  }

  .nav-links.open {
    display: flex;
  }

  .list-button {
    display: none;
  }

  .hero {
    min-height: 550px;
    padding: 65px 7%;
  }

  .property-grid {
    grid-template-columns: 1fr;
  }

  .properties {
    padding: 70px 6%;
  }

  .properties h2,
  .about h2 {
    font-size: 28px;
  }

  .contact h2 {
    font-size: 26px;
  }

  footer {
    text-align: center;
    justify-content: center;
  }
}
