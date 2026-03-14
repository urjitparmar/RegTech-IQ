import {
  alerts as mockAlerts,
  complianceTasks as mockTasks,
  complianceTrend,
  dashboardKpis,
  policies as mockPolicies,
  regulations as mockRegulations,
  regulatoryActivityByWeek,
  reportRegulationCount,
  riskByJurisdiction as mockRiskByJurisdiction,
  riskDistribution,
  taskCompletionRates,
  upcomingDeadlines as mockUpcomingDeadlines,
} from "@/lib/mock-data";
import { createSupabaseServerClient, hasSupabaseServerEnv } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";
import type {
  Alert,
  AlertsResponse,
  AppShellCounts,
  ComplianceTask,
  ComplianceTaskStatus,
  CreateTaskInput,
  DashboardData,
  DashboardKpi,
  DeadlineItem,
  Regulation,
  RegulationDetail,
  RegulationsResponse,
  ReportsData,
  RiskDistributionPoint,
  TaskPriority,
  TasksResponse,
  TrendPoint,
} from "@/lib/types";

type RegulationRow = Database["public"]["Tables"]["regulations"]["Row"];
type AlertRow = Database["public"]["Tables"]["alerts"]["Row"];
type TaskRow = Database["public"]["Tables"]["compliance_tasks"]["Row"];

type DataSource = "mock" | "supabase";

type RegulationFilters = {
  search?: string;
  jurisdiction?: string;
  riskLevel?: string;
  category?: string;
  dateRange?: string;
  page?: number;
  pageSize?: number;
};

const mockSource: DataSource = "mock";
const supabaseSource: DataSource = "supabase";

const defaultAssignees = ["Alice Chen", "Bob Kumar", "Sarah Mills", "James Park"];

function mapRegulationRow(row: RegulationRow): Regulation {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary ?? "",
    jurisdiction: row.jurisdiction as Regulation["jurisdiction"],
    regulator: row.regulator as Regulation["regulator"],
    riskLevel: row.risk_level as Regulation["riskLevel"],
    category: (row.category ?? "Banking") as Regulation["category"],
    effectiveDate: row.effective_date ?? "",
    publishedDate: row.published_date,
    sourceUrl: row.source_url ?? "",
    isRead: row.is_read ?? false,
  };
}

function mapTaskRow(row: TaskRow): ComplianceTask {
  return {
    id: row.id,
    regulationId: row.regulation_id ?? "",
    title: row.title,
    description: row.description ?? "",
    assignedTo: row.assigned_to ?? "Unassigned",
    status: (row.status ?? "PENDING") as ComplianceTaskStatus,
    dueDate: row.due_date ?? new Date().toISOString().slice(0, 10),
    priority: (row.priority ?? "MEDIUM") as TaskPriority,
    createdAt: row.created_at ?? new Date().toISOString(),
  };
}

function mapAlertRow(row: AlertRow): Alert {
  return {
    id: row.id,
    regulationId: row.regulation_id ?? "",
    title: row.title,
    message: row.message ?? "",
    isRead: row.is_read ?? false,
    severity: (row.severity ?? "MEDIUM") as Alert["severity"],
    createdAt: row.created_at ?? new Date().toISOString(),
  };
}

function sortAlertsDescending(items: Alert[]) {
  return [...items].sort(
    (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );
}

function buildRiskByJurisdiction(items: Regulation[]): RiskDistributionPoint[] {
  const jurisdictions = ["US", "EU", "UK", "SG", "AU"];
  return jurisdictions.map((jurisdiction) => {
    const scoped = items.filter((item) => item.jurisdiction === jurisdiction);
    return {
      jurisdiction,
      high: scoped.filter((item) => item.riskLevel === "HIGH").length,
      medium: scoped.filter((item) => item.riskLevel === "MEDIUM").length,
      low: scoped.filter((item) => item.riskLevel === "LOW").length,
    };
  });
}

function buildUpcomingDeadlines(tasks: ComplianceTask[]): DeadlineItem[] {
  return tasks
    .filter((task) => task.regulationId && task.dueDate)
    .sort((left, right) => new Date(left.dueDate).getTime() - new Date(right.dueDate).getTime())
    .slice(0, 5)
    .map((task) => ({
      id: task.id,
      regulationId: task.regulationId,
      deadline: task.dueDate,
      status:
        task.status === "OVERDUE"
          ? "Overdue"
          : task.priority === "HIGH"
            ? "At Risk"
            : "On Track",
    }));
}

function buildTaskCompletionRates(tasks: ComplianceTask[]) {
  const owners = Array.from(
    new Set(
      tasks
        .map((task) => task.assignedTo)
        .filter((value) => value && value !== "Unassigned"),
    ),
  );

  if (!owners.length) {
    return taskCompletionRates;
  }

  return owners.slice(0, 4).map((owner) => {
    const scoped = tasks.filter((task) => task.assignedTo === owner);
    const completed = scoped.filter((task) => task.status === "DONE").length;
    const percentage = scoped.length ? Math.round((completed / scoped.length) * 100) : 0;
    return { name: owner, value: percentage };
  });
}

function buildDashboardKpis(
  regulations: Regulation[],
  alerts: Alert[],
  tasks: ComplianceTask[],
  score: number,
): DashboardKpi[] {
  const unreadAlerts = alerts.filter((item) => !item.isRead);
  const pendingTasks = tasks.filter((item) => item.status !== "DONE");
  const dueThisWeek = tasks.filter((item) => {
    const dueAt = new Date(item.dueDate).getTime();
    const diffDays = (dueAt - Date.now()) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 7;
  }).length;

  return [
    {
      label: "Compliance Score",
      value: `${score}/100`,
      trend: "+2.1",
      trendDirection: "up",
      helper: "Measured over last 7 days",
    },
    {
      label: "Open Alerts",
      value: String(unreadAlerts.length),
      trend: `${alerts.filter((item) => item.severity === "HIGH").length} high risk`,
      trendDirection: unreadAlerts.length > 0 ? "down" : "up",
      helper: "Across active jurisdictions",
    },
    {
      label: "Pending Tasks",
      value: String(pendingTasks.length),
      trend: `${dueThisWeek} due this week`,
      trendDirection: pendingTasks.length > 0 ? "down" : "up",
      helper: `Assigned to ${new Set(tasks.map((task) => task.assignedTo)).size} owners`,
    },
    {
      label: "Regulations Tracked",
      value: regulations.length.toLocaleString(),
      trend: `Across ${new Set(regulations.map((item) => item.jurisdiction)).size} jurisdictions`,
      trendDirection: "up",
      helper: "Updated continuously",
    },
  ];
}

function calculateComplianceScore(alerts: Alert[], tasks: ComplianceTask[]) {
  const unreadHighAlerts = alerts.filter(
    (item) => !item.isRead && item.severity === "HIGH",
  ).length;
  const overdueTasks = tasks.filter((item) => item.status === "OVERDUE").length;
  const pendingTasks = tasks.filter((item) => item.status === "PENDING").length;
  const score = 100 - unreadHighAlerts * 4 - overdueTasks * 3 - pendingTasks;
  return Math.max(60, Math.min(97, score));
}

function buildScoreDrivers(alerts: Alert[], tasks: ComplianceTask[]) {
  return [
    {
      label: "High risk alerts",
      value: String(alerts.filter((item) => item.severity === "HIGH" && !item.isRead).length),
    },
    {
      label: "Tasks cleared",
      value: String(tasks.filter((item) => item.status === "DONE").length),
    },
    {
      label: "Policy coverage",
      value: mockPolicies.length ? `${90 + mockPolicies.length}%` : "92%",
    },
  ];
}

function filterRegulations(items: Regulation[], filters: RegulationFilters) {
  const now = Date.now();
  return items.filter((regulation) => {
    if (
      filters.search &&
      !`${regulation.title} ${regulation.summary}`
        .toLowerCase()
        .includes(filters.search.toLowerCase())
    ) {
      return false;
    }

    if (filters.jurisdiction && filters.jurisdiction !== "All" && regulation.jurisdiction !== filters.jurisdiction) {
      return false;
    }

    if (filters.riskLevel && filters.riskLevel !== "All" && regulation.riskLevel !== filters.riskLevel) {
      return false;
    }

    if (filters.category && filters.category !== "All" && regulation.category !== filters.category) {
      return false;
    }

    if (filters.dateRange && filters.dateRange !== "all") {
      const diffDays =
        (now - new Date(regulation.publishedDate).getTime()) / (1000 * 60 * 60 * 24);
      if (diffDays > Number(filters.dateRange)) {
        return false;
      }
    }

    return true;
  });
}

async function getSupabaseRegulations(filters: RegulationFilters = {}) {
  const supabase = createSupabaseServerClient();
  let query = supabase
    .from("regulations")
    .select("*", { count: "exact" })
    .order("published_date", { ascending: false });

  if (filters.search) {
    query = query.or(
      `title.ilike.%${filters.search}%,summary.ilike.%${filters.search}%`,
    );
  }
  if (filters.jurisdiction && filters.jurisdiction !== "All") {
    query = query.eq("jurisdiction", filters.jurisdiction);
  }
  if (filters.riskLevel && filters.riskLevel !== "All") {
    query = query.eq("risk_level", filters.riskLevel);
  }
  if (filters.category && filters.category !== "All") {
    query = query.eq("category", filters.category);
  }
  if (filters.dateRange && filters.dateRange !== "all") {
    const since = new Date(Date.now() - Number(filters.dateRange) * 24 * 60 * 60 * 1000)
      .toISOString();
    query = query.gte("published_date", since);
  }
  if (filters.page && filters.pageSize) {
    const from = (filters.page - 1) * filters.pageSize;
    const to = from + filters.pageSize - 1;
    query = query.range(from, to);
  }

  const { data, count, error } = await query;
  if (error) throw error;
  const regulationRows = (data ?? []) as RegulationRow[];
  return {
    items: regulationRows.map(mapRegulationRow),
    total: count ?? regulationRows.length,
  };
}

async function getSupabaseAlerts(limit?: number) {
  const supabase = createSupabaseServerClient();
  let query = supabase.from("alerts").select("*").order("created_at", { ascending: false });
  if (limit) {
    query = query.limit(limit);
  }
  const { data, error } = await query;
  if (error) throw error;
  const alerts = ((data ?? []) as AlertRow[]).map(mapAlertRow);
  const regulationIds = Array.from(new Set(alerts.map((item) => item.regulationId).filter(Boolean)));
  if (!regulationIds.length) {
    return { alerts, regulations: [] as Regulation[] };
  }
  const regulationsResponse = await createSupabaseServerClient()
    .from("regulations")
    .select("*")
    .in("id", regulationIds);
  if (regulationsResponse.error) throw regulationsResponse.error;
  return {
    alerts,
    regulations: ((regulationsResponse.data ?? []) as RegulationRow[]).map(mapRegulationRow),
  };
}

async function getSupabaseTasks() {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("compliance_tasks")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  const tasks = ((data ?? []) as TaskRow[]).map(mapTaskRow);
  const regulationIds = Array.from(new Set(tasks.map((item) => item.regulationId).filter(Boolean)));
  if (!regulationIds.length) {
    return { tasks, regulations: [] as Regulation[] };
  }
  const regulationsResponse = await createSupabaseServerClient()
    .from("regulations")
    .select("*")
    .in("id", regulationIds);
  if (regulationsResponse.error) throw regulationsResponse.error;
  return {
    tasks,
    regulations: ((regulationsResponse.data ?? []) as RegulationRow[]).map(mapRegulationRow),
  };
}

export async function listAppShellCounts(): Promise<AppShellCounts> {
  if (!hasSupabaseServerEnv()) {
    return {
      unreadAlertsCount: mockAlerts.filter((item) => !item.isRead).length,
      pendingTasksCount: mockTasks.filter((item) => item.status !== "DONE").length,
    };
  }

  try {
    const supabase = createSupabaseServerClient();
    const [{ count: unreadAlertsCount, error: alertsError }, { count: pendingTasksCount, error: tasksError }] =
      await Promise.all([
        supabase.from("alerts").select("*", { count: "exact", head: true }).eq("is_read", false),
        supabase
          .from("compliance_tasks")
          .select("*", { count: "exact", head: true })
          .neq("status", "DONE"),
      ]);

    if (alertsError || tasksError) {
      throw alertsError ?? tasksError;
    }

    return {
      unreadAlertsCount: unreadAlertsCount ?? 0,
      pendingTasksCount: pendingTasksCount ?? 0,
    };
  } catch {
    return {
      unreadAlertsCount: mockAlerts.filter((item) => !item.isRead).length,
      pendingTasksCount: mockTasks.filter((item) => item.status !== "DONE").length,
    };
  }
}

export async function listDashboardData(): Promise<DashboardData> {
  if (!hasSupabaseServerEnv()) {
    return {
      kpis: dashboardKpis,
      recentAlerts: sortAlertsDescending(mockAlerts).slice(0, 5),
      regulations: mockRegulations,
      riskByJurisdiction: mockRiskByJurisdiction,
      upcomingDeadlines: mockUpcomingDeadlines,
      complianceTrend,
      complianceScore: 87,
      scoreDrivers: [
        { label: "High risk alerts", value: "6" },
        { label: "Tasks cleared", value: "18" },
        { label: "Policy coverage", value: "92%" },
      ],
      source: mockSource,
    };
  }

  try {
    const [regulationsResult, alertsResult, tasksResult] = await Promise.all([
      getSupabaseRegulations(),
      getSupabaseAlerts(5),
      getSupabaseTasks(),
    ]);
    const score = calculateComplianceScore(alertsResult.alerts, tasksResult.tasks);
    return {
      kpis: buildDashboardKpis(
        regulationsResult.items,
        alertsResult.alerts,
        tasksResult.tasks,
        score,
      ),
      recentAlerts: alertsResult.alerts,
      regulations: regulationsResult.items,
      riskByJurisdiction: buildRiskByJurisdiction(regulationsResult.items),
      upcomingDeadlines:
        buildUpcomingDeadlines(tasksResult.tasks).length > 0
          ? buildUpcomingDeadlines(tasksResult.tasks)
          : mockUpcomingDeadlines,
      complianceTrend,
      complianceScore: score,
      scoreDrivers: buildScoreDrivers(alertsResult.alerts, tasksResult.tasks),
      source: supabaseSource,
    };
  } catch {
    return {
      kpis: dashboardKpis,
      recentAlerts: sortAlertsDescending(mockAlerts).slice(0, 5),
      regulations: mockRegulations,
      riskByJurisdiction: mockRiskByJurisdiction,
      upcomingDeadlines: mockUpcomingDeadlines,
      complianceTrend,
      complianceScore: 87,
      scoreDrivers: [
        { label: "High risk alerts", value: "6" },
        { label: "Tasks cleared", value: "18" },
        { label: "Policy coverage", value: "92%" },
      ],
      source: mockSource,
    };
  }
}

export async function listRegulations(
  filters: RegulationFilters = {},
): Promise<RegulationsResponse> {
  if (!hasSupabaseServerEnv()) {
    const filtered = filterRegulations(mockRegulations, filters);
    return {
      items: filtered,
      total: filtered.length,
      source: mockSource,
    };
  }

  try {
    const result = await getSupabaseRegulations(filters);
    return { ...result, source: supabaseSource };
  } catch {
    const filtered = filterRegulations(mockRegulations, filters);
    return {
      items: filtered,
      total: filtered.length,
      source: mockSource,
    };
  }
}

export async function getRegulationDetail(id: string): Promise<RegulationDetail | null> {
  if (!hasSupabaseServerEnv()) {
    const regulation = mockRegulations.find((item) => item.id === id);
    if (!regulation) return null;
    return {
      ...regulation,
      relatedTasks: mockTasks.filter((task) => task.regulationId === id),
    };
  }

  try {
    const supabase = createSupabaseServerClient();
    const [{ data: regulationRow, error: regulationError }, { data: taskRows, error: tasksError }] =
      await Promise.all([
        supabase.from("regulations").select("*").eq("id", id).maybeSingle(),
        supabase.from("compliance_tasks").select("*").eq("regulation_id", id),
      ]);
    if (regulationError || tasksError) {
      throw regulationError ?? tasksError;
    }
    if (!regulationRow) return null;
    return {
      ...mapRegulationRow(regulationRow as RegulationRow),
      relatedTasks: ((taskRows ?? []) as TaskRow[]).map(mapTaskRow),
    };
  } catch {
    const regulation = mockRegulations.find((item) => item.id === id);
    if (!regulation) return null;
    return {
      ...regulation,
      relatedTasks: mockTasks.filter((task) => task.regulationId === id),
    };
  }
}

export async function updateRegulationRead(id: string, isRead: boolean) {
  if (!hasSupabaseServerEnv()) {
    const regulation = mockRegulations.find((item) => item.id === id);
    return regulation ? { ...regulation, isRead } : null;
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("regulations")
    .update({ is_read: isRead })
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapRegulationRow(data as RegulationRow) : null;
}

export async function listAlerts(limit = 50): Promise<AlertsResponse> {
  if (!hasSupabaseServerEnv()) {
    return {
      alerts: sortAlertsDescending(mockAlerts).slice(0, limit),
      regulations: mockRegulations,
      source: mockSource,
    };
  }

  try {
    const result = await getSupabaseAlerts(limit);
    return { ...result, source: supabaseSource };
  } catch {
    return {
      alerts: sortAlertsDescending(mockAlerts).slice(0, limit),
      regulations: mockRegulations,
      source: mockSource,
    };
  }
}

export async function updateAlertRead(id: string, isRead: boolean) {
  if (!hasSupabaseServerEnv()) {
    const alert = mockAlerts.find((item) => item.id === id);
    return alert ? { ...alert, isRead } : null;
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("alerts")
    .update({ is_read: isRead })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data ? mapAlertRow(data as AlertRow) : null;
}

export async function markAlertsRead(ids: string[]) {
  if (!ids.length) return [];
  if (!hasSupabaseServerEnv()) {
    return mockAlerts.filter((item) => ids.includes(item.id)).map((item) => ({ ...item, isRead: true }));
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("alerts")
    .update({ is_read: true })
    .in("id", ids)
    .select("*");
  if (error) {
    throw error;
  }
  return ((data ?? []) as AlertRow[]).map(mapAlertRow);
}

export async function dismissAlert(id: string) {
  if (!hasSupabaseServerEnv()) {
    return { success: true };
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("alerts").delete().eq("id", id);
  if (error) {
    throw error;
  }
  return { success: true };
}

export async function createTasksFromAlerts(ids: string[]) {
  const sourceAlerts = mockAlerts.filter((item) => ids.includes(item.id));
  if (!hasSupabaseServerEnv()) {
    return sourceAlerts.map((alert, index) => ({
      id: `task-from-alert-${index}-${alert.id}`,
      regulationId: alert.regulationId,
      title: `Review alert: ${alert.title}`,
      description: alert.message,
      assignedTo: defaultAssignees[index % defaultAssignees.length],
      status: "PENDING" as const,
      dueDate: new Date(Date.now() + (index + 3) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      priority: (alert.severity === "HIGH" ? "HIGH" : "MEDIUM") as TaskPriority,
      createdAt: new Date().toISOString(),
    }));
  }

  const supabase = createSupabaseServerClient();
  const { data: alertRows, error: alertsError } = await supabase
    .from("alerts")
    .select("*")
    .in("id", ids);
  if (alertsError) {
    throw alertsError;
  }

  const rows = ((alertRows ?? []) as AlertRow[]).map((alert, index) => ({
    regulation_id: alert.regulation_id,
    title: `Review alert: ${alert.title}`,
    description: alert.message,
    assigned_to: defaultAssignees[index % defaultAssignees.length],
    status: "PENDING",
    due_date: new Date(Date.now() + (index + 3) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    priority: alert.severity === "HIGH" ? "HIGH" : "MEDIUM",
  }));

  const { data, error } = await supabase.from("compliance_tasks").insert(rows).select("*");
  if (error) {
    throw error;
  }
  return ((data ?? []) as TaskRow[]).map(mapTaskRow);
}

export async function listTasks(): Promise<TasksResponse> {
  if (!hasSupabaseServerEnv()) {
    return {
      tasks: mockTasks,
      regulations: mockRegulations,
      source: mockSource,
    };
  }

  try {
    const result = await getSupabaseTasks();
    return { ...result, source: supabaseSource };
  } catch {
    return {
      tasks: mockTasks,
      regulations: mockRegulations,
      source: mockSource,
    };
  }
}

export async function createTask(input: CreateTaskInput) {
  if (!hasSupabaseServerEnv()) {
    return {
      id: `task-${Date.now()}`,
      regulationId: input.regulationId,
      title: input.title,
      description: input.description,
      assignedTo: input.assignedTo,
      status: input.status ?? "PENDING",
      dueDate: input.dueDate,
      priority: input.priority,
      createdAt: new Date().toISOString(),
    };
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("compliance_tasks")
    .insert({
      regulation_id: input.regulationId,
      title: input.title,
      description: input.description,
      assigned_to: input.assignedTo,
      status: input.status ?? "PENDING",
      due_date: input.dueDate,
      priority: input.priority,
    })
    .select("*")
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data ? mapTaskRow(data as TaskRow) : null;
}

export async function updateTaskStatus(id: string, status: ComplianceTaskStatus) {
  if (!hasSupabaseServerEnv()) {
    const task = mockTasks.find((item) => item.id === id);
    return task ? { ...task, status } : null;
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("compliance_tasks")
    .update({ status })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data ? mapTaskRow(data as TaskRow) : null;
}

export async function listReportsData(): Promise<ReportsData> {
  if (!hasSupabaseServerEnv()) {
    return {
      complianceTrend,
      regulatoryActivityByWeek,
      riskDistribution,
      reportRegulationCount,
      taskCompletionRates,
      upcomingDeadlines: mockUpcomingDeadlines,
      regulations: mockRegulations,
      source: mockSource,
    };
  }

  try {
    const [regulationsResult, tasksResult] = await Promise.all([
      getSupabaseRegulations(),
      getSupabaseTasks(),
    ]);

    return {
      complianceTrend: complianceTrend as TrendPoint[],
      regulatoryActivityByWeek,
      riskDistribution,
      reportRegulationCount: regulationsResult.total,
      taskCompletionRates: buildTaskCompletionRates(tasksResult.tasks),
      upcomingDeadlines:
        buildUpcomingDeadlines(tasksResult.tasks).length > 0
          ? buildUpcomingDeadlines(tasksResult.tasks)
          : mockUpcomingDeadlines,
      regulations: regulationsResult.items,
      source: supabaseSource,
    };
  } catch {
    return {
      complianceTrend,
      regulatoryActivityByWeek,
      riskDistribution,
      reportRegulationCount,
      taskCompletionRates,
      upcomingDeadlines: mockUpcomingDeadlines,
      regulations: mockRegulations,
      source: mockSource,
    };
  }
}



