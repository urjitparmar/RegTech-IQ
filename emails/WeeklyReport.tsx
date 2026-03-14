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

const label: React.CSSProperties = {
  textTransform: "uppercase",
  letterSpacing: "0.2em",
  fontSize: "12px",
  color: "#94a3b8",
};

export type WeeklyReportEmailProps = {
  weekLabel: string;
  summary: string;
  complianceScore: number;
  topRegulations: Array<{ title: string; riskLevel: string; jurisdiction: string }>;
};

export default function WeeklyReport({
  weekLabel,
  summary,
  complianceScore,
  topRegulations,
}: WeeklyReportEmailProps) {
  return (
    <div style={container}>
      <p style={label}>Weekly Intelligence Brief</p>
      <h1 style={heading}>Week {weekLabel}</h1>

      <div style={card}>
        <p style={{ margin: 0 }}>{summary}</p>
      </div>

      <div style={card}>
        <p style={label}>Compliance Score</p>
        <h2 style={{ margin: "8px 0", color: "#00e5b0" }}>{complianceScore}/100</h2>
      </div>

      <div style={card}>
        <p style={label}>Top Regulations to Watch</p>
        <ul style={{ margin: 0, paddingLeft: "18px" }}>
          {topRegulations.map((item) => (
            <li key={item.title} style={{ marginBottom: "6px" }}>
              {item.title} ({item.jurisdiction}) - {item.riskLevel}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
