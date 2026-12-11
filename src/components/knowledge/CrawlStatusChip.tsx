import { Tooltip } from "@mui/material";

interface CrawlStatusChipProps {
  status: string | null | undefined;
  errorMessage?: string | null;
}

export default function CrawlStatusChip({
  status,
  errorMessage,
}: CrawlStatusChipProps) {
  const label = status || "not crawled";

  const chip = (
    <span className={`md-status md-status-${label.replace(/\s+/g, "-")}`}>
      <i />
      {label}
    </span>
  );

  return errorMessage ? (
    <Tooltip title={errorMessage} arrow>
      {chip}
    </Tooltip>
  ) : (
    chip
  );
}
