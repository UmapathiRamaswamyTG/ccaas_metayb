import { useNavigate } from "react-router-dom";

export default function ManageProducts() {
  const navigate = useNavigate();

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

        <button
          className="md-primary"
          onClick={() =>
            navigate("/admin/products/configure")
          }
        >
          + Add product
        </button>
      </div>

      <section className="md-panel md-empty">
        <h3>Product catalog</h3>
        <p>Product list API integration pending.</p>
      </section>
    </>
  );
}