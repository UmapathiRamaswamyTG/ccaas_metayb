import { useState } from "react";
import type { FormEvent } from "react";

import {
  Alert,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";

import RefreshOutlined from "@mui/icons-material/RefreshOutlined";
import DeleteOutline from "@mui/icons-material/DeleteOutlineOutlined";
import TravelExploreOutlined from "@mui/icons-material/TravelExploreOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";

import {
  useCrawlWebsiteMutation,
  useDeleteKnowledgeSourceMutation,
  useGetKnowledgeSourcesQuery,
} from "../../store/api/knowledgeApi";
import type { KnowledgeSource } from "../../store/api/knowledgeApi";
import { getApiErrorMessage } from "../../utils/apiError";
import { isSafeHttpUrl } from "../../utils/url";
import { openPreviewWindow } from "../../config/navigation";
import { formatDateTime } from "../../utils/date";
import CrawlStatusChip from "./CrawlStatusChip";

const DEFAULT_MAX_PAGES = 50;
const DEFAULT_MAX_DEPTH = 2;

export default function WebsiteCrawlPanel() {
  const [url, setUrl] = useState("");
  const [maxPages, setMaxPages] = useState(DEFAULT_MAX_PAGES);
  const [maxDepth, setMaxDepth] = useState(DEFAULT_MAX_DEPTH);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [crawlWebsite, { isLoading: isCrawling }] =
    useCrawlWebsiteMutation();

  const [deleteSource] =
    useDeleteKnowledgeSourceMutation();

  // While a crawl runs, poll so the "processing" row shows up.
  const {
    data: sources = [],
    isLoading,
    isError,
    error: loadError,
    refetch,
  } = useGetKnowledgeSourcesQuery(undefined, {
    pollingInterval: isCrawling ? 5000 : 0,
  });

  const handleCrawl = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    if (!isSafeHttpUrl(url)) {
      setError("Enter a valid http(s) website URL.");
      return;
    }

    try {
      await crawlWebsite({
        url: url.trim(),
        maxPages,
        maxDepth,
      }).unwrap();

      setUrl("");
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleRecrawl = async (source: KnowledgeSource) => {
    setError("");
    setBusyId(source.id);

    try {
      await crawlWebsite({
        url: source.rootUrl,
        maxPages: source.maxPages,
        maxDepth: source.maxDepth,
        ...(source.departmentId
          ? { departmentId: source.departmentId }
          : {}),
      }).unwrap();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (source: KnowledgeSource) => {
    if (
      !window.confirm(
        `Delete the crawl for ${source.rootUrl} and all its stored content?`
      )
    ) {
      return;
    }

    setError("");
    setBusyId(source.id);

    try {
      await deleteSource(source.id).unwrap();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <section className="md-panel">
        <div className="md-section-header">
          <h3>Crawl a website</h3>
        </div>

        <p className="md-hint">
          MetaMate reads the pages of the website and stores
          them in the AI knowledge base.
        </p>

        <form
          className="md-crawl-form"
          onSubmit={handleCrawl}
          style={{ marginTop: 16 }}
        >
          <label>
            Website URL
            <input
              required
              type="url"
              value={url}
              disabled={isCrawling}
              placeholder="https://www.example.com"
              onChange={(event) => {
                setUrl(event.target.value);
                setError("");
              }}
            />
          </label>

          <label>
            Max pages
            <input
              type="number"
              min={1}
              max={500}
              value={maxPages}
              disabled={isCrawling}
              onChange={(event) =>
                setMaxPages(Number(event.target.value) || DEFAULT_MAX_PAGES)
              }
            />
          </label>

          <label>
            Max depth
            <input
              type="number"
              min={0}
              max={5}
              value={maxDepth}
              disabled={isCrawling}
              onChange={(event) =>
                setMaxDepth(Number(event.target.value))
              }
            />
          </label>

          <Button
            type="submit"
            variant="contained"
            disabled={isCrawling || !url.trim()}
            startIcon={
              isCrawling ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <TravelExploreOutlined />
              )
            }
            sx={{ height: 46 }}
          >
            {isCrawling ? "Crawling…" : "Start crawl"}
          </Button>
        </form>

        {isCrawling && (
          <p className="md-hint">
            Crawling can take up to 2 minutes. You can keep
            this page open.
          </p>
        )}

        {error && (
          <Alert
            severity="error"
            onClose={() => setError("")}
            sx={{ mt: 2 }}
          >
            {error}
          </Alert>
        )}
      </section>

      <section className="md-panel">
        <div className="md-section-header">
          <h3>Crawled websites</h3>

          <Tooltip title="Refresh">
            <IconButton onClick={() => refetch()}>
              <RefreshOutlined />
            </IconButton>
          </Tooltip>
        </div>

        {isLoading ? (
          <div className="md-empty">
            <CircularProgress size={24} />
          </div>
        ) : isError ? (
          <Alert severity="error" sx={{ mt: 2 }}>
            {getApiErrorMessage(loadError)}
          </Alert>
        ) : sources.length === 0 ? (
          <div className="md-empty">
            <h3>No websites crawled yet</h3>
            <p>Start a crawl above to build the knowledge base.</p>
          </div>
        ) : (
          <div className="md-table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  <th>Website</th>
                  <th>Status</th>
                  <th>Pages</th>
                  <th>Chunks</th>
                  <th>Updated</th>
                  <th>Preview</th>
                  <th className="md-th-actions">Actions</th>
                </tr>
              </thead>

              <tbody>
                {sources.map((source) => {
                  const busy =
                    busyId === source.id ||
                    source.status === "processing";

                  return (
                    <tr key={source.id}>
                      <td>
                        <a
                          href={source.rootUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          {source.rootUrl}
                        </a>
                      </td>

                      <td>
                        <CrawlStatusChip
                          status={source.status}
                          errorMessage={source.errorMessage}
                        />
                      </td>

                      <td>{source.pagesCrawled}</td>
                      <td>{source.chunksCount}</td>
                      <td>{formatDateTime(source.updatedAt)}</td>

                      <td>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<VisibilityOutlined />}
                          disabled={source.status === "processing"}
                          onClick={() =>
                            openPreviewWindow({ sourceId: source.id })
                          }
                        >
                          Preview
                        </Button>
                      </td>

                      <td>
                        <div className="md-table-actions">
                          <Tooltip title="Re-crawl">
                            <span>
                              <IconButton
                                size="small"
                                disabled={busy || isCrawling}
                                onClick={() => handleRecrawl(source)}
                              >
                                {busyId === source.id ? (
                                  <CircularProgress size={16} />
                                ) : (
                                  <RefreshOutlined fontSize="small" />
                                )}
                              </IconButton>
                            </span>
                          </Tooltip>

                          <Tooltip title="Delete">
                            <span>
                              <IconButton
                                size="small"
                                color="error"
                                disabled={busy}
                                onClick={() => handleDelete(source)}
                              >
                                <DeleteOutline fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
