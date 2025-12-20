import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, image, description } = body;

        if (!email || !image) {
            return NextResponse.json({ error: 'Email and Image are required' }, { status: 400 });
        }

        const user = process.env.SMTP_USER;
        const pass = process.env.SMTP_PASS;

        if (!user || !pass) {
            console.error("SMTP credentials missing");
            return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user,
                pass,
            },
        });

        // Handle Base64 image
        // Usually data:image/png;base64,...
        const base64Data = image.split(';base64,').pop();

        await transporter.sendMail({
            from: `"AI HairStyler" <${user}>`,
            to: email,
            subject: 'Your New AI Hair Style',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #D4AF37;">Here is your new look!</h2>
                    <p>Thank you for using AI HairStyler. We hope you love your new style.</p>
                    ${description ? `<p style="font-style: italic; color: #555;">"${description}"</p>` : ''}
                    <br/>
                    <p>See attached for your high-quality image.</p>
                    <hr style="border: 0; border-top: 1px solid #eee;" />
                    <p style="font-size: 12px; color: #999;">Powered by AI HairStyler 3.0</p>
                </div>
            `,
            attachments: [
                {
                    filename: 'hairstyler-result.png',
                    content: base64Data,
                    encoding: 'base64',
                },
            ],
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Email send failed:', error);
        return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
    }
}
