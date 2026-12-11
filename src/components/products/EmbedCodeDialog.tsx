import { useState } from "react";

import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";

import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import CheckRounded from "@mui/icons-material/CheckRounded";

interface EmbedCodeDialogProps {
  open: boolean;
  onClose: () => void;
  productName: string;
  demoToken: string;
  ready: boolean;
}

const buildEmbedSnippet = (demoToken: string) =>
  `<script src="${window.location.origin}/widget.js" data-id="${demoToken}" async></script>`;

export default function EmbedCodeDialog({
  open,
  onClose,
  productName,
  demoToken,
  ready,
}: EmbedCodeDialogProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const snippet = buildEmbedSnippet(demoToken);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Website chatbot for {productName}</DialogTitle>

      <DialogContent>
        <ol className="md-embed-steps">
          <li>Copy the code below.</li>
          <li>
            Paste it into the customer's website, just before the closing{" "}
            <code>&lt;/body&gt;</code> tag.
          </li>
          <li>
            A chat bubble appears in the bottom-right corner and answers
            visitors from this product's crawled website.
          </li>
        </ol>

        <pre className="md-embed-code" onFocus={(e) => {
          const range = document.createRange();
          range.selectNodeContents(e.currentTarget);
          const selection = window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(range);
        }} tabIndex={0}>
          {snippet}
        </pre>

        {!ready && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            The website crawl hasn't completed yet. The chatbot will tell
            visitors it's still learning until the crawl succeeds.
          </Alert>
        )}

        {copyError && (
          <Alert severity="info" sx={{ mt: 2 }}>
            Couldn't copy automatically. Click the code, then press
            Ctrl/Cmd + C.
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">
          Close
        </Button>

        <Button
          variant="contained"
          onClick={handleCopy}
          startIcon={copied ? <CheckRounded /> : <ContentCopyOutlined />}
        >
          {copied ? "Copied" : "Copy code"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
