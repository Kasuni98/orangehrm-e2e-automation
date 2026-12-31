export type ModuleRoute = {
  name: string;
  path: RegExp;
  heading: string;
};

export const moduleRoutes: ModuleRoute[] = [
  { name: 'Dashboard', path: /\/dashboard\/index$/, heading: 'Dashboard' },
  { name: 'Admin', path: /\/admin\/viewSystemUsers$/, heading: 'System Users' },
  { name: 'PIM', path: /\/pim\/viewEmployeeList$/, heading: 'Employee Information' },
  { name: 'Leave', path: /\/leave\/viewLeaveList$/, heading: 'Leave List' },
  { name: 'Time', path: /\/time\/viewEmployeeTimesheet$/, heading: 'Select Employee' },
  { name: 'Recruitment', path: /\/recruitment\/viewCandidates$/, heading: 'Candidates' },
  { name: 'My Info', path: /\/pim\/viewPersonalDetails\/empNumber\/\d+$/, heading: 'Personal Details' },
  {
    name: 'Performance',
    path: /\/performance\/searchEvaluatePerformanceReview$/,
    heading: 'Employee Reviews',
  },
  { name: 'Directory', path: /\/directory\/viewDirectory$/, heading: 'Directory' },
  { name: 'Maintenance', path: /\/maintenance\/purgeEmployee$/, heading: 'Administrator Access' },
  { name: 'Claim', path: /\/claim\/viewAssignClaim$/, heading: 'Employee Claims' },
  { name: 'Buzz', path: /\/buzz\/viewBuzz$/, heading: 'Buzz' },
];
