export type RiskLevel = 'critical' | 'high' | 'medium' | 'low' | 'safe';
export type OutbreakStatus = 'confirmed' | 'investigating' | 'monitoring';
export type ParameterStatus = 'safe' | 'warning' | 'danger';
export type DeploymentStatus = 'In Transit' | 'Delivered' | 'Active';

export interface District {
  name: string;
  riskLevel: RiskLevel;
  activeAlerts: number;
  activeCases: number;
  ashaWorkers: number;
  waterSafety: string;
  lastUpdated: string;
}

export interface Outbreak {
  id: string;
  disease: string;
  location: string;
  severity: RiskLevel;
  cases: number;
  deaths: number;
  aiConfidence: number;
  dayActive: number;
  status: OutbreakStatus;
}

export interface DailyWaterQuality {
  day: number;
  testsConducted: number;
  testsPassed: number;
  phViolations: number;
  chlorineViolations: number;
  arsenicViolations: number;
  tdsViolations: number;
  turbidityViolations: number;
}

export interface DistrictWaterReading {
  district: string;
  ph: { value: number; status: ParameterStatus };
  chlorine: { value: number; status: ParameterStatus };
  arsenic: { value: number; status: ParameterStatus };
  tds: { value: number; status: ParameterStatus };
}

export interface Deployment {
  item: string;
  quantity: string;
  destination: string;
  timeAgo: string;
  status: DeploymentStatus;
}

export interface AIRecalibration {
  alertId: string;
  issueFound: string;
  actionTaken: string;
  impact: string;
}
