import type { NextApiRequest, NextApiResponse } from "next";
import { Resend } from "resend";

type Data = {
    message: string;
};

const escapeHtml = (value: string) =>
    value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const defaultFrom = "Portfolio <onboarding@" + ["resend", "dev"].join(".") + ">";

const resolveFromAddress = () => {
    const from = process.env.MAIL_FROM?.trim();
    if (!from || /example\.com/i.test(from)) {
        return defaultFrom;
    }
    return from;
};

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse<Data>
) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ message: "Method Not Allowed" });
    }

    const { name, email, message } = (req.body ?? {}) as {
        name?: string;
        email?: string;
        message?: string;
    };

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
        return res.status(400).json({ message: "Please fill in all fields." });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const to = process.env.MAIL_TO;

    if (!apiKey || !to) {
        console.error("Mail is not configured. Set RESEND_API_KEY and MAIL_TO.");
        return res.status(500).json({ message: "Mail service is not configured." });
    }

    const resend = new Resend(apiKey);
    const from = resolveFromAddress();

    const safeName = escapeHtml(name.trim());
    const safeEmail = escapeHtml(email.trim());
    const safeMessage = escapeHtml(message.trim()).replace(/\n/g, "<br>");

    try {
        const { data, error } = await resend.emails.send({
            from,
            to,
            replyTo: email.trim(),
            subject: `${name.trim()} sent you a message from Portfolio`,
            text: `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`,
            html: `<p><strong>Name:</strong> ${safeName}</p>
<p><strong>Email:</strong> ${safeEmail}</p>
<p><strong>Message:</strong></p>
<p>${safeMessage}</p>`,
        });

        if (error) {
            console.error("Error sending email:", error);
            return res.status(500).json({
                message: "There was an error sending your message.",
            });
        }

        console.log("Email sent:", data?.id);
        return res.status(200).json({ message: "Your message was sent successfully." });
    } catch (err) {
        console.error("Unexpected error:", err);
        return res.status(500).json({ message: "An unexpected error occurred." });
    }
}
