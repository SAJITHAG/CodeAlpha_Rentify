import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import API from '../utils/api';

const categories = ['All', 'Laptops', 'Cameras', 'Gaming', 'Instruments', 'Fashion', 'Tools', 'Books', 'Bicycles'];
const conditions = ['All', 'Like New', 'Good', 'Used'];

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '';
  const condition = searchParams.get('condition') || '';

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (search) params.set('search', search);
    if (sort) params.set('sort', sort);
    if (condition) params.set('condition', condition);

    API.get(`/products?${params}`)
      .then(({ data }) => setProducts(data.products))
      .finally(() => setLoading(false));
  }, [category, search, sort, condition]);

  const updateFilter = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value);
    else p.delete(key);
    setSearchParams(p);
  };

  return (
    <div className="products-page">
      <aside className="filters">
        <h3>Filters</h3>

        <div className="filter-group">
          <label>Category</label>
          {categories.map((c) => (
            <button
              key={c}
              className={`filter-btn ${(category === c || (c === 'All' && !category)) ? 'active' : ''}`}
              onClick={() => updateFilter('category', c === 'All' ? '' : c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="filter-group">
          <label>Condition</label>
          {conditions.map((c) => (
            <button
              key={c}
              className={`filter-btn ${(condition === c || (c === 'All' && !condition)) ? 'active' : ''}`}
              onClick={() => updateFilter('condition', c === 'All' ? '' : c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="filter-group">
          <label>Sort By</label>
          {[
            { val: '', label: 'Default' },
            { val: 'price_asc', label: 'Price: Low → High' },
            { val: 'price_desc', label: 'Price: High → Low' },
            { val: 'rating', label: 'Top Rated' },
          ].map((s) => (
            <button
              key={s.val}
              className={`filter-btn ${sort === s.val ? 'active' : ''}`}
              onClick={() => updateFilter('sort', s.val)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </aside>

      <main className="products-main">
        {search && <p className="search-info">Results for: <strong>"{search}"</strong></p>}
        {loading ? (
          <div className="loader">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="empty-state">No products found. Try a different filter.</div>
        ) : (
          <div className="products-grid">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Products;