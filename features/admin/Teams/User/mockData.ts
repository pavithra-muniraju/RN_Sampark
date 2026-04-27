export const STATS = {
  total: 2593,
  active: 584,
  inactive: 1225,
};

export const MOCK_USERS = Array.from({ length: 15 }).map((_, index) => ({
  id: `user_${index}`,
  name: 'Ashu Kumar',
  designation: 'PDSE',
  empId: '500210P55',
  contact: '7985372139',
  reportsTo: 'MANISH VARSHNEY',
  lastLogin: '10:28 AM , 04 Feb',
  status: index % 3 === 0 ? 'Inactive' : 'Active', // Mixed statuses for testing
  team: 'APSM',
  hgpdCode: 'HGPD123',
}));

export const HIERARCHY_DATA = [
  {
    id: '1',
    name: 'Akhilesh Vijay',
    designation: 'PDSM',
    role: 'Manager',
    rank: '399th Rank',
    children: [
      {
        id: '1-1',
        name: 'Ashu Kumar',
        designation: 'PDSE',
        role: 'Manager',
        rank: '399th Rank',
      },
      {
        id: '1-2',
        name: 'Ashu Kumar',
        designation: 'PDSE',
        role: 'Manager',
        rank: '399th Rank',
      }
    ]
  },
  {
    id: '2',
    name: 'Akhilesh Vijay',
    designation: 'HGPD',
    role: 'Manager',
    rank: '399th Rank',
  }
];