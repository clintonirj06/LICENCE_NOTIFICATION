const sampleCustomers = [
  {
    customer_id: 1,
    customer_name: 'Alicia Johnson',
    license_number: 'LIC-2024-1001',
    license_expiry_date: '2026-12-15',
    email_address: 'clintlui@gmail.com',
    status: 'active'
  },
  {
    customer_id: 2,
    customer_name: 'Marcus Lee',
    license_number: 'LIC-2024-1002',
    license_expiry_date: '2026-03-28',
    email_address: 'marcus.lee@example.com',
    status: 'active'
  },
  {
    customer_id: 3,
    customer_name: 'Priya Shah',
    license_number: 'LIC-2024-1003',
    license_expiry_date: '2026-08-05',
    email_address: 'priya.shah@example.com',
    status: 'active'
  },
  {
    customer_id: 4,
    customer_name: 'Daniel Cruz',
    license_number: 'LIC-2024-1004',
    license_expiry_date: '2025-11-30',
    email_address: 'daniel.cruz@example.com',
    status: 'expiring'
  },
  {
    customer_id: 5,
    customer_name: 'Emily Patel',
    license_number: 'LIC-2024-1005',
    license_expiry_date: '2026-07-12',
    email_address: 'emily.patel@example.com',
    status: 'active'
  },
  {
    customer_id: 6,
    customer_name: 'Noah Martin',
    license_number: 'LIC-2024-1006',
    license_expiry_date: '2025-12-24',
    email_address: 'noah.martin@example.com',
    status: 'expiring'
  },
  {
    customer_id: 7,
    customer_name: 'Sophia Nguyen',
    license_number: 'LIC-2024-1007',
    license_expiry_date: '2026-02-09',
    email_address: 'sophia.nguyen@example.com',
    status: 'active'
  },
  {
    customer_id: 8,
    customer_name: 'Liam Brown',
    license_number: 'LIC-2024-1008',
    license_expiry_date: '2026-04-17',
    email_address: 'liam.brown@example.com',
    status: 'active'
  },
  {
    customer_id: 9,
    customer_name: 'Olivia Smith',
    license_number: 'LIC-2024-1009',
    license_expiry_date: '2025-10-19',
    email_address: 'olivia.smith@example.com',
    status: 'expiring'
  },
  {
    customer_id: 10,
    customer_name: 'Ethan Davis',
    license_number: 'LIC-2024-1010',
    license_expiry_date: '2026-09-26',
    email_address: 'ethan.davis@example.com',
    status: 'active'
  }
];

const getFallbackCustomers = () => sampleCustomers.map((customer) => ({
  ...customer,
  license_expiry_date: new Date(customer.license_expiry_date).toISOString().split('T')[0]
}));

module.exports = { sampleCustomers, getFallbackCustomers };
