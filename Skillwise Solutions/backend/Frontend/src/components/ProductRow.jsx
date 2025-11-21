import { useState } from "react";
import { updateProduct } from "../api/products";

export default function ProductRow({ product, reload, onClick }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(product);

  const save = async () => {
    await updateProduct(product.id, draft);
    setEditing(false);
    reload();
  };

  return (
    <tr className="border-b cursor-pointer" onClick={onClick}>
      <td><img src={product.image} className="h-12" /></td>

      {editing ? (
        <>
          <td><input value={draft.name} onChange={(e) => setDraft({...draft, name:e.target.value})} /></td>
          <td><input value={draft.unit} onChange={(e) => setDraft({...draft, unit:e.target.value})} /></td>
          <td><input value={draft.category} onChange={(e) => setDraft({...draft, category:e.target.value})} /></td>
          <td><input value={draft.brand} onChange={(e) => setDraft({...draft, brand:e.target.value})} /></td>
          <td><input type="number" value={draft.stock} onChange={(e) => setDraft({...draft, stock:e.target.value})} /></td>
          <td><input value={draft.status} onChange={(e) => setDraft({...draft, status:e.target.value})} /></td>

          <td>
            <button onClick={(e)=>{e.stopPropagation(); save();}} className="text-green-600">Save</button>
            <button onClick={(e)=>{e.stopPropagation(); setEditing(false);}} className="text-red-600 ml-2">Cancel</button>
          </td>
        </>
      ) : (
        <>
          <td>{product.name}</td>
          <td>{product.unit}</td>
          <td>{product.category}</td>
          <td>{product.brand}</td>
          <td>{product.stock}</td>
          <td>
            <span className={`px-2 rounded text-white ${
              product.stock > 0 ? "bg-green-600" : "bg-red-600"
            }`}>
              {product.stock > 0 ? "In Stock" : "Out of Stock"}
            </span>
          </td>
          <td>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditing(true);
              }}
              className="text-blue-600"
            >
              Edit
            </button>
          </td>
        </>
      )}
    </tr>
  );
}
