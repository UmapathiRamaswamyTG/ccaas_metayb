import { useState } from "react";

import {
  Alert,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";

import AddOutlined from "@mui/icons-material/AddOutlined";
import RefreshOutlined from "@mui/icons-material/RefreshOutlined";
import DeleteOutline from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import TravelExploreOutlined from "@mui/icons-material/TravelExploreOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import CodeOutlined from "@mui/icons-material/CodeOutlined";

import {
  useDeleteProductMutation,
  useGetProductsQuery,
  useRecrawlProductMutation,
} from "../../store/api/productsApi";
import type { Product } from "../../store/api/productsApi";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatDateTime } from "../../utils/date";
import CrawlStatusChip from "../knowledge/CrawlStatusChip";
import ProductFormDialog from "./ProductFormDialog";
import { openPreviewWindow } from "../../config/navigation";
import EmbedCodeDialog from "./EmbedCodeDialog";

interface ProductsPanelProps {
  readOnly?: boolean;
}

export default function ProductsPanel({
  readOnly = false,
}: ProductsPanelProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [embedProduct, setEmbedProduct] = useState<Product | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const {
    data: products = [],
    isLoading,
    isError,
    error: loadError,
    refetch,
  } = useGetProductsQuery();

  const [recrawlProduct] = useRecrawlProductMutation();
  const [deleteProduct] = useDeleteProductMutation();

  const runAction = async (
    product: Product,
    action: () => Promise<unknown>
  ) => {
    setError("");
    setBusyId(product.id);

    try {
      await action();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = (product: Product) => {
    if (
      !window.confirm(
        `Delete product "${product.name}"? Its crawled website stays in the Website crawl list.`
      )
    ) {
      return;
    }

    runAction(product, () =>
      deleteProduct(product.id).unwrap()
    );
  };

  return (
    <section className="md-panel">
      <div className="md-section-header">
        <h3>Products</h3>

        <div className="md-table-actions">
          <Tooltip title="Refresh">
            <IconButton onClick={() => refetch()}>
              <RefreshOutlined />
            </IconButton>
          </Tooltip>

          {!readOnly && (
            <Button
              variant="contained"
              startIcon={<AddOutlined />}
              onClick={() => {
                setEditingProduct(null);
                setDialogOpen(true);
              }}
            >
              Add product
            </Button>
          )}
        </div>
      </div>

      {error && (
        <Alert
          severity="error"
          onClose={() => setError("")}
          sx={{ mt: 2 }}
        >
          {error}
        </Alert>
      )}

      {isLoading ? (
        <div className="md-empty">
          <CircularProgress size={24} />
        </div>
      ) : isError ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {getApiErrorMessage(loadError)}
        </Alert>
      ) : products.length === 0 ? (
        <div className="md-empty">
          <h3>No products yet</h3>
          <p>
            {readOnly
              ? "Products configured by an admin will appear here."
              : "Add a product to crawl its website into the knowledge base."}
          </p>
        </div>
      ) : (
        <div className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Website</th>
                <th>Crawl status</th>
                <th>Pages / chunks</th>
                <th>Created</th>
                {!readOnly && <th>Preview</th>}
                {!readOnly && <th className="md-th-actions">Actions</th>}
              </tr>
            </thead>

            <tbody>
              {products.map((product) => {
                const busy =
                  busyId === product.id ||
                  product.crawl?.status === "processing";

                return (
                  <tr key={product.id}>
                    <td>
                      <strong>{product.name}</strong>
                      {product.description && (
                        <small>{product.description}</small>
                      )}
                    </td>

                    <td>
                      <a
                        href={product.websiteUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        {product.websiteUrl}
                      </a>
                      {product.demoAuth?.requiresAuth && (
                        <small style={{ display: "flex", alignItems: "center", gap: 4, color: "#C8F58D" }}>
                          <LockOutlined sx={{ fontSize: 13 }} />
                          Test login: {product.demoAuth.email}
                        </small>
                      )}
                    </td>

                    <td>
                      <CrawlStatusChip
                        status={product.crawl?.status}
                        errorMessage={product.crawl?.errorMessage}
                      />
                    </td>

                    <td>
                      {product.crawl
                        ? `${product.crawl.pagesCrawled} / ${product.crawl.chunksCount}`
                        : "—"}
                    </td>

                    <td>{formatDateTime(product.createdAt)}</td>

                    {!readOnly && (
                      <td>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<VisibilityOutlined />}
                          disabled={product.crawl?.status === "processing"}
                          onClick={() =>
                            openPreviewWindow({ productId: product.id })
                          }
                        >
                          Preview
                        </Button>
                      </td>
                    )}

                    {!readOnly && (
                      <td>
                        <div className="md-table-actions">
                          <Tooltip title="Edit product & demo login">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setEditingProduct(product);
                                setDialogOpen(true);
                              }}
                            >
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Get website chatbot embed code">
                            <IconButton
                              size="small"
                              onClick={() => setEmbedProduct(product)}
                            >
                              <CodeOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Re-crawl website">
                            <span>
                              <IconButton
                                size="small"
                                disabled={busy}
                                onClick={() =>
                                  runAction(product, () =>
                                    recrawlProduct(product.id).unwrap()
                                  )
                                }
                              >
                                {busyId === product.id ? (
                                  <CircularProgress size={16} />
                                ) : (
                                  <TravelExploreOutlined fontSize="small" />
                                )}
                              </IconButton>
                            </span>
                          </Tooltip>

                          <Tooltip title="Delete product">
                            <span>
                              <IconButton
                                size="small"
                                color="error"
                                disabled={busy}
                                onClick={() => handleDelete(product)}
                              >
                                <DeleteOutline fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {embedProduct && (
        <EmbedCodeDialog
          open
          onClose={() => setEmbedProduct(null)}
          productName={embedProduct.name}
          demoToken={embedProduct.demoToken}
          ready={embedProduct.crawl?.status === "completed"}
        />
      )}

      {!readOnly && dialogOpen && (
        <ProductFormDialog
          key={editingProduct?.id ?? "new"}
          open
          product={editingProduct}
          onClose={() => {
            setDialogOpen(false);
            setEditingProduct(null);
          }}
        />
      )}
    </section>
  );
}
