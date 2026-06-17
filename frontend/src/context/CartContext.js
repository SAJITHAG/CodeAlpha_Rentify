import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);

  const fetchCart = async () => {
    if (!user) return;
    try {
      const { data } = await API.get('/cart');
      setCartItems(data.items || []);
      setCartTotal(data.total || 0);
    } catch (_) {}
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const addToCart = async (productId, startDate, endDate) => {
    const { data } = await API.post('/cart', { productId, startDate, endDate });
    await fetchCart();
    return data;
  };

  const removeFromCart = async (itemId) => {
    await API.delete(`/cart/${itemId}`);
    await fetchCart();
  };

  const clearCart = async () => {
    await API.delete('/cart');
    setCartItems([]);
    setCartTotal(0);
  };

  return (
    <CartContext.Provider value={{ cartItems, cartTotal, fetchCart, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);