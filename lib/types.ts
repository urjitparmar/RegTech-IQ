export type Jurisdiction = "US" | "UK" | "EU" | "SG" | "AU";

export type Regulator =
  | "SEC"
  | "FCA"
  | "ECB"
  | "MAS"
  | "APRA"
  | "CFTC"
  | "EBA"
  | "FINRA";

export type RiskLevel = "HIGH" | "MEDIUM" | "LOW";

export type RegulationCategory =
  | "Banking"
  | "AML"
  | "Capital"
  | "Conduct"
  | "Crypto"
  | "Cybersecurity"
  | "Operational Risk"
  | "ESG"
  | "Markets";

export type ComplianceTaskStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "DONE"
  | "OVERDUE";

export type TaskPriority = "HIGH" | "MEDIUM" | "LOW";

export type AlertSeverity = "HIGH" | "MEDIUM" | "LOW";

export type PolicyStatus = "DRAFT" | "IN_REVIEW" | "APPROVED";

export interface Regulation {
  id: string;
  title: string;
  summary: string;
  jurisdiction: Jurisdiction;
  regulator: Regulator;
  riskLevel: RiskLevel;
  category: RegulationCategory;
  effectiveDate: string;
  publishedDate: string;
  sourceUrl: string;
  isRead: boolean;
}

export interface ComplianceTask {
  id: string;
  regulationId: string;
  title: string;
  description: string;
  assignedTo: string;
  status: ComplianceTaskStatus;
  dueDate: string;
  priority: TaskPriority;
  createdAt: string;
}

export interface Alert {
  id: string;
  regulationId: string;
  title: string;
  message: string;
  isRead: boolean;
  severity: AlertSeverity;
  createdAt: string;
}

export interface Policy {
  id: string;
  title: string;
  content: string;
  version: number;
  status: PolicyStatus;
  lastUpdated: string;
}

export interface DashboardKpi {
  label: string;
  value: string;
  trend: string;
  trendDirection: "up" | "down";
  helper: string;
}

export interface DeadlineItem {
  id: string;
  regulationId: string;
  deadline: string;
  status: "On Track" | "At Risk" | "Overdue";
}

export interface TrendPoint {
  week: string;
  score: number;
}

export interface RiskDistributionPoint {
  jurisdiction: string;
  high: number;
  medium: number;
  low: number;
}

export interface ComplianceScoreDriver {
  label: string;
  value: string;
}

export interface AppShellCounts {
  unreadAlertsCount: number;
  pendingTasksCount: number;
}

export interface DashboardData {
  kpis: DashboardKpi[];
  recentAlerts: Alert[];
  regulations: Regulation[];
  riskByJurisdiction: RiskDistributionPoint[];
  upcomingDeadlines: DeadlineItem[];
  complianceTrend: TrendPoint[];
  complianceScore: number;
  scoreDrivers: ComplianceScoreDriver[];
  source: "mock" | "supabase";
}

export interface RegulationDetail extends Regulation {
  relatedTasks: ComplianceTask[];
}

export interface RegulationsResponse {
  items: Regulation[];
  total: number;
  source: "mock" | "supabase";
}

export interface AlertsResponse {
  alerts: Alert[];
  regulations: Regulation[];
  source: "mock" | "supabase";
}

export interface TasksResponse {
  tasks: ComplianceTask[];
  regulations: Regulation[];
  source: "mock" | "supabase";
}

export interface ReportsData {
  complianceTrend: TrendPoint[];
  regulatoryActivityByWeek: Array<Record<string, number | string>>;
  riskDistribution: Array<{ name: string; value: number; color: string }>;
  reportRegulationCount: number;
  taskCompletionRates: Array<{ name: string; value: number }>;
  upcomingDeadlines: DeadlineItem[];
  regulations: Regulation[];
  source: "mock" | "supabase";
}

export interface CreateTaskInput {
  regulationId: string;
  title: string;
  description: string;
  assignedTo: string;
  dueDate: string;
  priority: TaskPriority;
  status?: ComplianceTaskStatus;
}

export type ComplianceCostType =
  | "staff_time"
  | "technology"
  | "consulting"
  | "training"
  | "penalty_risk";

export interface ComplianceCost {
  id: string;
  regulationId: string;
  costType: ComplianceCostType;
  amountUsd: number;
  hoursSpent: number;
  hourlyRate: number;
  description: string;
  recordedAt: string;
}

export interface NotificationSettings {
  dailyDigestEnabled: boolean;
  dailyDigestTime: string;
  urgentAlertsEnabled: boolean;
  taskRemindersEnabled: boolean;
  taskReminderDays: number;
  slackWebhookUrl: string;
  slackChannelScope: "HIGH" | "ALL" | "CUSTOM";
  inAppEnabled: boolean;
}
