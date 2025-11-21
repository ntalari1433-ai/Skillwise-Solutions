import ProductRow from "./ProductRow";

export default function ProductTable({ products, reload, onSelect }) {
  return (
    <table className="w-full border">
      <thead>
        <tr className="bg-gray-200">
          <th>Image</th>
          <th>Name</th>
          <th>Unit</th>
          <th>Category</th>
          <th>Brand</th>
          <th>Stock</th>
          <th>Status</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {products.map((p) => (
          <ProductRow
            key={p.id}
            product={p}
            reload={reload}
            onClick={() => onSelect(p)}
          />
        ))}
      </tbody>
    </table>
  );
}
