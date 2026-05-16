import apiClient from '../../../shared/lib/apiClient';

export interface ImpactDashboardData {
  topInnovations: Array<{ title: string; total_impact: number }>;
  sectorPerformance: Array<{ sector: string; total_impact: number }>;
  trlFunnel: Array<{ trl_level: number; count: number }>;
  commercializationRate: number;
  avgTimeToCommercializeDays: number;
}

export interface ImpactMetricPayload {
  innovationId: string;
  metricType: 'JOBS_CREATED' | 'REVENUE_GENERATED' | 'FUNDING_SECURED' | 'STARTUPS_FORMED';
  metricValue: number;
}

export const impactApi = {
  getDashboard: () => apiClient.get<ImpactDashboardData>('/impact/dashboard'),
  recordMetric: (data: ImpactMetricPayload) => apiClient.post('/impact/metrics', data),
};
