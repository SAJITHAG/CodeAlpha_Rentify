import React from 'react';
import { Link } from 'react-router-dom';

const conditionColor = { 'Like New': '#22c55e', Good: '#f59e0b', Used: '#94a3b8' };

const StarRating = ({ rating }) => {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} style={{ color: s <= Math.round(rating) ? '#f59e0b' : '#d1d5db' }}>★</span>
      ))}
    </span>
  );
};

const ProductCard = ({ product }) => {
  return (
    <div className="product-card">
      <div className="card-image-wrap">
        <img src={product.image} alt={product.name} className="card-image" />
        <span className="category-badge">{product.category}</span>
      </div>
      <div className="card-body">
        <h3 className="card-title">{product.name}</h3>
        <div className="card-meta">
          <StarRating rating={product.avgRating} />
          <span className="reviews-count">({product.numReviews})</span>
        </div>
        <div className="card-condition" style={{ color: conditionColor[product.condition] }}>
          ● {product.condition}
        </div>
        <div className="card-pricing">
          <span className="price">₹{product.rentPerDay}<small>/day</small></span>
          <span className="deposit">+ ₹{product.securityDeposit} deposit</span>
        </div>
        <div className={`availability ${product.availableQuantity > 0 ? 'avail' : 'unavail'}`}>
          {product.availableQuantity > 0 ? `✔ ${product.availableQuantity} available` : '✘ Not available'}
        </div>
        <Link to={`/products/${product._id}`} className="btn-rent">
          View & Rent
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;