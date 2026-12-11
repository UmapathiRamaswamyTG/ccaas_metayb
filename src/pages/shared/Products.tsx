import ProductsPanel from "../../components/products/ProductsPanel";

export default function Products() {
  return (
    <>
      <div className="md-heading">
        <h1>Available products</h1>
        <p>Explore products available for demonstration.</p>
      </div>

      <ProductsPanel readOnly />
    </>
  );
}
