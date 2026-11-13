const nodemailer = require('nodemailer');

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });
}

async function sendLicenseNotice(customer) {
  const transporter = createTransporter();

  if (!transporter) {
    console.log(`Demo email notification sent to ${customer.email_address}`);
    return {
      success: true,
      mode: 'demo',
      message: `Demo email notification for ${customer.customer_name} was queued successfully.`
    };
  }

  const mailOptions = {
    from: process.env.SMTP_FROM || 'no-reply@licenseboard.com',
    to: customer.email_address,
    subject: `License expiry reminder for ${customer.customer_name}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2937;">
        <h2>License Expiry Notice</h2>
        <p>Hello ${customer.customer_name},</p>
        <p>This is a reminder that your license <strong>${customer.license_number}</strong> will expire on <strong>${customer.license_expiry_date}</strong>.</p>
        <p>Please renew it before the expiry date to avoid service disruption.</p>
        <p>Regards,<br/>License Management Team</p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return {
      success: true,
      mode: 'smtp',
      messageId: info.messageId,
      message: `Email notification sent to ${customer.email_address}`
    };
  } catch (error) {
    console.error('SMTP send failed:', error.message);
    return {
      success: false,
      mode: 'smtp',
      message: 'Email delivery failed. Please verify SMTP configuration.'
    };
  }
}

module.exports = { sendLicenseNotice };
