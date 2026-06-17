import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';

const CATEGORIES = ['Laptops', 'Cameras', 'Gaming', 'Instruments', 'Fashion', 'Tools', 'Books', 'Bicycles'];
const CONDITIONS = ['Like New', 'Good', 'Used'];

const emptyForm = {
  name: '', category: 'Laptops', description: '', rentPerDay: '',
  securityDeposit: '', quantity: 1, condition: 'Good', image: '',
};

const Admin = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState('products');
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const fetchData = async () => {
    const [p, o] = await Promise.all([API.get('/products'), API.get('/orders')]);
    setProducts(p.data.products);
    setOrders(o.data.orders);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await API.put(`/products/${editId}`, form);
        toast.success('Product updated');
      } else {
        await API.post('/products', form);
        toast.success('Product added');
      }
      setForm(emptyForm);
      setEditId(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving product');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await API.delete(`/products/${id}`);
    toast.success('Deleted');
    fetchData();
  };

  const handleStatusUpdate = async (orderId, status) => {
    await API.put(`/orders/${orderId}/status`, { status });
    toast.success('Status updated');
    fetchData();
  };

  const handleEdit = (p) => {
    setForm({ ...p, rentPerDay: p.rentPerDay, securityDeposit: p.securityDeposit, quantity: p.quantity });
    setEditId(p._id);
    setTab('add');
  };

  return (
    <div className="admin-page">
      <h1>⚙️ Admin Panel</h1>

      <div className="tabs">
        {['products', 'add', 'orders'].map((t) => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'add' ? (editId ? 'Edit Product' : 'Add Product') : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Products list */}
      {tab === 'products' && (
        <div className="admin-products">
          {products.map((p) => (
            <div key={p._id} className="admin-product-row">
              <img src={p.image} alt={p.name} className="admin-img" />
              <div className="admin-info">
                <strong>{p.name}</strong>
                <span>{p.category} | ₹{p.rentPerDay}/day | Qty: {p.availableQuantity}/{p.quantity}</span>
              </div>
              <div className="admin-actions">
                <button className="btn-edit" onClick={() => handleEdit(p)}>Edit</button>
                <button className="btn-del" onClick={() => handleDelete(p._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit form */}
      {tab === 'add' && (
        <form className="admin-form" onSubmit={handleSave}>
          <h2>{editId ? 'Edit Product' : 'Add New Product'}</h2>

          {[
            { label: 'Product Name', key: 'name', type: 'text' },
            { label: 'Rent per Day (₹)', key: 'rentPerDay', type: 'number' },
            { label: 'Security Deposit (₹)', key: 'securityDeposit', type: 'number' },
            { label: 'Quantity', key: 'quantity', type: 'number' },
            { label: 'Image URL', key: 'image', type: 'url' },
          ].map(({ label, key, type }) => (
            <div key={key} className="form-group">
              <label>{label}</label>
              <input
                type={type}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                required={key !== 'image'}
              />
            </div>
          ))}

          <div className="form-group">
            <label>Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Condition</label>
            <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
              {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              required
            />
          </div>

          <button type="submit" className="btn-auth">{editId ? 'Update Product' : 'Add Product'}</button>
          {editId && <button type="button" className="btn-clear" onClick={() => { setForm(emptyForm); setEditId(null); }}>Cancel</button>}
        </form>
      )}

      {/* Orders */}
      {tab === 'orders' && (
        <div className="admin-orders">
          {orders.map((o) => (
            <div key={o._id} className="order-card">
              <div className="order-info">
                <strong>{o.product?.name}</strong>
                <span>User: {o.user?.name} ({o.user?.email})</span>
                <span>📅 {new Date(o.startDate).toLocaleDateString()} → {new Date(o.endDate).toLocaleDateString()}</span>
                <span>Total: ₹{o.totalAmount}</span>
              </div>
              <div className="order-status">
                <select
                  value={o.status}
                  onChange={(e) => handleStatusUpdate(o._id, e.target.value)}
                  className="status-select"
                >
                  {['Pending', 'Active', 'Returned', 'Cancelled'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Admin;