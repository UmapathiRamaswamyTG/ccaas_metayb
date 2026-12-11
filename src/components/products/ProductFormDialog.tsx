import { useState } from "react";
import type { FormEvent } from "react";

import {
  Alert,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

import {
  useCreateProductMutation,
  useUpdateProductMutation,
} from "../../store/api/productsApi";
import type { Product } from "../../store/api/productsApi";
import { getApiErrorMessage } from "../../utils/apiError";
import { isSafeHttpUrl } from "../../utils/url";

interface ProductFormDialogProps {
  open: boolean;
  onClose: () => void;
  product?: Product | null;
}

export default function ProductFormDialog({
  open,
  onClose,
  product = null,
}: ProductFormDialogProps) {
  const isEdit = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [websiteUrl, setWebsiteUrl] = useState(product?.websiteUrl ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [maxPages, setMaxPages] = useState(50);
  const [maxDepth, setMaxDepth] = useState(2);

  const [requiresAuth, setRequiresAuth] = useState(
    Boolean(product?.demoAuth?.requiresAuth)
  );
  const [loginUrl, setLoginUrl] = useState(product?.demoAuth?.loginUrl ?? "");
  const [demoEmail, setDemoEmail] = useState(product?.demoAuth?.email ?? "");
  const [demoPassword, setDemoPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [createProduct, { isLoading: isCreating }] =
    useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] =
    useUpdateProductMutation();
  const isLoading = isCreating || isUpdating;

  const handleClose = () => {
    if (isLoading) return;
    onClose();
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Enter a product name.");
      return;
    }

    if (!isSafeHttpUrl(websiteUrl)) {
      setError(
        "Enter a valid http(s) website URL without embedded credentials."
      );
      return;
    }

    if (requiresAuth) {
      if (loginUrl.trim() && !isSafeHttpUrl(loginUrl)) {
        setError(
          "Enter a valid http(s) login URL without embedded credentials."
        );
        return;
      }
      if (!demoEmail.trim()) {
        setError("Enter the test email or username for demo authentication.");
        return;
      }
      const hasSavedPassword = Boolean(product?.demoAuth?.hasPassword);
      if (!demoPassword && !hasSavedPassword) {
        setError("Enter the test password for demo authentication.");
        return;
      }
    }

    const demoAuth = requiresAuth
      ? {
          requiresAuth: true,
          loginUrl: loginUrl.trim() || null,
          email: demoEmail.trim(),
          ...(demoPassword ? { password: demoPassword } : {}),
        }
      : { requiresAuth: false };

    try {
      if (product) {
        await updateProduct({
          id: product.id,
          name: name.trim(),
          websiteUrl: websiteUrl.trim(),
          description: description.trim() || null,
          demoAuth,
        }).unwrap();
      } else {
        await createProduct({
          name: name.trim(),
          websiteUrl: websiteUrl.trim(),
          description: description.trim() || undefined,
          maxPages,
          maxDepth,
          demoAuth,
        }).unwrap();
      }

      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const hasSavedPassword = Boolean(product?.demoAuth?.hasPassword);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle>{isEdit ? "Edit product" : "Add product"}</DialogTitle>

        <DialogContent>
          <div className="md-dialog-form">
            <p className="md-hint" style={{ marginTop: 0 }}>
              {isEdit
                ? "Update product details or test login credentials used during live AI screen-share demos."
                : "Saving the product crawls its website and adds the content to the AI knowledge base."}
            </p>

            <label>
              Product name
              <input
                required
                autoFocus
                maxLength={200}
                value={name}
                disabled={isLoading}
                placeholder="e.g. MetaMate CRM"
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
              />
            </label>

            <label>
              Website URL
              <input
                required
                type="url"
                value={websiteUrl}
                disabled={isLoading}
                placeholder="https://www.example.com"
                onChange={(event) => {
                  setWebsiteUrl(event.target.value);
                  setError("");
                }}
              />
            </label>

            <label>
              Description
              <textarea
                maxLength={2000}
                value={description}
                disabled={isLoading}
                placeholder="What does this product do?"
                onChange={(event) => {
                  setDescription(event.target.value);
                  setError("");
                }}
              />
            </label>

            {!isEdit && (
              <div className="md-dialog-row">
                <label>
                  Max pages to crawl
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={maxPages}
                    disabled={isLoading}
                    onChange={(event) =>
                      setMaxPages(Number(event.target.value) || 50)
                    }
                  />
                </label>

                <label>
                  Max link depth
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={maxDepth}
                    disabled={isLoading}
                    onChange={(event) =>
                      setMaxDepth(Number(event.target.value))
                    }
                  />
                </label>
              </div>
            )}

            <div className="md-auth-box">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={requiresAuth}
                    disabled={isLoading}
                    onChange={(event) => {
                      setRequiresAuth(event.target.checked);
                      setError("");
                    }}
                  />
                }
                label="Website requires test login for live video demo"
              />

              {requiresAuth && (
                <div className="md-dialog-form" style={{ marginTop: 10 }}>
                  <p className="md-hint" style={{ margin: 0 }}>
                    Stored encrypted. During a video call, MetaMate signs in
                    while hidden before sharing the screen and never shares
                    passwords with visitors.
                  </p>

                  <label>
                    Login URL (optional)
                    <input
                      type="url"
                      value={loginUrl}
                      disabled={isLoading}
                      placeholder="Defaults to Website URL (e.g. https://app.example.com/login)"
                      onChange={(event) => {
                        setLoginUrl(event.target.value);
                        setError("");
                      }}
                    />
                  </label>

                  <div className="md-dialog-row">
                    <label>
                      Test email / username
                      <input
                        required={requiresAuth}
                        type="text"
                        maxLength={254}
                        value={demoEmail}
                        disabled={isLoading}
                        placeholder="demo@example.com"
                        onChange={(event) => {
                          setDemoEmail(event.target.value);
                          setError("");
                        }}
                      />
                    </label>

                    <label>
                      {hasSavedPassword
                        ? "Test password (optional)"
                        : "Test password"}
                      <div style={{ position: "relative" }}>
                        <input
                          required={requiresAuth && !hasSavedPassword}
                          type={showPassword ? "text" : "password"}
                          maxLength={256}
                          value={demoPassword}
                          disabled={isLoading}
                          placeholder={
                            hasSavedPassword
                              ? "Leave blank to keep saved"
                              : "Test account password"
                          }
                          style={{ paddingRight: 40 }}
                          onChange={(event) => {
                            setDemoPassword(event.target.value);
                            setError("");
                          }}
                        />
                        <IconButton
                          type="button"
                          size="small"
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          onClick={() => setShowPassword((prev) => !prev)}
                          sx={{
                            position: "absolute",
                            right: 4,
                            top: "50%",
                            transform: "translateY(-50%)",
                            color: "#98AA9C",
                          }}
                        >
                          {showPassword ? (
                            <VisibilityOff fontSize="small" />
                          ) : (
                            <Visibility fontSize="small" />
                          )}
                        </IconButton>
                      </div>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {isCreating && (
              <p className="md-hint" style={{ marginTop: 0 }}>
                Saving and crawling the website. This can take up
                to 2 minutes.
              </p>
            )}

            {error && <Alert severity="error">{error}</Alert>}
          </div>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={handleClose}
            disabled={isLoading}
            color="inherit"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={isLoading}
            startIcon={
              isLoading ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
          >
            {isLoading
              ? "Saving…"
              : isEdit
                ? "Save changes"
                : "Save & crawl"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
