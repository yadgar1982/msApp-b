
import { sendEmail } from "../config/nodmailer.js";

// Escape visitor-submitted content before inserting it into HTML
const escapeHTML = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

export const sendContactEmail = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !subject?.trim() ||
      !message?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    // Use the same configured email account as password reset
    const businessEmail = process.env.EMAIL_USER;

    if (!businessEmail || !process.env.EMAIL_PASS) {
      console.error("EMAIL_USER or EMAIL_PASS is missing.");

      return res.status(500).json({
        success: false,
        message: "Email service is not configured.",
      });
    }

    const safeName = escapeHTML(name.trim());
    const safeEmail = escapeHTML(email.trim());
    const safeSubject = escapeHTML(subject.trim());
    const safeMessage = escapeHTML(message.trim()).replace(/\n/g, "<br>");

    await sendEmail({
      to: businessEmail,
      subject: `Website Inquiry: ${subject.trim()}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 650px; margin: auto; padding: 25px; background: #f8f8f8;">
          <div style="background: #171717; padding: 25px; text-align: center;">
            <h2 style="color: #e5bd69; margin: 0;">
              RAMOZ PAIWAND
            </h2>
            <p style="color: #ffffff; letter-spacing: 3px; font-size: 11px;">
              TRADING COMPANY
            </p>
          </div>

          <div style="background: #ffffff; padding: 25px;">
            <h2 style="color: #9b7029;">New Website Inquiry</h2>
            <p><strong>Full Name:</strong> ${safeName}</p>
            <p><strong>Email:</strong> ${safeEmail}</p>
            <p><strong>Subject:</strong> ${safeSubject}</p>
            <hr style="border: 1px solid #eeeeee; margin: 20px 0;" />
            <h3>Message:</h3>
            <p style="line-height: 1.8; color: #444;">
              ${safeMessage}
            </p>
          </div>

          <div style="padding: 15px; text-align: center; color: #777; font-size: 12px;">
            Ramoz Paiwand Trading Company<br />
            Website Contact Form
          </div>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "Your message has been sent successfully.",
    });

  } catch (error) {
    console.error("CONTACT EMAIL ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send your message. Please try again later.",
    });
  }
};

