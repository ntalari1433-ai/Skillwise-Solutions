import { useEffect, useState } from "react";
import {
  fetchProducts,
  searchProducts,
  importCSV,
  exportCSV,
} from "../api/products";
import ProductTable from "../components/ProductTable";
import InventoryHistoryPanel from "../components/InventoryHistoryPanel";

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const loadProducts = () => fetchProducts().then(setProducts);

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSearch = (q) => {
    setQuery(q);
    searchProducts(q).then(setProducts);
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const result = await importCSV(file);
    alert(`Imported: ${result.added}, Skipped: ${result.skipped}`);
    loadProducts();
  };

  const filtered = categoryFilter
    ? products.filter((p) => p.category === categoryFilter)
    : products;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-3">
          <input
            className="border p-2"
            placeholder="Search products..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
          />

          <select
            className="border p-2"
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {[...new Set(products.map((p) => p.category))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="flex gap-3">
          <button
            onClick={exportCSV}
            className="bg-blue-600 text-white p-2 px-4 rounded"
          >
            Export
          </button>

          <label className="bg-green-600 text-white p-2 px-4 rounded cursor-pointer">
            Import
            <input type="file" hidden onChange={handleImport} />
          </label>
        </div>
      </div>

      <ProductTable products={filtered} onSelect={setSelectedProduct} reload={loadProducts} />

      {selectedProduct && (
        <InventoryHistoryPanel
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
