import ProductsPanel from "../../components/products/ProductsPanel";

export default function ManageProducts() {
  return (
    <>
      <div className="md-heading">
        <div className="md-eyebrow">
          PRODUCT WORKSPACE
        </div>

        <h1>Manage products</h1>

        <p>
          Configure products for AI-powered demonstrations.
        </p>
      </div>

      <ProductsPanel />
    </>
  );
}
