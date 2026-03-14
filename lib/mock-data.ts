import type {
  Alert,
  ComplianceTask,
  DashboardKpi,
  DeadlineItem,
  Policy,
  Regulation,
  RiskDistributionPoint,
  TrendPoint,
  ComplianceCost,
} from "@/lib/types";

export const regulations: Regulation[] = [
  {
    id: "reg-sec-10c-1a",
    title: "SEC Rule 10c-1a Securities Lending Transparency",
    summary:
      "Introduces public reporting and data submission requirements for securities lending transactions, increasing transparency and control expectations for broker-dealers and agents.",
    jurisdiction: "US",
    regulator: "SEC",
    riskLevel: "HIGH",
    category: "Banking",
    effectiveDate: "2026-01-02",
    publishedDate: "2025-12-15T09:00:00Z",
    sourceUrl: "https://www.sec.gov",
    isRead: false,
  },
  {
    id: "reg-fca-ps25-3",
    title: "FCA PS25/3 Consumer Duty Annual Review",
    summary:
      "Clarifies expectations for annual consumer duty board reviews, evidencing fair outcomes and remediation of customer harm across banking products.",
    jurisdiction: "UK",
    regulator: "FCA",
    riskLevel: "MEDIUM",
    category: "Conduct",
    effectiveDate: "2026-03-31",
    publishedDate: "2026-02-20T08:30:00Z",
    sourceUrl: "https://www.fca.org.uk",
    isRead: false,
  },
  {
    id: "reg-ecb-dora-ict",
    title: "ECB DORA ICT Risk Management Supervisory Expectations",
    summary:
      "Sets operational resilience expectations for ICT risk governance, incident handling, and third-party technology oversight under DORA-aligned supervision.",
    jurisdiction: "EU",
    regulator: "ECB",
    riskLevel: "HIGH",
    category: "Operational Risk",
    effectiveDate: "2026-01-17",
    publishedDate: "2025-11-28T11:00:00Z",
    sourceUrl: "https://www.ecb.europa.eu",
    isRead: false,
  },
  {
    id: "reg-mas-637",
    title: "MAS Notice 637 Capital Adequacy Updates",
    summary:
      "Refines capital adequacy treatment for local institutions with updated guidance on buffers, eligible capital instruments, and risk-weighted assets.",
    jurisdiction: "SG",
    regulator: "MAS",
    riskLevel: "LOW",
    category: "Capital",
    effectiveDate: "2026-04-01",
    publishedDate: "2026-01-09T02:00:00Z",
    sourceUrl: "https://www.mas.gov.sg",
    isRead: true,
  },
  {
    id: "reg-apra-cps-230",
    title: "APRA CPS 230 Operational Risk Management",
    summary:
      "Strengthens operational risk and service provider management obligations with emphasis on business continuity, tolerance testing, and critical operations.",
    jurisdiction: "AU",
    regulator: "APRA",
    riskLevel: "MEDIUM",
    category: "Operational Risk",
    effectiveDate: "2026-07-01",
    publishedDate: "2026-01-12T04:15:00Z",
    sourceUrl: "https://www.apra.gov.au",
    isRead: false,
  },
  {
    id: "reg-cftc-swap-reporting",
    title: "CFTC Swap Reporting Final Rule",
    summary:
      "Modernizes swap data reporting requirements and obliges covered institutions to improve data accuracy, lineage, and reporting controls.",
    jurisdiction: "US",
    regulator: "CFTC",
    riskLevel: "HIGH",
    category: "Markets",
    effectiveDate: "2026-05-15",
    publishedDate: "2026-02-02T13:20:00Z",
    sourceUrl: "https://www.cftc.gov",
    isRead: false,
  },
  {
    id: "reg-fca-anti-greenwashing",
    title: "FCA Anti-Greenwashing Rule",
    summary:
      "Requires sustainability-related product and marketing statements to be fair, clear, and not misleading, increasing governance expectations around product claims.",
    jurisdiction: "UK",
    regulator: "FCA",
    riskLevel: "MEDIUM",
    category: "Conduct",
    effectiveDate: "2026-05-31",
    publishedDate: "2026-02-27T10:10:00Z",
    sourceUrl: "https://www.fca.org.uk",
    isRead: false,
  },
  {
    id: "reg-eba-esg-risks",
    title: "EBA Guidelines on ESG Risk Management",
    summary:
      "Introduces supervisory guidance on how banks should identify, measure, and monitor ESG risks in governance, risk appetite, and ICAAP processes.",
    jurisdiction: "EU",
    regulator: "EBA",
    riskLevel: "MEDIUM",
    category: "ESG",
    effectiveDate: "2026-06-30",
    publishedDate: "2026-01-18T09:40:00Z",
    sourceUrl: "https://www.eba.europa.eu",
    isRead: false,
  },
  {
    id: "reg-sec-cyber-disclosure",
    title: "SEC Cybersecurity Disclosure Rule",
    summary:
      "Requires timely disclosure of material cybersecurity incidents and stronger governance reporting on cyber risk management and board oversight.",
    jurisdiction: "US",
    regulator: "SEC",
    riskLevel: "HIGH",
    category: "Cybersecurity",
    effectiveDate: "2026-03-01",
    publishedDate: "2026-01-05T14:00:00Z",
    sourceUrl: "https://www.sec.gov",
    isRead: false,
  },
  {
    id: "reg-finra-4370",
    title: "FINRA Rule 4370 Business Continuity Planning Refresh",
    summary:
      "Reinforces testing, communication, and recovery documentation requirements for member firms' business continuity planning obligations.",
    jurisdiction: "US",
    regulator: "FINRA",
    riskLevel: "LOW",
    category: "Operational Risk",
    effectiveDate: "2026-08-01",
    publishedDate: "2026-02-11T15:30:00Z",
    sourceUrl: "https://www.finra.org",
    isRead: true,
  },
  {
    id: "reg-mas-trm",
    title: "MAS Technology Risk Management Guidelines Update",
    summary:
      "Raises expectations for cyber hygiene, privileged access control, and board oversight of technology resilience within regulated financial institutions.",
    jurisdiction: "SG",
    regulator: "MAS",
    riskLevel: "MEDIUM",
    category: "Cybersecurity",
    effectiveDate: "2026-07-15",
    publishedDate: "2026-02-14T07:10:00Z",
    sourceUrl: "https://www.mas.gov.sg",
    isRead: false,
  },
  {
    id: "reg-apra-cps-234",
    title: "APRA CPS 234 Information Security Enhancement",
    summary:
      "Tightens control effectiveness monitoring and incident reporting expectations for regulated entities' information security capabilities.",
    jurisdiction: "AU",
    regulator: "APRA",
    riskLevel: "HIGH",
    category: "Cybersecurity",
    effectiveDate: "2026-04-15",
    publishedDate: "2026-01-25T05:05:00Z",
    sourceUrl: "https://www.apra.gov.au",
    isRead: false,
  },
  {
    id: "reg-ecb-climate-risks",
    title: "ECB Climate and Environmental Risk Supervisory Guide",
    summary:
      "Expands supervisory expectations for scenario analysis, governance, and integration of climate risk into credit and capital planning.",
    jurisdiction: "EU",
    regulator: "ECB",
    riskLevel: "MEDIUM",
    category: "ESG",
    effectiveDate: "2026-09-01",
    publishedDate: "2026-03-03T08:00:00Z",
    sourceUrl: "https://www.ecb.europa.eu",
    isRead: false,
  },
  {
    id: "reg-sec-tplus1",
    title: "SEC T+1 Settlement Control Readiness",
    summary:
      "Requires operational readiness and enhanced exception management around accelerated settlement processes impacting liquidity and post-trade controls.",
    jurisdiction: "US",
    regulator: "SEC",
    riskLevel: "MEDIUM",
    category: "Markets",
    effectiveDate: "2026-05-28",
    publishedDate: "2026-02-08T16:00:00Z",
    sourceUrl: "https://www.sec.gov",
    isRead: true,
  },
  {
    id: "reg-fca-op-resilience",
    title: "FCA Operational Resilience Self-Assessment Expectations",
    summary:
      "Requires firms to maintain board-approved self-assessments, map important business services, and evidence scenario testing maturity.",
    jurisdiction: "UK",
    regulator: "FCA",
    riskLevel: "HIGH",
    category: "Operational Risk",
    effectiveDate: "2026-04-30",
    publishedDate: "2026-03-01T12:10:00Z",
    sourceUrl: "https://www.fca.org.uk",
    isRead: false,
  },
];

export const complianceTasks: ComplianceTask[] = [
  {
    id: "task-001",
    regulationId: "reg-sec-10c-1a",
    title: "Map securities lending reporting data fields",
    description:
      "Validate the lending desk data dictionary against Rule 10c-1a reporting requirements.",
    assignedTo: "A. Collins",
    status: "IN_PROGRESS",
    dueDate: "2026-03-21",
    priority: "HIGH",
    createdAt: "2026-03-10T09:00:00Z",
  },
  {
    id: "task-002",
    regulationId: "reg-fca-ps25-3",
    title: "Prepare annual Consumer Duty board pack",
    description:
      "Assemble outcome monitoring evidence and remediation tracker for board review.",
    assignedTo: "N. Malik",
    status: "PENDING",
    dueDate: "2026-03-26",
    priority: "MEDIUM",
    createdAt: "2026-03-11T10:00:00Z",
  },
  {
    id: "task-003",
    regulationId: "reg-ecb-dora-ict",
    title: "Update third-party ICT risk register",
    description:
      "Capture critical providers, concentration risks, and exit strategy controls for DORA compliance.",
    assignedTo: "S. Becker",
    status: "IN_PROGRESS",
    dueDate: "2026-03-19",
    priority: "HIGH",
    createdAt: "2026-03-09T08:15:00Z",
  },
  {
    id: "task-004",
    regulationId: "reg-cftc-swap-reporting",
    title: "Reconcile swap reporting exception backlog",
    description:
      "Clear unresolved UTI, timestamp, and lifecycle event reporting exceptions before readiness review.",
    assignedTo: "M. Rivera",
    status: "OVERDUE",
    dueDate: "2026-03-12",
    priority: "HIGH",
    createdAt: "2026-03-02T11:30:00Z",
  },
  {
    id: "task-005",
    regulationId: "reg-sec-cyber-disclosure",
    title: "Refresh material cyber incident disclosure playbook",
    description:
      "Align legal, security, and communications decision trees for incident materiality assessment.",
    assignedTo: "P. Shah",
    status: "PENDING",
    dueDate: "2026-03-25",
    priority: "HIGH",
    createdAt: "2026-03-08T07:45:00Z",
  },
  {
    id: "task-006",
    regulationId: "reg-eba-esg-risks",
    title: "Embed ESG scoring into credit committee packs",
    description:
      "Add sector-specific ESG indicators and escalation logic into commercial credit approval templates.",
    assignedTo: "E. Moreau",
    status: "IN_PROGRESS",
    dueDate: "2026-03-29",
    priority: "MEDIUM",
    createdAt: "2026-03-10T12:00:00Z",
  },
  {
    id: "task-007",
    regulationId: "reg-mas-trm",
    title: "Verify privileged access recertification cadence",
    description:
      "Confirm quarterly reviews and exception approvals for production access accounts.",
    assignedTo: "J. Tan",
    status: "DONE",
    dueDate: "2026-03-14",
    priority: "MEDIUM",
    createdAt: "2026-03-06T14:05:00Z",
  },
  {
    id: "task-008",
    regulationId: "reg-apra-cps-234",
    title: "Run information security control effectiveness review",
    description:
      "Evidence control monitoring coverage and define remediation for weak detective controls.",
    assignedTo: "L. Cooper",
    status: "PENDING",
    dueDate: "2026-03-24",
    priority: "HIGH",
    createdAt: "2026-03-07T09:40:00Z",
  },
  {
    id: "task-009",
    regulationId: "reg-fca-op-resilience",
    title: "Update important business service impact tolerances",
    description:
      "Validate tolerance thresholds and resubmit the board-approved self-assessment pack.",
    assignedTo: "R. Hughes",
    status: "IN_PROGRESS",
    dueDate: "2026-03-28",
    priority: "HIGH",
    createdAt: "2026-03-11T16:20:00Z",
  },
  {
    id: "task-010",
    regulationId: "reg-mas-637",
    title: "Review capital buffer assumptions",
    description:
      "Document whether updated MAS Notice 637 guidance affects internal capital planning assumptions.",
    assignedTo: "C. Lim",
    status: "PENDING",
    dueDate: "2026-04-04",
    priority: "LOW",
    createdAt: "2026-03-12T06:55:00Z",
  },
];

export const alerts: Alert[] = [
  {
    id: "alert-001",
    regulationId: "reg-sec-10c-1a",
    title: "High-risk filing readiness gap",
    message:
      "Trade capture fields for beneficial owner reporting remain incomplete in the lending platform.",
    isRead: false,
    severity: "HIGH",
    createdAt: "2026-03-14T04:00:00Z",
  },
  {
    id: "alert-002",
    regulationId: "reg-ecb-dora-ict",
    title: "Critical vendor inventory outdated",
    message:
      "Two critical ICT providers are missing concentration risk ratings required for DORA oversight.",
    isRead: false,
    severity: "HIGH",
    createdAt: "2026-03-14T03:20:00Z",
  },
  {
    id: "alert-003",
    regulationId: "reg-fca-ps25-3",
    title: "Board review evidence incomplete",
    message:
      "Consumer outcomes dashboard lacks complaints trend segmentation for two product lines.",
    isRead: false,
    severity: "MEDIUM",
    createdAt: "2026-03-13T16:10:00Z",
  },
  {
    id: "alert-004",
    regulationId: "reg-cftc-swap-reporting",
    title: "Swap exceptions exceed threshold",
    message:
      "Daily reconciliation has crossed the escalation threshold for lifecycle event mismatches.",
    isRead: false,
    severity: "HIGH",
    createdAt: "2026-03-13T14:50:00Z",
  },
  {
    id: "alert-005",
    regulationId: "reg-fca-anti-greenwashing",
    title: "Marketing review pending",
    message:
      "Sustainability claim wording for the treasury cash product awaits compliance sign-off.",
    isRead: true,
    severity: "MEDIUM",
    createdAt: "2026-03-13T11:30:00Z",
  },
  {
    id: "alert-006",
    regulationId: "reg-sec-cyber-disclosure",
    title: "Incident materiality workflow missing legal approver",
    message:
      "The cyber disclosure runbook does not include backup legal approver coverage for weekends.",
    isRead: false,
    severity: "HIGH",
    createdAt: "2026-03-12T21:00:00Z",
  },
  {
    id: "alert-007",
    regulationId: "reg-eba-esg-risks",
    title: "ESG data quality issue",
    message:
      "Counterparty climate scores are missing for 18 percent of the commercial portfolio.",
    isRead: false,
    severity: "MEDIUM",
    createdAt: "2026-03-12T15:40:00Z",
  },
  {
    id: "alert-008",
    regulationId: "reg-mas-trm",
    title: "Privileged access exception open",
    message:
      "One emergency production access grant lacks retrospective approval evidence.",
    isRead: true,
    severity: "MEDIUM",
    createdAt: "2026-03-12T10:25:00Z",
  },
  {
    id: "alert-009",
    regulationId: "reg-apra-cps-234",
    title: "Control testing overdue",
    message:
      "Endpoint monitoring effectiveness review for a critical system missed the planned schedule.",
    isRead: false,
    severity: "HIGH",
    createdAt: "2026-03-11T22:45:00Z",
  },
  {
    id: "alert-010",
    regulationId: "reg-finra-4370",
    title: "BCP tabletop scheduled",
    message:
      "Business continuity tabletop simulation is planned but still missing treasury participation.",
    isRead: true,
    severity: "LOW",
    createdAt: "2026-03-11T09:15:00Z",
  },
  {
    id: "alert-011",
    regulationId: "reg-fca-op-resilience",
    title: "Impact tolerance approval due",
    message:
      "Important business service tolerances must be re-approved by the resilience committee this week.",
    isRead: false,
    severity: "HIGH",
    createdAt: "2026-03-10T17:05:00Z",
  },
  {
    id: "alert-012",
    regulationId: "reg-mas-637",
    title: "Capital planning note requested",
    message:
      "Finance needs a short briefing on buffer impacts before the monthly capital forum.",
    isRead: true,
    severity: "LOW",
    createdAt: "2026-03-10T08:35:00Z",
  },
];

export const policies: Policy[] = [
  {
    id: "policy-001",
    title: "Cyber Incident Disclosure Policy",
    content:
      "Defines internal escalation and disclosure control standards for material cyber incidents.",
    version: 3,
    status: "IN_REVIEW",
    lastUpdated: "2026-03-11T18:00:00Z",
  },
  {
    id: "policy-002",
    title: "Operational Resilience Self-Assessment Standard",
    content:
      "Sets documentation expectations for impact tolerances, mapping, and scenario testing.",
    version: 2,
    status: "APPROVED",
    lastUpdated: "2026-02-28T12:00:00Z",
  },
  {
    id: "policy-003",
    title: "ESG Risk Governance Framework",
    content:
      "Documents board oversight and first-line responsibilities for identifying and escalating ESG risks.",
    version: 1,
    status: "DRAFT",
    lastUpdated: "2026-03-09T09:30:00Z",
  },
];

export const dashboardKpis: DashboardKpi[] = [
  {
    label: "Compliance Score",
    value: "87/100",
    trend: "+3.2",
    trendDirection: "up",
    helper: "Measured over last 7 days",
  },
  {
    label: "Open Alerts",
    value: "14",
    trend: "+4 today",
    trendDirection: "down",
    helper: "High priority: 6",
  },
  {
    label: "Pending Tasks",
    value: "31",
    trend: "8 due this week",
    trendDirection: "down",
    helper: "Assigned to 9 owners",
  },
  {
    label: "Regulations Tracked",
    value: "1,247",
    trend: "Across 5 jurisdictions",
    trendDirection: "up",
    helper: "Updated daily",
  },
];

export const upcomingDeadlines: DeadlineItem[] = [
  { id: "deadline-01", regulationId: "reg-sec-10c-1a", deadline: "2026-03-18", status: "At Risk" },
  { id: "deadline-02", regulationId: "reg-ecb-dora-ict", deadline: "2026-03-22", status: "At Risk" },
  { id: "deadline-03", regulationId: "reg-fca-ps25-3", deadline: "2026-03-28", status: "On Track" },
  { id: "deadline-04", regulationId: "reg-sec-cyber-disclosure", deadline: "2026-04-05", status: "On Track" },
  { id: "deadline-05", regulationId: "reg-apra-cps-230", deadline: "2026-04-12", status: "On Track" },
];

export const riskByJurisdiction: RiskDistributionPoint[] = [
  { jurisdiction: "US", high: 32, medium: 26, low: 20 },
  { jurisdiction: "EU", high: 24, medium: 22, low: 19 },
  { jurisdiction: "UK", high: 20, medium: 18, low: 14 },
  { jurisdiction: "SG", high: 12, medium: 12, low: 10 },
  { jurisdiction: "AU", high: 9, medium: 10, low: 9 },
];

export const complianceTrend: TrendPoint[] = [
  { week: "W1", score: 72 },
  { week: "W2", score: 74 },
  { week: "W3", score: 73 },
  { week: "W4", score: 75 },
  { week: "W5", score: 76 },
  { week: "W6", score: 78 },
  { week: "W7", score: 79 },
  { week: "W8", score: 80 },
  { week: "W9", score: 82 },
  { week: "W10", score: 83 },
  { week: "W11", score: 85 },
  { week: "W12", score: 87 },
];

export const regulatoryActivityByWeek = [
  { week: "Week 1", US: 9, EU: 6, UK: 5, SG: 3, AU: 2 },
  { week: "Week 2", US: 11, EU: 7, UK: 6, SG: 4, AU: 3 },
  { week: "Week 3", US: 12, EU: 8, UK: 7, SG: 4, AU: 4 },
  { week: "Week 4", US: 13, EU: 9, UK: 8, SG: 5, AU: 4 },
];

export const riskDistribution = [
  { name: "HIGH", value: 23, color: "#ff4560" },
  { name: "MEDIUM", value: 45, color: "#ef9f27" },
  { name: "LOW", value: 32, color: "#00e5b0" },
];

export const reportRegulationCount = 1247;

export const taskCompletionRates = [
  { name: "Alice Chen", value: 87 },
  { name: "Bob Kumar", value: 72 },
  { name: "Sarah Mills", value: 91 },
  { name: "James Park", value: 65 },
];

export const complianceCosts: ComplianceCost[] = [
  {
    id: "cost-001",
    regulationId: "reg-sec-10c-1a",
    costType: "staff_time",
    amountUsd: 12000,
    hoursSpent: 60,
    hourlyRate: 150,
    description: "Data mapping workshops and reporting validation.",
    recordedAt: "2026-03-11T10:00:00Z",
  },
  {
    id: "cost-002",
    regulationId: "reg-ecb-dora-ict",
    costType: "technology",
    amountUsd: 45000,
    hoursSpent: 20,
    hourlyRate: 150,
    description: "Resilience tooling and vendor monitoring subscriptions.",
    recordedAt: "2026-03-12T14:30:00Z",
  },
  {
    id: "cost-003",
    regulationId: "reg-sec-cyber-disclosure",
    costType: "consulting",
    amountUsd: 38000,
    hoursSpent: 0,
    hourlyRate: 150,
    description: "External counsel and incident disclosure readiness review.",
    recordedAt: "2026-03-10T09:15:00Z",
  },
  {
    id: "cost-004",
    regulationId: "reg-fca-ps25-3",
    costType: "training",
    amountUsd: 9000,
    hoursSpent: 30,
    hourlyRate: 150,
    description: "Consumer Duty training for frontline teams.",
    recordedAt: "2026-03-08T08:20:00Z",
  },
  {
    id: "cost-005",
    regulationId: "reg-cftc-swap-reporting",
    costType: "staff_time",
    amountUsd: 15000,
    hoursSpent: 80,
    hourlyRate: 150,
    description: "Swap data remediation and reconciliation fixes.",
    recordedAt: "2026-03-09T16:10:00Z",
  }
];


