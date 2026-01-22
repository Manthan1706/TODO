const nodemailer = require("nodemailer");

console.log("📧 Mailer loaded");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify transporter on server start
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Mail transporter error:", error);
  } else {
    console.log("✅ Mail transporter ready");
  }
});

const sendTaskCompletedMail = async ({ to, userName, taskTitle }) => {
  console.log("📨 Sending mail to:", to);
  console.log("👤 User:", userName);
  console.log("📝 Task:", taskTitle);

  try {
    const info = await transporter.sendMail({
      from: `"TodoFlow" <${process.env.EMAIL_USER}>`,
      to,
      subject: "Task Completed ✅",
      html: `
        <h2>Hello ${userName},</h2>
        <p>Your task has been completed:</p>
        <p><strong>${taskTitle}</strong></p>
        <br/>
        <p>— TodoFlow</p>
      `,
    });

    console.log("✅ Mail sent successfully:", info.messageId);
    return { success: true };
  } catch (error) {
    console.error("❌ Mail sending failed:", error);
    return { success: false, error };
  }
};

module.exports = { sendTaskCompletedMail };
