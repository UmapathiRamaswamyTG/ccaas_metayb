import { useEffect, useMemo, useState } from "react";
import type { ComponentProps, MouseEvent } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  Alert,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";

import CodeOutlined from "@mui/icons-material/CodeOutlined";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import OpenInNewOutlined from "@mui/icons-material/OpenInNewOutlined";
import VideoCallOutlined from "@mui/icons-material/VideoCallOutlined";

import CrawlStatusChip from "../../components/knowledge/CrawlStatusChip";
import EmbedCodeDialog from "../../components/products/EmbedCodeDialog";
import { useGetSourcePagesQuery } from "../../store/api/knowledgeApi";
import type { CrawledPage } from "../../store/api/knowledgeApi";
import { useGetProductQuery } from "../../store/api/productsApi";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatDateTime } from "../../utils/date";
import "../../components/layout/DashboardLayout.css";

// Compare URLs ignoring hash, query-less trailing slashes and case of the host.
const normalizeUrl = (value: string, base?: string) => {
  try {
    const url = new URL(value, base);
    url.hash = "";
    const path = url.pathname.replace(/\/+$/, "") || "/";
    return `${url.protocol}//${url.host.toLowerCase()}${path}${url.search}`;
  } catch {
    return null;
  }
};

const pageLabel = (page: CrawledPage) => {
  if (page.title) return page.title;

  try {
    const { pathname } = new URL(page.url);
    return pathname === "/" ? "Home" : pathname;
  } catch {
    return page.url;
  }
};

const hostName = (value?: string) => {
  try {
    return value ? new URL(value).hostname.replace(/^www\./, "") : "";
  } catch {
    return value ?? "";
  }
};

/**
 * Standalone preview window: the crawled website as it looks to visitors, with
 * the real embeddable chatbot (/widget.js) running in the bottom-right corner.
 */
export default function SitePreview() {
  const { sourceId: sourceParam, productId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [embedOpen, setEmbedOpen] = useState(false);

  const productQuery = useGetProductQuery(productId ?? "", {
    skip: !productId,
  });
  const product = productQuery.data;

  const sourceId = productId
    ? product?.crawl?.sourceId
    : sourceParam;

  const pagesQuery = useGetSourcePagesQuery(sourceId ?? "", {
    skip: !sourceId,
  });

  const source = pagesQuery.data?.source;
  const pages = useMemo(
    () => pagesQuery.data?.pages ?? [],
    [pagesQuery.data]
  );

  // Map normalized URL -> page, so links inside the content can switch pages.
  const pagesByUrl = useMemo(() => {
    const map = new Map<string, CrawledPage>();
    for (const page of pages) {
      const key = normalizeUrl(page.url);
      if (key) map.set(key, page);
    }
    return map;
  }, [pages]);

  const requestedUrl = searchParams.get("page");
  const rootKey = source ? normalizeUrl(source.rootUrl) : null;

  const currentPage =
    (requestedUrl &&
      pagesByUrl.get(normalizeUrl(requestedUrl) ?? "")) ||
    (rootKey && pagesByUrl.get(rootKey)) ||
    pages[0];

  const showPage = (page: CrawledPage) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", page.url);
    setSearchParams(next, { replace: true });
    document
      .querySelector(".md-site")
      ?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const brand = product?.name || hostName(source?.rootUrl) || "Website";
  const isReady = source?.status === "completed";
  const isLoading =
    productQuery.isLoading || pagesQuery.isLoading;
  const loadError = productQuery.error ?? pagesQuery.error;

  const demoToken = product?.demoToken;
  // Same as a customer's own button: open the chat widget's demo options.
  const openDemo = () =>
    (
      window as Window & { MetaMateWidget?: { openDemo: () => void } }
    ).MetaMateWidget?.openDemo();

  useEffect(() => {
    document.title = `${brand} · MetaMate preview`;
  }, [brand]);

  // Load the same snippet customers paste, so the preview shows the real chatbot.
  useEffect(() => {
    if (!demoToken) return;

    const script = document.createElement("script");
    script.src = "/widget.js";
    script.async = true;
    script.dataset.id = demoToken;
    document.body.appendChild(script);

    return () => {
      (
        window as Window & { MetaMateWidget?: { destroy: () => void } }
      ).MetaMateWidget?.destroy();
      script.remove();
    };
  }, [demoToken]);

  // Links to crawled pages stay in the preview; everything else opens a new tab.
  const MarkdownLink = ({
    href,
    children,
    ...rest
  }: ComponentProps<"a">) => {
    const target = href
      ? pagesByUrl.get(
          normalizeUrl(href, currentPage?.url) ?? ""
        )
      : undefined;

    if (target) {
      return (
        <a
          {...rest}
          href={target.url}
          onClick={(event: MouseEvent) => {
            event.preventDefault();
            showPage(target);
          }}
        >
          {children}
        </a>
      );
    }

    const absolute = href
      ? (() => {
          try {
            return new URL(href, currentPage?.url).toString();
          } catch {
            return undefined;
          }
        })()
      : undefined;

    return (
      <a
        {...rest}
        href={absolute}
        target="_blank"
        rel="noreferrer noopener"
      >
        {children}
      </a>
    );
  };

  const MarkdownImage = ({ src, alt }: ComponentProps<"img">) => {
    if (typeof src !== "string") return null;

    let absolute: string;
    try {
      absolute = new URL(src, currentPage?.url).toString();
    } catch {
      return null;
    }

    return (
      <img
        src={absolute}
        alt={alt ?? ""}
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    );
  };

  const renderBody = () => {
    if (isLoading) {
      return (
        <div className="md-site-empty">
          <CircularProgress size={26} />
        </div>
      );
    }

    if (loadError) {
      return (
        <div className="md-site-empty">
          <Alert severity="error">{getApiErrorMessage(loadError)}</Alert>
        </div>
      );
    }

    if (!source) {
      return (
        <div className="md-site-empty">
          <h2>Not crawled yet</h2>
          <p>
            This product's website hasn't been crawled. Re-crawl it
            from the Products tab.
          </p>
        </div>
      );
    }

    if (!currentPage) {
      return (
        <div className="md-site-empty">
          <h2>
            {source.status === "failed"
              ? "The crawl failed"
              : "No pages stored"}
          </h2>
          <p>
            {source.errorMessage ??
              "The crawl didn't store any page content."}
          </p>
        </div>
      );
    }

    return (
      <article className="md-site-content">
        <Markdown
          remarkPlugins={[remarkGfm]}
          components={{ a: MarkdownLink, img: MarkdownImage }}
        >
          {currentPage.content}
        </Markdown>
      </article>
    );
  };

  return (
    <div className="md-guest md-preview-window">
      <div className="md-preview-strip">
        <strong>
          Meta<span>Mate</span> preview
        </strong>

        {source ? (
          <div className="md-preview-meta">
            <CrawlStatusChip
              status={source.status}
              errorMessage={source.errorMessage}
            />
            <span>{source.pagesCrawled} pages</span>
            <span>{source.chunksCount} chunks</span>
            <span>Crawled {formatDateTime(source.updatedAt)}</span>
          </div>
        ) : (
          <div className="md-preview-meta" />
        )}

        {product ? (
          <Button
            size="small"
            variant="outlined"
            startIcon={<CodeOutlined />}
            onClick={() => setEmbedOpen(true)}
          >
            Embed code
          </Button>
        ) : (
          source && (
            <small className="md-preview-note">
              Create a product for this website to get the chatbot and
              embed code.
            </small>
          )
        )}

        <Tooltip title="Close preview window">
          <IconButton
            size="small"
            aria-label="Close preview window"
            onClick={() => window.close()}
          >
            <CloseOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      </div>

      <div className="md-site">
        <header className="md-site-bar">
          <div className="md-site-brand">
            <span className="md-site-logo">
              {brand.charAt(0).toUpperCase()}
            </span>
            <strong>{brand}</strong>
          </div>

          <nav className="md-site-nav" aria-label="Crawled pages">
            {pages.map((page) => (
              <Tooltip key={page.url} title={page.url}>
                <button
                  type="button"
                  className={
                    page === currentPage ? "md-site-nav-active" : ""
                  }
                  onClick={() => showPage(page)}
                >
                  {pageLabel(page)}
                </button>
              </Tooltip>
            ))}
          </nav>

          {demoToken && (
            <Tooltip
              title={
                isReady
                  ? "Demo now or schedule for later, inside the chat"
                  : "Available once the website crawl has completed"
              }
            >
              <span className="md-site-cta">
                <Button
                  variant="contained"
                  startIcon={<VideoCallOutlined />}
                  disabled={!isReady}
                  onClick={openDemo}
                >
                  Book a demo
                </Button>
              </span>
            </Tooltip>
          )}
        </header>

        <div className="md-site-body">{renderBody()}</div>

        {currentPage && (
          <footer className="md-site-footer">
            <span>Crawled from {currentPage.url}</span>
            <a
              className="md-link"
              href={currentPage.url}
              target="_blank"
              rel="noreferrer noopener"
            >
              Open original <OpenInNewOutlined fontSize="inherit" />
            </a>
          </footer>
        )}
      </div>

      {product && (
        <EmbedCodeDialog
          open={embedOpen}
          onClose={() => setEmbedOpen(false)}
          productName={product.name}
          demoToken={product.demoToken}
          ready={isReady}
        />
      )}
    </div>
  );
}
