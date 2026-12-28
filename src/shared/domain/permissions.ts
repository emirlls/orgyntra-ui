export const Permissions = {
  manageCompany: 'Orgyntra.Company.Manage',
  viewPeople: 'Orgyntra.Company.ViewPeople',
  managePeople: 'Orgyntra.Company.ManagePeople',
  manageSurveys: 'Orgyntra.Company.ManageSurveys',
  viewReports: 'Orgyntra.Company.ViewReports',
  reviewThemes: 'Orgyntra.Company.ReviewThemes',
  viewAuditLog: 'Orgyntra.Company.ViewAuditLog',
} as const;

export type Permission = (typeof Permissions)[keyof typeof Permissions];
