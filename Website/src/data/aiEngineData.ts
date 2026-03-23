import { AIRecalibration } from '@/types';

export const aiModelInfo = {
  version: "v4.2.1",
  lastRetrained: "6 hours ago",
  trainingDataSize: "2.4 million records",
  modelType: "Ensemble — RNN + Random Forest + Bayesian Network",
};

export const aiPerformance = {
  accuracy: 91.4,
  precision: 88.7,
  recall: 93.1,
  f1Score: 90.8,
  falsePositiveRate: 6.2,
  falseNegativeRate: 4.1,
  avgConfidenceTruePositives: 87.3,
  avgConfidenceFalsePositives: 61.2,
};

export const alertValidation = {
  alertsGenerated: 847,
  validated: 634,
  truePositives: 595,
  falsePositives: 39,
  dismissed: 124,
  pendingReview: 89,
};

export const confidenceDistribution = [
  { band: "50-60%", count: 29 },
  { band: "60-70%", count: 87 },
  { band: "70-80%", count: 178 },
  { band: "80-90%", count: 241 },
  { band: "90-100%", count: 312 },
];

export const featureImportance = [
  { feature: "Recent disease reports", weight: 88 },
  { feature: "Water quality parameters", weight: 84 },
  { feature: "Seasonal monsoon risk index", weight: 71 },
  { feature: "Population density", weight: 68 },
  { feature: "Proximity to prior outbreaks", weight: 64 },
  { feature: "Sanitation index", weight: 59 },
  { feature: "ASHA visit frequency", weight: 52 },
  { feature: "Satellite surface water data", weight: 47 },
  { feature: "Historical outbreak patterns", weight: 43 },
  { feature: "Economic vulnerability index", weight: 38 },
];

export const recalibrations: AIRecalibration[] = [
  { alertId: "OB-2024-009", issueFound: "Over-weighted pH", actionTaken: "Reduced pH weight for Kalaburagi by 8%", impact: "Reduced false positives by 3%" },
  { alertId: "OB-2024-006", issueFound: "Agricultural runoff misclassified", actionTaken: "Added agricultural calendar feature", impact: "Improved seasonal accuracy by 5%" },
  { alertId: "OB-2024-011", issueFound: "Festival gathering false positive", actionTaken: "Added event calendar context", impact: "Reduced event-related FP by 12%" },
  { alertId: "OB-2024-008", issueFound: "Monsoon baseline misread", actionTaken: "Recalibrated monsoon baseline for Vijayapura", impact: "Improved monsoon predictions by 7%" },
  { alertId: "OB-2024-003", issueFound: "Confirmed true positive", actionTaken: "No recalibration needed", impact: "Model validated correctly" },
];

export const recalibrationsPerDay = [
  0, 1, 0, 2, 1, 0, 3, 1, 2, 0, 1, 4, 2, 1, 0, 1, 2, 0, 1, 3, 1, 2, 0, 1, 2, 1, 0, 3, 1, 2
];
