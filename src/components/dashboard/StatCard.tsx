import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value?: string | number;
  icon: ReactNode;
  description: string;
  color?: string;
}

export default function StatCard({
  title,
  value = "—",
  icon,
  description,
  color = "#C8F58D",
}: StatCardProps) {
  return (
    <article className="md-stat-card">
      <div
        className="md-stat-icon"
        style={{
          color,
          background: `${color}15`,
        }}
      >
        {icon}
      </div>

      <div className="md-stat-title">{title}</div>

      <div className="md-stat-value">{value}</div>

      <div className="md-stat-description">
        {description}
      </div>
    </article>
  );
}