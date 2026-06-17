import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import API from '../utils/api';

const categories = [
  { label: 'Laptops', icon: '💻' },
  { label: 'Cameras', icon: '📷' },
  { label: 'Gaming', icon: '🎮' },
  { label: 'Instruments', icon: '🎸' },
  { label: 'Fashion', icon: '👗' },
  { label: 'Tools', icon: '🛠️' },
  { label: 'Books', icon: '📚' },
  { label: 'Bicycles', icon: '🚲' },
];

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/products?sort=rating').then(({ data }) => setFeatured(data.products.slice(0, 6)));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/products?search=${search}`);
  };

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            <span>Why buy when</span>
            <span className="accent"> you can rent?</span>
          </h1>
          <p className="hero-sub">
            Save money, try anything. Rent laptops, cameras, instruments & more — daily.
          </p>
          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search for anything to rent..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit">🔍 Search</button>
          </form>
        </div>
        <div className="hero-illustration">
          <div className="floating-card">📷 ₹500/day</div>
          <div className="floating-card delay">💻 ₹800/day</div>
          <div className="floating-card delay2">🎮 ₹300/day</div>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <h2 className="section-title">Browse Categories</h2>
        <div className="categories-grid">
          {categories.map((cat) => (
            <button
              key={cat.label}
              className="category-card"
              onClick={() => navigate(`/products?category=${cat.label}`)}
            >
              <span className="cat-icon">{cat.icon}</span>
              <span className="cat-label">{cat.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="section">
        <h2 className="section-title">Featured Rentals</h2>
        {featured.length === 0 ? (
          <p className="empty-state">No products yet. Check back soon!</p>
        ) : (
          <div className="products-grid">
            {featured.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="section how-it-works">
        <h2 className="section-title">How Rentify Works</h2>
        <div className="steps-grid">
          {[
            { step: '01', title: 'Browse & Pick', desc: 'Find the item you need from our curated listings.' },
            { step: '02', title: 'Choose Dates', desc: 'Pick start & end dates. We calculate the total instantly.' },
            { step: '03', title: 'Pay & Confirm', desc: 'Pay rent + security deposit. We confirm your booking.' },
            { step: '04', title: 'Return & Refund', desc: 'Return in good condition and get your deposit back.' },
          ].map((s) => (
            <div className="step-card" key={s.step}>
              <div className="step-number">{s.step}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;