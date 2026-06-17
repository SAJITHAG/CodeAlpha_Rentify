import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const StarRating = ({ rating }) => (
  <span>
    {[1, 2, 3, 4, 5].map((s) => (
      <span key={s} style={{ color: s <= Math.round(rating) ? '#f59e0b' : '#d1d5db', fontSize: '1.2rem' }}>★</span>
    ))}
  </span>
);

const conditionLabel = { 'Like New': '★★★★★', Good: '★★★★☆', Used: '★★★☆☆' };

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [bookedDates, setBookedDates] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [days, setDays] = useState(0);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data.product);
        setBookedDates(data.bookedDates);
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (startDate && endDate) {
      const d = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
      setDays(d > 0 ? d : 0);
    }
  }, [startDate, endDate]);

  const handleAddToCart = async () => {
    if (!user) return navigate('/login');
    if (!startDate || !endDate || days < 1)
      return toast.error('Please select valid rental dates');

    try {
      await addToCart(id, startDate, endDate);
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error adding to cart');
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      await API.post(`/products/${id}/review`, review);
      toast.success('Review submitted!');
      const { data } = await API.get(`/products/${id}`);
      setProduct(data.product);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting review');
    }
  };

  if (loading) return <div className="loader">Loading...</div>;
  if (!product) return <div className="empty-state">Product not found.</div>;

  const totalRent = days * product.rentPerDay;
  const totalAmount = totalRent + product.securityDeposit;
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="product-detail">
      <div className="detail-top">
        <div className="detail-image-wrap">
          <img src={product.image} alt={product.name} className="detail-image" />
        </div>

        <div className="detail-info">
          <span className="category-badge">{product.category}</span>
          <h1 className="detail-title">{product.name}</h1>

          <div className="detail-rating">
            <StarRating rating={product.avgRating} />
            <span>{product.avgRating.toFixed(1)} ({product.numReviews} reviews)</span>
          </div>

          <div className="detail-condition">
            Condition: <strong>{product.condition}</strong> {conditionLabel[product.condition]}
          </div>

          <div className="detail-availability">
            {product.availableQuantity > 0
              ? <span className="avail">✔ Available ({product.availableQuantity} units)</span>
              : <span className="unavail">✘ Currently Unavailable</span>
            }
          </div>

          <p className="detail-desc">{product.description}</p>

          {/* Pricing */}
          <div className="pricing-box">
            <div className="price-row"><span>Rent/day</span><strong>₹{product.rentPerDay}</strong></div>
            <div className="price-row"><span>Security Deposit</span><strong>₹{product.securityDeposit}</strong></div>
          </div>

          {/* Date picker */}
          <div className="date-picker">
            <h3>📅 Select Rental Dates</h3>
            <div className="date-row">
              <div>
                <label>Start Date</label>
                <input type="date" min={today} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div>
                <label>End Date</label>
                <input type="date" min={startDate || today} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>

            {days > 0 && (
              <div className="cost-summary">
                <div className="cost-row"><span>Rental Days</span><span>{days} days</span></div>
                <div className="cost-row"><span>Rent Total</span><span>₹{totalRent}</span></div>
                <div className="cost-row"><span>Deposit</span><span>₹{product.securityDeposit}</span></div>
                <div className="cost-row total"><span>Total to Pay</span><span>₹{totalAmount}</span></div>
              </div>
            )}
          </div>

          <button className="btn-rent-big" onClick={handleAddToCart} disabled={product.availableQuantity < 1}>
            {product.availableQuantity > 0 ? '🛒 Add to Cart' : 'Unavailable'}
          </button>
        </div>
      </div>

      {/* Booked dates */}
      {bookedDates.length > 0 && (
        <div className="booked-dates-section">
          <h3>🚫 Already Booked Dates</h3>
          <div className="booked-list">
            {bookedDates.map((b, i) => (
              <span key={i} className="booked-badge">
                {new Date(b.start).toLocaleDateString()} – {new Date(b.end).toLocaleDateString()}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Reviews */}
      <div className="reviews-section">
        <h2>Customer Reviews</h2>
        {product.reviews.length === 0 ? (
          <p className="empty-state">No reviews yet. Be the first!</p>
        ) : (
          product.reviews.map((r, i) => (
            <div key={i} className="review-card">
              <div className="review-header">
                <strong>{r.name}</strong>
                <StarRating rating={r.rating} />
              </div>
              <p>{r.comment}</p>
            </div>
          ))
        )}

        {user && (
          <form className="review-form" onSubmit={handleReview}>
            <h3>Write a Review</h3>
            <label>Rating</label>
            <select value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>)}
            </select>
            <label>Comment</label>
            <textarea
              value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })}
              placeholder="Share your experience..."
              required
            />
            <button type="submit" className="btn-submit">Submit Review</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;