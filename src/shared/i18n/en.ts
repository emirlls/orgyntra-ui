import type { tr } from './tr';

export const en: typeof tr = {
  common: { cancel: 'Cancel', close: 'Close', save: 'Save', saved: 'Saved', loading: 'Loading', none: 'None', all: 'All', edit: 'Edit', delete: 'Delete', rename: 'Rename', name: 'Name' },
  nav: {
    label: 'Main menu', skip: 'Skip to content', openMenu: 'Open menu', closeMenu: 'Close menu', switchCompany: 'Switch company', signOut: 'Sign out',
    home: 'Home', members: 'Members', teams: 'Teams', departments: 'Departments', company: 'Company',
  },
  roles: { CompanyAdmin: 'Company administrator', PeopleOps: 'Human resources', ReportViewer: 'Report viewer', Employee: 'Employee' },
  roleHints: {
    CompanyAdmin: 'Manages members, teams and surveys, and sees reports.',
    PeopleOps: 'Manages surveys and sees reports.',
    ReportViewer: 'Sees published reports only.',
    Employee: 'Takes part in surveys they are invited to.',
  },
  auth: {
    panelTitle: 'One piece says nothing. The pattern shows together.',
    panelText: 'Orgyntra collects what employees think without showing names, and shows the company only the whole.',
    email: 'E-mail', password: 'Password', newPassword: 'Choose a password', passwordHint: 'At least 10 characters with a lowercase letter and a digit.', name: 'First name', surname: 'Last name', companyName: 'Company name',
    loginTitle: 'Sign in', login: 'Sign in', wrong: 'Wrong e-mail or password. Repeated wrong attempts lock the account for a short time.',
    noCompany: 'Is your company not on Orgyntra yet?', openCompany: 'Open a company', haveAccount: 'Do you have an account?',
    signUpTitle: 'Open your company', signUpText: 'You become its first administrator and invite your people afterwards.', signUp: 'Open the company', closed: 'New company sign-up is closed right now.',
  },
  invite: {
    title: '{{company}} invites you', newText: 'Open your account with {{email}}. Only you will know your password.', existingText: 'You have an account with {{email}}. Sign in to join.',
    readyText: 'You can join with your account {{email}}.', otherText: 'This invitation is for {{email}}. You are signed in as {{current}}.',
    signUp: 'Open account and join', login: 'Sign in and join', join: 'Join', switch: 'Sign out', joined: 'You joined the company',
    invalidTitle: 'The invitation link is incomplete', invalidText: 'Make sure you copied the whole link, or ask your administrator for a new one.', failedTitle: 'The invitation cannot be opened', goLogin: 'Go to sign-in',
  },
  home: {
    hello: 'Hello {{name}}', emptyTitle: 'No open surveys', emptyText: 'When your company invites you to a survey, it appears here.',
    setupTitle: 'Prepare your company', setupText: 'Decide who will take part before you send a survey.',
    departments: 'Add departments', departmentsText: 'Reports are broken down by department.', teams: 'Create a team', teamsText: 'You can invite a whole team to a survey at once.', members: 'Invite employees', membersText: 'Each person joins with their own link and chooses their own password.', done: 'Done',
  },
  members: {
    title: 'Members', text: 'The people in your company, their roles and teams.', invite: 'Invite someone', search: 'Search name or e-mail', department: 'Department', team: 'Team', role: 'Role', allDepartments: 'All departments', allTeams: 'All teams', noDepartment: 'No department', noTeam: 'No team',
    count_one: '{{count}} member', count_other: '{{count}} members', noneTitle: 'No matching members', noneText: 'Change the search or the filters.', more: 'Show more', editOf: 'Edit {{name}}',
    editTitle: 'Edit member', remove: 'Remove from company', removeTitle: 'Remove {{name}} from the company?', removeText: 'They lose access at once and leave their teams. You can invite them again.', removed: 'Member removed',
  },
  invitations: {
    title: 'Pending invitations', formTitle: 'Invite someone', formText: 'Makes a personal link that works once within 7 days.', create: 'Create link', linkTitle: 'The invitation link is ready', linkText: 'Send the link to {{email}} yourself. For safety it is shown only now; you can renew it if it is lost.', link: 'Link', copy: 'Copy link', copied: 'Link copied', copyFailed: 'Could not copy. Select the link and copy it.', another: 'Invite someone else', done: 'Done',
    expires: 'Valid until {{date}}', expired: 'Expired', renew: 'Renew link', cancel: 'Cancel invitation', cancelled: 'Invitation cancelled',
  },
  teams: {
    title: 'Teams', text: 'You can invite a team to a survey as a whole. A person can be in several teams.', create: 'Create team', createTitle: 'Create team', renameTitle: 'Rename team', emptyTitle: 'No teams yet', emptyText: 'Gather the people who work together in a team.', chooseTitle: 'Choose a team', chooseText: 'Choose a team from the list to see its members.', missing: 'This team no longer exists',
    addMembers: 'Add people', addTitle: 'Add to {{team}}', add_one: 'Add {{count}} person', add_other: 'Add {{count}} people', addNone: 'Choose people', added: 'Added to the team', nobodyTitle: 'Nobody is in the team', nobodyText: 'Add people from your company.', remove: 'Remove from team', removeOf: 'Remove {{name}} from the team', removed: 'Removed from the team', noMatch: 'There is nobody to add.',
    deleteTitle: 'Delete {{name}}?', deleteText: 'Its members stay in the company.', deleted: 'Team deleted',
  },
  departments: {
    title: 'Departments', text: 'Each member is in one department at most. Reports are broken down by them.', create: 'Add department', createTitle: 'Add department', renameTitle: 'Rename department', emptyTitle: 'No departments yet', emptyText: 'Add your departments to see a breakdown in reports.', deleteTitle: 'Delete {{name}}?', deleteText: 'Its members stay in the company without a department.', deleted: 'Department deleted', renameOf: 'Rename {{name}}', deleteOf: 'Delete {{name}}',
  },
  company: { title: 'Company', text: 'This name appears in invitations and surveys.' },
  noCompany: { title: 'You are not a member of a company', text: 'Ask your administrator for an invitation link for {{email}}.', platformTitle: 'Platform administrator account', platformText: 'This account cannot enter companies. The platform screens are being prepared.' },
  notFound: { title: 'This page does not exist', text: 'The address may have changed or been mistyped.', home: 'Go to home' },
  validation: { required: 'Fill in this field.', email: 'Enter a valid e-mail address.', password: 'Use at least 10 characters with a lowercase letter and a digit.', companyName: 'Enter at least 2 characters.' },
  errors: {
    loadTitle: 'Could not load', retry: 'Try again', offline: 'The server cannot be reached. Check your connection and try again.', unexpected: 'That did not work. Try again in a moment.', gone: 'This record no longer exists. Reload the page.', conflict: 'This record has just changed. Reload the page and try again.', tooMany: 'Too many attempts. Wait a little and try again.',
    forbiddenTitle: 'You have no access to this page', forbiddenText: 'You are not allowed to do this. Ask your company administrator if you need to.', pageTitle: 'The page could not be opened', pageText: 'Something unexpected happened. Reload the page.', reload: 'Reload the page',
  },
};
