
import nodemailer from 'nodemailer';

function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');

  if (!user || !pass) {
    throw new Error('Gmail email configuration is missing.');
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user,
      pass,
    },
  });
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);
}

export async function sendManagerReservationEmail(reservation) {
  const transporter = getTransporter();

  const managerEmail = process.env.MANAGER_EMAIL;
  const fromName = process.env.EMAIL_FROM_NAME || 'Savor & Seat';

  if (!managerEmail) {
    throw new Error('MANAGER_EMAIL is missing.');
  }

  const name = escapeHtml(reservation.userName);
  const email = escapeHtml(reservation.userEmail);
  const restaurant = escapeHtml(reservation.hotelName);
  const date = escapeHtml(reservation.date);
  const time = escapeHtml(reservation.time);
  const members = escapeHtml(reservation.members);
  const hours = escapeHtml(reservation.hours);

  await transporter.sendMail({
    from: `"${fromName}" <${process.env.GMAIL_USER}>`,
    to: managerEmail,
    subject: `New reservation request - ${reservation.hotelName}`,

    text: `
New reservation request received.

Customer: ${reservation.userName}
Customer Email: ${reservation.userEmail}
Restaurant: ${reservation.hotelName}
Date: ${reservation.date}
Time: ${reservation.time}
Guests: ${reservation.members}
Duration: ${reservation.hours} hour(s)
Status: Pending

Please check your Savor & Seat Manager Dashboard.
    `,

    html: `
      <div style="font-family:Arial,sans-serif;padding:24px;">
        <h2>New Reservation Request</h2>
        <p>A customer has submitted a reservation.</p>
        <p><b>Customer:</b> ${name}</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Restaurant:</b> ${restaurant}</p>
        <p><b>Date:</b> ${date}</p>
        <p><b>Time:</b> ${time}</p>
        <p><b>Guests:</b> ${members}</p>
        <p><b>Duration:</b> ${hours} hour(s)</p>
        <p><b>Status:</b> Pending</p>
        <p>Please log in to your manager dashboard.</p>
      </div>
    `,
  });
}
