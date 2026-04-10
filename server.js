const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── EMAIL CONFIG ───
const RECEIVER_EMAIL = 'onemanshow710@gmail.com';
const SENDER_EMAIL   = 'onemanshow710@gmail.com';
const APP_PASSWORD   = 'YOUR_APP_PASSWORD_HERE'; // ⚠️ REPLACE THIS (see README.md)

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: SENDER_EMAIL, pass: APP_PASSWORD }
});

transporter.verify(function(error) {
  if (error) {
    console.error('❌ Email config error:', error.message);
    if (APP_PASSWORD === 'YOUR_APP_PASSWORD_HERE') {
      console.log('   → Set your Gmail App Password in server.js first!');
    }
  } else {
    console.log('✅ Email transporter ready');
  }
});

// ─── HTML escape ───
function esc(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── API ENDPOINT ───
app.post('/api/send-complaint', async (req, res) => {
  try {
    const { ticket_id, date, name, email, roll_no, department, category, description } = req.body;

    if (!ticket_id || !name || !email || !description) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Invalid email' });
    }

    const s = { ticket_id: esc(ticket_id), date: esc(date), name: esc(name), email: esc(email),
                roll_no: esc(roll_no || '—'), department: esc(department || '—'),
                category: esc(category || '—'), description: esc(description) };

    await transporter.sendMail({
      from: `"ASTI Complaint System" <${SENDER_EMAIL}>`,
      to: RECEIVER_EMAIL,
      replyTo: email,
      subject: `New Complaint [${s.ticket_id}] - ${s.category}`,
      text: `ASTI COMPLAINT\n\nTicket: ${ticket_id}\nDate: ${date}\nName: ${name}\nEmail: ${email}\nRoll/ID: ${roll_no||'—'}\nDept: ${department||'—'}\nCategory: ${category||'—'}\n\nDescription:\n${description}`,
      html: `
        <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#1a1a2e;color:#fff;border-radius:12px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#ff6b81,#ff8fa3);padding:20px 30px;text-align:center;">
            <h1 style="margin:0;font-size:22px;letter-spacing:2px;color:#fff;">ASTI Complaint System</h1>
            <p style="margin:5px 0 0;font-size:13px;color:rgba(255,255,255,0.9);">New Complaint Received</p>
          </div>
          <div style="padding:25px 30px;">
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:10px 0;color:#ff8fa3;font-weight:600;width:130px;">Ticket ID:</td><td style="padding:10px 0;color:#fff;font-family:monospace;font-size:15px;font-weight:bold;">${s.ticket_id}</td></tr>
              <tr><td style="padding:10px 0;color:#ff8fa3;font-weight:600;">Date:</td><td style="padding:10px 0;color:#b8b8d1;">${s.date}</td></tr>
              <tr><td style="padding:10px 0;color:#ff8fa3;font-weight:600;">Name:</td><td style="padding:10px 0;color:#b8b8d1;">${s.name}</td></tr>
              <tr><td style="padding:10px 0;color:#ff8fa3;font-weight:600;">Email:</td><td style="padding:10px 0;color:#b8b8d1;">${s.email}</td></tr>
              <tr><td style="padding:10px 0;color:#ff8fa3;font-weight:600;">Roll/Emp ID:</td><td style="padding:10px 0;color:#b8b8d1;">${s.roll_no}</td></tr>
              <tr><td style="padding:10px 0;color:#ff8fa3;font-weight:600;">Department:</td><td style="padding:10px 0;color:#b8b8d1;">${s.department}</td></tr>
              <tr><td style="padding:10px 0;color:#ff8fa3;font-weight:600;">Category:</td><td style="padding:10px 0;color:#b8b8d1;">${s.category}</td></tr>
            </table>
            <div style="margin-top:18px;padding:16px;background:rgba(255,255,255,0.06);border-left:4px solid #ff6b81;border-radius:6px;">
              <p style="color:#ff8fa3;font-weight:600;margin:0 0 8px;">Description:</p>
              <p style="color:#b8b8d1;margin:0;line-height:1.7;white-space:pre-wrap;">${s.description}</p>
            </div>
          </div>
          <div style="padding:15px 30px;text-align:center;color:#9191b8;font-size:12px;border-top:1px solid rgba(255,255,255,0.08);">
            &copy; 2025 Aurora's Scientific and Technological Institute (ASTI)
          </div>
        </div>`
    });

    console.log('✅ Email sent for ' + ticket_id);
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Email error:', error.message);
    let msg = 'Failed to send email';
    if (error.message.includes('Invalid login') || error.message.includes('auth'))
      msg = 'Gmail auth failed — check App Password in server.js';
    res.status(500).json({ success: false, error: msg });
  }
});

// ─── SERVE ALL FILES (HTML, CSS, JS — everything in this folder) ───
app.use(express.static(__dirname));

// ─── SERVE MAIN PAGE AT ROOT ───
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'ASTI-ForgotPW.html'));
});

app.listen(PORT, () => {
  console.log('\n========================================');
  console.log('  ASTI Complaint Website');
  console.log('========================================');
  console.log('🌐 Open: http://localhost:' + PORT + '/ASTI-ForgotPW.html');
  console.log('📧 Emails to: ' + RECEIVER_EMAIL);
  if (APP_PASSWORD === 'YOUR_APP_PASSWORD_HERE')
    console.log('\n⚠️  Set Gmail App Password in server.js! See README.md\n');
  console.log('========================================\n');
});
