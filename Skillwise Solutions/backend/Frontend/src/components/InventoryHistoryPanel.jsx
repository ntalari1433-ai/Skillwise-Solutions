import { useEffect, useState } from "react";
import { fetchHistory } from "../api/products";

export default function InventoryHistoryPanel({ product, onClose }) {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchHistory(product.id).then(setLogs);
  }, [product]);

  return (
    <div className="fixed right-0 top-0 w-96 h-full bg-white shadow-lg p-4 overflow-y-auto">
      <button onClick={onClose} className="mb-3 text-red-600">Close</button>
      <h2 className="text-xl font-bold mb-4">History: {product.name}</h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-200">
            <th>Date</th>
            <th>Old</th>
            <th>New</th>
            <th>User</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((l) => (
            <tr key={l.id} className="border-b">
              <td>{new Date(l.timestamp).toLocaleString()}</td>
              <td>{l.oldStock}</td>
              <td>{l.newStock}</td>
              <td>{l.changedBy}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
