import { useState } from "react";
import type { FormEvent } from "react";

import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";

import { useCreateProductMutation } from "../../store/api/productsApi";
import { getApiErrorMessage } from "../../utils/apiError";
import { isSafeHttpUrl } from "../../utils/url";

interface ProductFormDialogProps {
  open: boolean;
  onClose: () => void;
}

const DEFAULTS = {
  name: "",
  websiteUrl: "",
  description: "",
  maxPages: 50,
  maxDepth: 2,
};

export default function ProductFormDialog({
  open,
  onClose,
}: ProductFormDialogProps) {
  const [form, setForm] = useState(DEFAULTS);
  const [error, setError] = useState("");

  const [createProduct, { isLoading }] =
    useCreateProductMutation();

  const update = <K extends keyof typeof DEFAULTS>(
    key: K,
    value: (typeof DEFAULTS)[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const handleClose = () => {
    if (isLoading) return;
    setForm(DEFAULTS);
    setError("");
    onClose();
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Enter a product name.");
      return;
    }

    if (!isSafeHttpUrl(form.websiteUrl)) {
      setError(
        "Enter a valid http(s) website URL without embedded credentials."
      );
      return;
    }

    try {
      await createProduct({
        name: form.name.trim(),
        websiteUrl: form.websiteUrl.trim(),
        description: form.description.trim() || undefined,
        maxPages: form.maxPages,
        maxDepth: form.maxDepth,
      }).unwrap();

      setForm(DEFAULTS);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle>Add product</DialogTitle>

        <DialogContent>
          <div className="md-dialog-form">
            <p className="md-hint" style={{ marginTop: 0 }}>
              Saving the product crawls its website and adds the
              content to the AI knowledge base.
            </p>

            <label>
              Product name
              <input
                required
                autoFocus
                maxLength={200}
                value={form.name}
                disabled={isLoading}
                placeholder="e.g. MetaMate CRM"
                onChange={(event) =>
                  update("name", event.target.value)
                }
              />
            </label>

            <label>
              Website URL
              <input
                required
                type="url"
                value={form.websiteUrl}
                disabled={isLoading}
                placeholder="https://www.example.com"
                onChange={(event) =>
                  update("websiteUrl", event.target.value)
                }
              />
            </label>

            <label>
              Description
              <textarea
                maxLength={2000}
                value={form.description}
                disabled={isLoading}
                placeholder="What does this product do?"
                onChange={(event) =>
                  update("description", event.target.value)
                }
              />
            </label>

            <div className="md-dialog-row">
              <label>
                Max pages to crawl
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={form.maxPages}
                  disabled={isLoading}
                  onChange={(event) =>
                    update(
                      "maxPages",
                      Number(event.target.value) || DEFAULTS.maxPages
                    )
                  }
                />
              </label>

              <label>
                Max link depth
                <input
                  type="number"
                  min={0}
                  max={5}
                  value={form.maxDepth}
                  disabled={isLoading}
                  onChange={(event) =>
                    update("maxDepth", Number(event.target.value))
                  }
                />
              </label>
            </div>

            {isLoading && (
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
            {isLoading ? "Saving…" : "Save & crawl"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
