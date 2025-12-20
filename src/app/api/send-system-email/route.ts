import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
    try {
        const { email, subject, text, html } = await request.json();

        if (!email || !subject || (!text && !html)) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        const mailOptions = {
            from: process.env.SMTP_USER,
            to: email,
            subject: subject,
            text: text,
            html: html,
        };

        const result = await transporter.sendMail(mailOptions);
        console.log("System email sent:", result.messageId);

        return NextResponse.json({ success: true, messageId: result.messageId });
    } catch (error) {
        console.error("Failed to send system email:", error);
        return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
    }
}
