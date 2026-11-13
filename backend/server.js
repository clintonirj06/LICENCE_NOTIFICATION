const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { fetchCustomersFromDatabase } = require('./src/db');
const { sendLicenseNotice } = require('./src/email');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'License notification API is running.' });
});

app.get('/api/customers', async (req, res) => {
  try {
    const customers = await fetchCustomersFromDatabase();
    res.json({
      success: true,
      total: customers.length,
      customers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Unable to fetch customers',
      error: error.message
    });
  }
});

app.post('/api/customers/:id/notify', async (req, res) => {
  try {
    const customers = await fetchCustomersFromDatabase();
    const customer = customers.find((entry) => Number(entry.customer_id) === Number(req.params.id));

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    const result = await sendLicenseNotice(customer);

    return res.json({
      success: result.success,
      message: result.message,
      customer,
      deliveryMode: result.mode,
      messageId: result.messageId || null
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to send notification',
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
