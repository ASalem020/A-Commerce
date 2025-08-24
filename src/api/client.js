const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

async function request(path, { method = 'GET', body, headers } = {}) {
  const isForm = (headers && headers['Content-Type'] === undefined) && (body instanceof FormData)
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      ...(headers || {}),
    },
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    credentials: 'omit',
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      msg = data?.detail || JSON.stringify(data);
    } catch (_) {}
    throw new Error(msg);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Products
  listProducts: (params = {}) => request(`/api/products/${toQuery(params)}`),
  getProduct: (id) => request(`/api/products/${id}/`),
  createProduct: (payload) => request(`/api/products/`, { method: 'POST', body: payload }),
  updateProduct: (id, payload) => request(`/api/products/${id}/`, { method: 'PATCH', body: payload }),
  deleteProduct: (id) => request(`/api/products/${id}/`, { method: 'DELETE' }),

  // Categories
  listCategories: () => request(`/api/categories/`),
  createCategory: (payload) => request(`/api/categories/`, { method: 'POST', body: payload }),
  updateCategory: (id, payload) => request(`/api/categories/${id}/`, { method: 'PATCH', body: payload }),
  deleteCategory: (id) => request(`/api/categories/${id}/`, { method: 'DELETE' }),

  // Orders
  listOrders: () => request(`/api/orders/`),
  createOrder: (payload) => request(`/api/orders/`, { method: 'POST', body: payload }),
  updateOrder: (id, payload) => request(`/api/orders/${id}/`, { method: 'PATCH', body: payload }),

  // Promotions
  listPromotions: () => request(`/api/promotions/`),
  createPromotion: (payload) => request(`/api/promotions/`, { method: 'POST', body: payload }),
  updatePromotion: (id, payload) => request(`/api/promotions/${id}/`, { method: 'PATCH', body: payload }),
  deletePromotion: (id) => request(`/api/promotions/${id}/`, { method: 'DELETE' }),
  validatePromotion: (code) => request(`/api/promotions/validate/`, { method: 'POST', body: { code } }),

  // Reviews
  listReviews: (params = {}) => request(`/api/reviews/${toQuery(params)}`),
  createReview: (payload) => request(`/api/reviews/`, { method: 'POST', body: payload }),

  // Logs
  auditLog: (payload) => request(`/api/audit-logs/`, { method: 'POST', body: payload }),
  errorLog: (payload) => request(`/api/errors/`, { method: 'POST', body: payload }),

  // Generic helpers
  post: (path, body, headers) => request(path, { method: 'POST', body, headers }),
  // Uploads
  upload: async (file) => {
    const fd = new FormData()
    fd.append('file', file)
    // Let browser set the multipart boundary automatically (no explicit Content-Type)
    return request(`/api/upload/`, { method: 'POST', body: fd, headers: {} })
  },
};

function toQuery(params) {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  if (!entries.length) return '';
  const search = new URLSearchParams(entries);
  return `?${search.toString()}`;
}

export default api;
