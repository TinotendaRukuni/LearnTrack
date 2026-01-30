
import { PlanType, FeatureKey } from '../types';

export const FEATURES: Record<PlanType, FeatureKey[]> = {
  FREE: [], // No features
  BASIC: [
    'EXCEL_UPLOAD',
    'ANALYTICS_BASIC' // Very limited view
  ],
  STANDARD: [
    'EXCEL_UPLOAD',
    'AI_EXTRACTION',
    'ANALYTICS_BASIC'
  ],
  PREMIUM: [
    'EXCEL_UPLOAD',
    'AI_EXTRACTION',
    'ANALYTICS_BASIC',
    'ANALYTICS_ADVANCED',
    'CUSTOM_BRANDING',
    'MASS_MESSAGING',
    'EXPORT_REPORTS'
  ]
};

export const canAccess = (plan: PlanType, feature: FeatureKey): boolean => {
  const allowed = FEATURES[plan] || [];
  return allowed.includes(feature);
};

export const getUpgradeMessage = (feature: FeatureKey): string => {
  switch (feature) {
    case 'AI_EXTRACTION': return "AI Scanning is available on Standard & Premium plans.";
    case 'CUSTOM_BRANDING': return "Custom Branding is exclusive to the Premium plan.";
    case 'ANALYTICS_ADVANCED': return "Advanced Analytics is a Premium feature.";
    case 'MASS_MESSAGING': return "Mass Messaging requires the Premium plan.";
    default: return "Upgrade your plan to access this feature.";
  }
};
