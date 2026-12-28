export const Roles = ['Employee', 'ReportViewer', 'PeopleOps', 'CompanyAdmin'] as const;

export type Role = (typeof Roles)[number];

export const fullName = (person: { name: string | null; surname: string | null; email: string }) =>
  [person.name, person.surname].filter(Boolean).join(' ') || person.email;
