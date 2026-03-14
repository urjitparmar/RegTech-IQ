import * as React from "react";

const container: React.CSSProperties = {
  backgroundColor: "#0a0f1e",
  color: "#e2e8f0",
  padding: "32px",
  fontFamily: "DM Sans, Arial, sans-serif",
};

const card: React.CSSProperties = {
  backgroundColor: "#111827",
  borderRadius: "16px",
  padding: "20px",
  marginTop: "16px",
  border: "1px solid rgba(255,255,255,0.06)",
};

const heading: React.CSSProperties = {
  fontFamily: "DM Serif Display, Georgia, serif",
  fontSize: "24px",
  margin: "0 0 12px 0",
  color: "#ffffff",
};

const accent: React.CSSProperties = {
  color: "#00e5b0",
  fontWeight: 600,
};

const label: React.CSSProperties = {
  textTransform: "uppercase",
  letterSpacing: "0.2em",
  fontSize: "12px",
  color: "#94a3b8",
};

export type DailyDigestEmailProps = {
  dateLabel: string;
  newRegulationsCount: number;
  topRegulations: Array<{ title: string; riskLevel: string; jurisdiction: string }>;
  highRiskAlertsCount: number;
  tasksDueCount: number;
  overdueTasksCount: number;
  complianceTrend: "up" | "down" | "flat";
  complianceDelta: number;
};

export default function DailyDigest({
  dateLabel,
  newRegulationsCount,
  topRegulations,
  highRiskAlertsCount,
  tasksDueCount,
  overdueTasksCount,
  complianceTrend,
  complianceDelta,
}: DailyDigestEmailProps) {
  return (
    <div style={container}>
      <p style={label}>RegTech IQ Daily Briefing</p>
      <h1 style={heading}>{dateLabel}</h1>
      <p style={{ margin: 0, color: "#cbd5f5" }}>
        Here is your morning compliance snapshot.
      </p>

      <div style={card}>
        <p style={label}>New Regulations Since Yesterday</p>
        <h2 style={{ margin: "8px 0", color: "#ffffff" }}>
          <span style={accent}>{newRegulationsCount}</span> new items
        </h2>
        <ul style={{ margin: 0, paddingLeft: "18px" }}>
          {topRegulations.map((item) => (
            <li key={item.title} style={{ marginBottom: "6px" }}>
              {item.title} ({item.jurisdiction}) - {item.riskLevel}
            </li>
          ))}
        </ul>
      </div>

      <div style={card}>
        <p style={label}>Alerts Requiring Action</p>
        <h2 style={{ margin: "8px 0", color: "#ffffff" }}>
          <span style={accent}>{highRiskAlertsCount}</span> high-risk unread alerts
        </h2>
      </div>

      <div style={card}>
        <p style={label}>Tasks Due This Week</p>
        <h2 style={{ margin: "8px 0", color: "#ffffff" }}>
          <span style={accent}>{tasksDueCount}</span> tasks due, {overdueTasksCount} overdue
        </h2>
      </div>

      <div style={card}>
        <p style={label}>Compliance Score Trend</p>
        <h2 style={{ margin: "8px 0", color: "#ffffff" }}>
          {complianceTrend === "up" ? "Trending up" : complianceTrend === "down" ? "Trending down" : "Flat"}
        </h2>
        <p style={{ margin: 0 }}>
          Change vs yesterday: {complianceDelta >= 0 ? "+" : ""}{complianceDelta}
        </p>
      </div>
    </div>
  );
}
