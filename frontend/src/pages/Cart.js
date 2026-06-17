import React from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import API from '../utils/api';

const Cart = () => {
  const { cartItems, cartTotal, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  const handleOrder = async () => {
    try {
      await API.post('/orders');
      await clearCart();
      toast.success('🎉 Booking confirmed!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="empty-cart">
        <div className="empty-cart-icon">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Browse our collection and pick something to rent!</p>
        <button className="btn-rent" onClick={() => navigate('/products')}>Browse Products</button>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1>Your Cart</h1>

      <div className="cart-layout">
        <div className="cart-items">
          {cartItems.map((item) => (
            <div key={item._id} className="cart-item">
              <img src={item.product?.image} alt={item.product?.name} className="cart-item-img" />
              <div className="cart-item-info">
                <h3>{item.product?.name}</h3>
                <p>📅 {new Date(item.startDate).toLocaleDateString()} → {new Date(item.endDate).toLocaleDateString()}</p>
                <p>{item.days} days × ₹{item.rentPerDay}/day = <strong>₹{item.totalRent}</strong></p>
                <p>Security Deposit: ₹{item.securityDeposit}</p>
              </div>
              <div className="cart-item-total">
                <strong>₹{item.totalRent + item.securityDeposit}</strong>
                <button className="btn-remove" onClick={() => removeFromCart(item._id)}>✕ Remove</button>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>
          <div className="summary-row"><span>Subtotal (Rent)</span><span>₹{cartItems.reduce((a, i) => a + i.totalRent, 0)}</span></div>
          <div className="summary-row"><span>Total Deposit</span><span>₹{cartItems.reduce((a, i) => a + i.securityDeposit, 0)}</span></div>
          <div className="summary-row total"><span>Grand Total</span><span>₹{cartTotal}</span></div>
          <p className="deposit-note">💡 Deposit refunded after item return in good condition.</p>
          <button className="btn-checkout" onClick={handleOrder}>Confirm Booking</button>
          <button className="btn-clear" onClick={clearCart}>Clear Cart</button>
        </div>
      </div>
    </div>
  );
};

export default Cart;