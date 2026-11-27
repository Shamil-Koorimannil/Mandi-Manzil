import { NextRequest, NextResponse } from "next/server";
import { validateContactForm } from "@/lib/validation";

const deliveryError = "We couldn't send your message. Please try again or email info@mandimanzil.com directly.";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const { firstName, lastName, email, message } = body ?? {};
  const fields = {
    firstName: typeof firstName === "string" ? firstName.trim() : "",
    lastName: typeof lastName === "string" ? lastName.trim() : "",
    email: typeof email === "string" ? email.trim() : "",
    message: typeof message === "string" ? message.trim() : "",
  };

  const validation = validateContactForm(fields);
  if (!validation.isValid) {
    return NextResponse.json(
      { success: false, message: "Please correct the highlighted errors.", errors: validation.errors },
      { status: 400 },
    );
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    return NextResponse.json({ success: false, message: deliveryError }, { status: 503 });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Mandi Manzil Web <noreply@mandimanzil.com>",
        to: process.env.CONTACT_RECEIVER_EMAIL || "info@mandimanzil.com",
        reply_to: fields.email,
        subject: `New Inquiry from ${fields.firstName} ${fields.lastName}`,
        text: fields.message,
      }),
    });

    if (response.ok) {
      return NextResponse.json({
        success: true,
        message: "Thank you for reaching out to Mandi Manzil.",
      });
    }

    console.error("Contact email delivery failed:", response.status);
  } catch {
    console.error("Contact email service is unreachable.");
  }

  return NextResponse.json({ success: false, message: deliveryError }, { status: 502 });
}
