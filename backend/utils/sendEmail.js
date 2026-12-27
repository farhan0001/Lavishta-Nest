// Sends transactional email through Brevo's HTTPS API.
//
// SMTP is not used because Render's free instances block outbound SMTP
// ports (25, 465, 587), which made Gmail SMTP time out. HTTPS (443) is
// allowed everywhere.
//
// Required env vars:
//   BREVO_API_KEY  - Brevo API key (SMTP & API -> API Keys)
//   SMPT_MAIL      - sender address; must be a verified sender in Brevo
// Optional:
//   MAIL_FROM_NAME - display name for the sender (default "Lavishta")

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const REQUEST_TIMEOUT_MS = 15000;

const sendEmail = async (options) => {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.SMPT_MAIL;

    if (!apiKey || !senderEmail) {
        console.error("sendEmail: BREVO_API_KEY and SMPT_MAIL must both be set");
        throw new Error("Email service is not configured");
    }

    let response;
    try {
        response = await fetch(BREVO_URL, {
            method: "POST",
            headers: {
                "api-key": apiKey,
                "content-type": "application/json",
                accept: "application/json"
            },
            body: JSON.stringify({
                sender: {
                    email: senderEmail,
                    name: process.env.MAIL_FROM_NAME || "Lavishta"
                },
                to: [{ email: options.email }],
                subject: options.subject,
                textContent: options.message
            }),
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
        });
    } catch (err) {
        console.error(`sendEmail: request to Brevo failed: ${err.message}`);
        throw new Error("Could not reach the email service, please try again later");
    }

    if (!response.ok) {
        const body = await response.text().catch(() => "");
        console.error(`sendEmail: Brevo responded ${response.status}: ${body}`);
        throw new Error("Email could not be sent, please try again later");
    }
};

module.exports = sendEmail;
