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

const button: React.CSSProperties = {
  display: "inline-block",
  backgroundColor: "#00e5b0",
  color: "#0a0f1e",
  padding: "10px 18px",
  borderRadius: "10px",
  textDecoration: "none",
  fontWeight: 600,
  marginTop: "16px",
};

export type UrgentAlertEmailProps = {
  title: string;
  summary: string;
  jurisdiction: string;
  regulator: string;
  effectiveDate: string;
  regulationId: string;
};

export default function UrgentAlert({
  title,
  summary,
  jurisdiction,
  regulator,
  effectiveDate,
  regulationId,
}: UrgentAlertEmailProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const link = `${appUrl}/regulations/${regulationId}`;

  return (
    <div style={container}>
      <p style={{ textTransform: "uppercase", letterSpacing: "0.2em", fontSize: "12px", color: "#ff4560" }}>
        High Risk Alert
      </p>
      <h1 style={heading}>{title}</h1>

      <div style={card}>
        <p style={{ margin: 0 }}>{summary}</p>
        <div style={{ marginTop: "12px", fontSize: "14px", color: "#cbd5f5" }}>
          <p>Jurisdiction: {jurisdiction} ({regulator})</p>
          <p>Effective date: {effectiveDate || "TBD"}</p>
        </div>
        <a href={link} style={button}>View in RegTech IQ</a>
      </div>
    </div>
  );
}
