import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

const statusColor = { Active: '#22c55e', Pending: '#f59e0b', Returned: '#6366f1', Cancelled: '#ef4444' };

const Dashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState('active');

  useEffect(() => {
    API.get('/orders/my').then(({ data }) => setOrders(data.orders));
  }, []);

  const handleCancel = async (id) => {
    try {
      await API.put(`/orders/${id}/cancel`);
      toast.success('Order cancelled');
      const { data } = await API.get('/orders/my');
      setOrders(data.orders);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    }
  };

  const filter = {
    active: orders.filter((o) => o.status === 'Active'),
    upcoming: orders.filter((o) => o.status === 'Pending'),
    history: orders.filter((o) => ['Returned', 'Cancelled'].includes(o.status)),
  };

  const totalSpent = orders.reduce((a, o) => a + (o.status !== 'Cancelled' ? o.totalAmount : 0), 0);
  const depositPending = orders.filter((o) => o.status === 'Active' && !o.depositRefunded).reduce((a, o) => a + o.securityDeposit, 0);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>👋 Welcome, {user?.name}</h1>
        <p>{user?.email}</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-val">{filter.active.length}</div><div className="stat-label">Active Rentals</div></div>
        <div className="stat-card"><div className="stat-val">{orders.length}</div><div className="stat-label">Total Orders</div></div>
        <div className="stat-card"><div className="stat-val">₹{totalSpent}</div><div className="stat-label">Amount Spent</div></div>
        <div className="stat-card"><div className="stat-val">₹{depositPending}</div><div className="stat-label">Deposit Pending</div></div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {['active', 'upcoming', 'history'].map((t) => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)} ({filter[t].length})
          </button>
        ))}
      </div>

      {/* Orders */}
      {filter[tab].length === 0 ? (
        <div className="empty-state">No {tab} rentals.</div>
      ) : (
        <div className="orders-list">
          {filter[tab].map((order) => (
            <div key={order._id} className="order-card">
              <img src={order.product?.image} alt={order.product?.name} className="order-img" />
              <div className="order-info">
                <h3>{order.product?.name}</h3>
                <p>📅 {new Date(order.startDate).toLocaleDateString()} → {new Date(order.endDate).toLocaleDateString()}</p>
                <p>{order.days} days</p>
                <p>Total Paid: <strong>₹{order.totalAmount}</strong></p>
                <p>Deposit: ₹{order.securityDeposit} {order.depositRefunded ? '✅ Refunded' : '⏳ Pending'}</p>
              </div>
              <div className="order-status">
                <span className="status-badge" style={{ background: statusColor[order.status] }}>
                  {order.status}
                </span>
                {order.status === 'Active' && (
                  <button className="btn-cancel" onClick={() => handleCancel(order._id)}>Cancel</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;