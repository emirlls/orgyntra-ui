export const Permissions = {
  manageCompany: 'Orgyntra.Company.Manage',
  viewPeople: 'Orgyntra.Company.ViewPeople',
  managePeople: 'Orgyntra.Company.ManagePeople',
} as const;

export type Permission = (typeof Permissions)[keyof typeof Permissions];
