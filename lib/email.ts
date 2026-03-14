import { Resend } from "resend";
import DailyDigest from "@/emails/DailyDigest";
import UrgentAlert from "@/emails/UrgentAlert";
import TaskReminder from "@/emails/TaskReminder";
import WeeklyReport from "@/emails/WeeklyReport";

const defaultFrom = process.env.RESEND_FROM_EMAIL || "RegTech IQ <no-reply@regtechiq.com>";

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }
  return new Resend(apiKey);
}

export type DailyDigestPayload = {
  dateLabel: string;
  newRegulationsCount: number;
  topRegulations: Array<{ title: string; riskLevel: string; jurisdiction: string }>;
  highRiskAlertsCount: number;
  tasksDueCount: number;
  overdueTasksCount: number;
  complianceTrend: "up" | "down" | "flat";
  complianceDelta: number;
};

export type UrgentAlertPayload = {
  title: string;
  summary: string;
  jurisdiction: string;
  regulator: string;
  effectiveDate: string;
  regulationId: string;
};

export type TaskReminderPayload = {
  title: string;
  description: string;
  regulationTitle: string;
  regulationId: string;
  dueDate: string;
  daysRemaining: number;
};

export type WeeklyReportPayload = {
  weekLabel: string;
  summary: string;
  complianceScore: number;
  topRegulations: Array<{ title: string; riskLevel: string; jurisdiction: string }>;
};

export async function sendDailyDigest(to: string[], payload: DailyDigestPayload) {
  const resend = getResendClient();
  return resend.emails.send({
    from: defaultFrom,
    to,
    subject: `RegTech IQ Daily Briefing ${payload.dateLabel}`,
    react: DailyDigest(payload),
  });
}

export async function sendUrgentAlert(to: string[], payload: UrgentAlertPayload) {
  const resend = getResendClient();
  return resend.emails.send({
    from: defaultFrom,
    to,
    subject: `HIGH Risk Alert: ${payload.title}`,
    react: UrgentAlert(payload),
  });
}

export async function sendTaskReminder(to: string[], payload: TaskReminderPayload) {
  const resend = getResendClient();
  return resend.emails.send({
    from: defaultFrom,
    to,
    subject: `Task Due Soon: ${payload.title}`,
    react: TaskReminder(payload),
  });
}

export async function sendWeeklyReport(to: string[], payload: WeeklyReportPayload) {
  const resend = getResendClient();
  return resend.emails.send({
    from: defaultFrom,
    to,
    subject: `RegTech IQ Weekly Intelligence Brief Week ${payload.weekLabel}`,
    react: WeeklyReport(payload),
  });
}
