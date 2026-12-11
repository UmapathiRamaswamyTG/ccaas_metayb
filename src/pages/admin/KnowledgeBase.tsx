import { useSearchParams } from "react-router-dom";
import { Tab, Tabs } from "@mui/material";

import WebsiteCrawlPanel from "../../components/knowledge/WebsiteCrawlPanel";
import ProductsPanel from "../../components/products/ProductsPanel";

const TABS = [
  { value: "crawl", label: "Website crawl" },
  { value: "products", label: "Products" },
] as const;

type TabValue = (typeof TABS)[number]["value"];

export default function KnowledgeBase() {
  const [searchParams, setSearchParams] = useSearchParams();

  const tab: TabValue =
    searchParams.get("tab") === "products"
      ? "products"
      : "crawl";

  return (
    <>
      <div className="md-heading">
        <div className="md-eyebrow">CONFIGURATION</div>

        <h1>Knowledge base</h1>

        <p>
          Crawl websites and configure products so MetaMate can
          answer questions about them.
        </p>
      </div>

      <Tabs
        className="md-tabs"
        value={tab}
        onChange={(_event, value: TabValue) =>
          setSearchParams({ tab: value }, { replace: true })
        }
      >
        {TABS.map((item) => (
          <Tab
            key={item.value}
            value={item.value}
            label={item.label}
            sx={{ textTransform: "none", fontWeight: 600 }}
          />
        ))}
      </Tabs>

      {tab === "crawl" ? (
        <WebsiteCrawlPanel />
      ) : (
        <ProductsPanel />
      )}
    </>
  );
}
