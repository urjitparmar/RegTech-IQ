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

export type TaskReminderEmailProps = {
  title: string;
  description: string;
  regulationTitle: string;
  regulationId: string;
  dueDate: string;
  daysRemaining: number;
};

export default function TaskReminder({
  title,
  description,
  regulationTitle,
  regulationId,
  dueDate,
  daysRemaining,
}: TaskReminderEmailProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const link = `${appUrl}/tasks`;

  return (
    <div style={container}>
      <p style={{ textTransform: "uppercase", letterSpacing: "0.2em", fontSize: "12px", color: "#ef9f27" }}>
        Task Reminder
      </p>
      <h1 style={heading}>{title}</h1>

      <div style={card}>
        <p style={{ margin: "0 0 8px 0" }}>{description || "Compliance task due soon."}</p>
        <p style={{ margin: "0 0 4px 0", color: "#cbd5f5" }}>Regulation: {regulationTitle}</p>
        <p style={{ margin: "0 0 4px 0", color: "#cbd5f5" }}>Due date: {dueDate}</p>
        <p style={{ margin: "0 0 4px 0", color: "#cbd5f5" }}>Days remaining: {daysRemaining}</p>
        <a href={link} style={button}>Mark task complete</a>
      </div>
    </div>
  );
}
