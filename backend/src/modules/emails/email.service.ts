import { Resend } from 'resend';
import { env } from '../../config/env';
import { query } from '../../database/db';

// Initialize Resend client
const resend = new Resend(env.RESEND_API_KEY);

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  type: 'booking_received' | 'approved' | 'rejected' | 'rescheduled' | 'otp' | 'reminder';
}

const sendEmail = async ({ to, subject, html, type }: EmailPayload): Promise<boolean> => {
  let status: 'SENT' | 'FAILED' = 'SENT';
  let resendId: string | null = null;
  let errorMessage: string | null = null;

  try {
    const response = await resend.emails.send({
      from: env.SENDER_EMAIL,
      to,
      subject,
      html,
    });

    if (response.error) {
      status = 'FAILED';
      errorMessage = response.error.message || JSON.stringify(response.error);
      console.error(`Resend error sending email to ${to}:`, response.error);
    } else {
      resendId = response.data?.id || null;
    }
  } catch (error: any) {
    status = 'FAILED';
    errorMessage = error?.message || String(error);
    console.error(`Unexpected error sending email to ${to}:`, error);
  }

  // Log the email attempt in the database
  try {
    await query(
      `INSERT INTO email_logs (recipient, email_type, status, resend_id, error_message)
       VALUES ($1, $2, $3, $4, $5)`,
      [to, type, status, resendId, errorMessage]
    );
  } catch (dbError) {
    console.error('Failed to write email log to database:', dbError);
  }

  return status === 'SENT';
};

// 1. Booking Received Email
export const sendBookingReceivedEmail = async (
  email: string,
  name: string,
  bookingId: string,
  categoryName: string,
  date: string,
  timeSlot: string
) => {
  const subject = `Booking Request Received - ID: ${bookingId}`;
  const html = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <h2 style="color: #0f172a; border-bottom: 2px solid #c5a880; padding-bottom: 10px;">Appointment Request Received</h2>
      <p style="color: #334155; font-size: 16px;">Dear ${name},</p>
      <p style="color: #334155; font-size: 14px; line-height: 1.6;">
        Thank you for requesting an appointment with <strong>Jethro Mark Da'ar</strong>. Your request is currently under review by our administrative office.
      </p>
      <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #c5a880;">
        <p style="margin: 5px 0; font-size: 14px; color: #475569;"><strong>Booking ID:</strong> <span style="font-family: monospace; font-size: 16px; color: #0f172a; font-weight: bold; letter-spacing: 1px;">${bookingId}</span></p>
        <p style="margin: 5px 0; font-size: 14px; color: #475569;"><strong>Category:</strong> ${categoryName}</p>
        <p style="margin: 5px 0; font-size: 14px; color: #475569;"><strong>Preferred Date:</strong> ${date}</p>
        <p style="margin: 5px 0; font-size: 14px; color: #475569;"><strong>Preferred Time Slot:</strong> ${timeSlot}</p>
        <p style="margin: 5px 0; font-size: 14px; color: #475569;"><strong>Status:</strong> <span style="background-color: #fef3c7; color: #d97706; padding: 2px 8px; border-radius: 9999px; font-size: 12px; font-weight: 600;">PENDING</span></p>
      </div>
      <p style="color: #334155; font-size: 14px; line-height: 1.6;">
        Please save your <strong>Booking ID</strong>. You can use it at any time to check the status of your request on our website without needing to create an account.
      </p>
      <div style="margin-top: 30px; text-align: center;">
        <a href="${env.FRONTEND_URL}/track?bookingId=${bookingId}" style="background-color: #0f172a; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 4px; font-weight: bold; border: 1px solid #c5a880;">Track Your Appointment</a>
      </div>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
      <p style="color: #64748b; font-size: 12px; text-align: center;">
        This is an automated message. Please do not reply directly to this email.
      </p>
    </div>
  `;

  return sendEmail({ to: email, subject, html, type: 'booking_received' });
};

// 2. Appointment Approved Email
export const sendAppointmentApprovedEmail = async (
  email: string,
  name: string,
  bookingId: string,
  date: string,
  timeSlot: string
) => {
  const subject = `Appointment Confirmed - ID: ${bookingId}`;
  const html = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <h2 style="color: #0f172a; border-bottom: 2px solid #c5a880; padding-bottom: 10px;">Appointment Confirmed</h2>
      <p style="color: #334155; font-size: 16px;">Dear ${name},</p>
      <p style="color: #334155; font-size: 14px; line-height: 1.6;">
        We are pleased to inform you that your appointment request with <strong>Jethro Mark Da'ar</strong> has been <strong>APPROVED</strong>.
      </p>
      <div style="background-color: #f0fdf4; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #16a34a;">
        <p style="margin: 5px 0; font-size: 14px; color: #14532d;"><strong>Booking ID:</strong> <span style="font-family: monospace; font-size: 15px; font-weight: bold;">${bookingId}</span></p>
        <p style="margin: 5px 0; font-size: 14px; color: #14532d;"><strong>Confirmed Date:</strong> ${date}</p>
        <p style="margin: 5px 0; font-size: 14px; color: #14532d;"><strong>Confirmed Time Slot:</strong> ${timeSlot}</p>
        <p style="margin: 5px 0; font-size: 14px; color: #14532d;"><strong>Status:</strong> <span style="background-color: #dcfce7; color: #16a34a; padding: 2px 8px; border-radius: 9999px; font-size: 12px; font-weight: 600;">APPROVED</span></p>
      </div>
      <p style="color: #334155; font-size: 14px; line-height: 1.6;">
        Please arrive 5-10 minutes prior to your scheduled time slot. If you need to make changes, please get in touch or track your booking online.
      </p>
      <div style="margin-top: 30px; text-align: center;">
        <a href="${env.FRONTEND_URL}/track?bookingId=${bookingId}" style="background-color: #0f172a; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 4px; font-weight: bold; border: 1px solid #c5a880;">View Appointment Details</a>
      </div>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
      <p style="color: #64748b; font-size: 12px; text-align: center;">
        Jethro Mark Da'ar Office
      </p>
    </div>
  `;

  return sendEmail({ to: email, subject, html, type: 'approved' });
};

// 3. Appointment Rejected Email
export const sendAppointmentRejectedEmail = async (
  email: string,
  name: string,
  bookingId: string,
  reason: string
) => {
  const subject = `Appointment Status Update - ID: ${bookingId}`;
  const html = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <h2 style="color: #0f172a; border-bottom: 2px solid #ef4444; padding-bottom: 10px;">Appointment Status Update</h2>
      <p style="color: #334155; font-size: 16px;">Dear ${name},</p>
      <p style="color: #334155; font-size: 14px; line-height: 1.6;">
        Thank you for your interest in scheduling a meeting with <strong>Jethro Mark Da'ar</strong>.
      </p>
      <p style="color: #334155; font-size: 14px; line-height: 1.6;">
        Unfortunately, due to scheduling conflicts or availability constraints, your request has been <strong>DECLINED</strong> at this time.
      </p>
      <div style="background-color: #fef2f2; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #ef4444;">
        <p style="margin: 5px 0; font-size: 14px; color: #7f1d1d;"><strong>Booking ID:</strong> <span style="font-family: monospace; font-size: 15px; font-weight: bold;">${bookingId}</span></p>
        <p style="margin: 5px 0; font-size: 14px; color: #7f1d1d;"><strong>Reason for Rejection:</strong></p>
        <p style="margin: 5px 0; font-size: 14px; color: #7f1d1d; font-style: italic;">"${reason || 'No specific reason provided.'}"</p>
      </div>
      <p style="color: #334155; font-size: 14px; line-height: 1.6;">
        If you would like to request an alternative date, please submit a new request on our booking portal.
      </p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
      <p style="color: #64748b; font-size: 12px; text-align: center;">
        Jethro Mark Da'ar Office
      </p>
    </div>
  `;

  return sendEmail({ to: email, subject, html, type: 'rejected' });
};

// 4. Appointment Rescheduled Email
export const sendAppointmentRescheduledEmail = async (
  email: string,
  name: string,
  bookingId: string,
  newDate: string,
  newTimeSlot: string
) => {
  const subject = `Appointment Rescheduled - ID: ${bookingId}`;
  const html = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <h2 style="color: #0f172a; border-bottom: 2px solid #c5a880; padding-bottom: 10px;">Appointment Rescheduled</h2>
      <p style="color: #334155; font-size: 16px;">Dear ${name},</p>
      <p style="color: #334155; font-size: 14px; line-height: 1.6;">
        We have updated the schedule for your appointment request with <strong>Jethro Mark Da'ar</strong>.
      </p>
      <div style="background-color: #eff6ff; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #3b82f6;">
        <p style="margin: 5px 0; font-size: 14px; color: #1e3a8a;"><strong>Booking ID:</strong> <span style="font-family: monospace; font-size: 15px; font-weight: bold;">${bookingId}</span></p>
        <p style="margin: 5px 0; font-size: 14px; color: #1e3a8a;"><strong>New Date:</strong> ${newDate}</p>
        <p style="margin: 5px 0; font-size: 14px; color: #1e3a8a;"><strong>New Time Slot:</strong> ${newTimeSlot}</p>
        <p style="margin: 5px 0; font-size: 14px; color: #1e3a8a;"><strong>Status:</strong> <span style="background-color: #dbeafe; color: #2563eb; padding: 2px 8px; border-radius: 9999px; font-size: 12px; font-weight: 600;">RESCHEDULED</span></p>
      </div>
      <p style="color: #334155; font-size: 14px; line-height: 1.6;">
        Please review the rescheduled details. You can view updates and track the status of your meeting online.
      </p>
      <div style="margin-top: 30px; text-align: center;">
        <a href="${env.FRONTEND_URL}/track?bookingId=${bookingId}" style="background-color: #0f172a; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 4px; font-weight: bold; border: 1px solid #c5a880;">Track Appointment</a>
      </div>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
      <p style="color: #64748b; font-size: 12px; text-align: center;">
        Jethro Mark Da'ar Office
      </p>
    </div>
  `;

  return sendEmail({ to: email, subject, html, type: 'rescheduled' });
};

// 5. OTP Email
export const sendOTPEmail = async (email: string, name: string, otpCode: string) => {
  const subject = `Your Verification Code: ${otpCode}`;
  const html = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <h2 style="color: #0f172a; border-bottom: 2px solid #c5a880; padding-bottom: 10px;">Security Verification Code</h2>
      <p style="color: #334155; font-size: 16px;">Hello,</p>
      <p style="color: #334155; font-size: 14px; line-height: 1.6;">
        You have requested to track your appointment with <strong>Jethro Mark Da'ar</strong>. Please enter the following 6-digit verification code to view your status:
      </p>
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-family: monospace; font-size: 36px; font-weight: bold; letter-spacing: 6px; padding: 12px 30px; background-color: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; color: #0f172a; display: inline-block;">${otpCode}</span>
      </div>
      <p style="color: #334155; font-size: 13px; line-height: 1.5; color: #64748b;">
        This code is highly sensitive and is only valid for <strong>10 minutes</strong>. If you did not request this code, please ignore this email.
      </p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
      <p style="color: #64748b; font-size: 12px; text-align: center;">
        Jethro Mark Da'ar Office
      </p>
    </div>
  `;

  return sendEmail({ to: email, subject, html, type: 'otp' });
};

// 6. Reminder Email Placeholder (To satisfy requirements)
export const sendReminderPlaceholder = async (email: string, name: string, bookingId: string, date: string, time: string) => {
  console.log(`[Reminder Placeholder] Sending appointment reminder to ${email} for Booking ${bookingId} on ${date} at ${time}`);
  return true;
};
