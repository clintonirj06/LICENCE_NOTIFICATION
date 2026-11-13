const { Pool } = require('pg');
const dotenv = require('dotenv');
const { getFallbackCustomers } = require('./data');

dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT || 5432)
});

async function getDatabaseConnection() {
  if (!pool || !process.env.DB_USER || !process.env.DB_PASSWORD || !process.env.DB_NAME) {
    return null;
  }

  try {
    const client = await pool.connect();
    return client;
  } catch (error) {
    console.warn('PostgreSQL connection unavailable, using fallback demo data:', error.message);
    return null;
  }
}

async function fetchCustomersFromDatabase() {
  const client = await getDatabaseConnection();
  if (!client) {
    return getFallbackCustomers();
  }

  try {
    const result = await client.query(`
      SELECT
        customer_id,
        customer_name,
        license_number,
        TO_CHAR(license_expiry_date, 'YYYY-MM-DD') AS license_expiry_date,
        email_address,
        status
      FROM customer_license_records
      ORDER BY customer_id
    `);

    return (result.rows || []).map((row) => ({
      customer_id: row.customer_id,
      customer_name: row.customer_name,
      license_number: row.license_number,
      license_expiry_date: row.license_expiry_date,
      email_address: row.email_address,
      status: row.status || 'active'
    }));
  } catch (error) {
    console.warn('Query failed, using fallback data:', error.message);
    return getFallbackCustomers();
  } finally {
    if (client) {
      try {
        client.release();
      } catch (releaseError) {
        console.warn('Failed to release PostgreSQL client:', releaseError.message);
      }
    }
  }
}

module.exports = { fetchCustomersFromDatabase, getDatabaseConnection };
