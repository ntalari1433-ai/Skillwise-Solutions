const BASE = "http://localhost:5000/api/products";

export const fetchProducts = () => fetch(BASE).then(r => r.json());
export const searchProducts = (name) =>
  fetch(`${BASE}/search?name=${name}`).then(r => r.json());
export const updateProduct = (id, data) =>
  fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then(r => r.json());

export const importCSV = (file) => {
  const formData = new FormData();
  formData.append("file", file);

  return fetch(`${BASE}/import`, {
    method: "POST",
    body: formData
  }).then(r => r.json());
};

export const exportCSV = () =>
  window.location.href = `${BASE}/export`;

export const fetchHistory = (id) =>
  fetch(`${BASE}/${id}/history`).then(r => r.json());
