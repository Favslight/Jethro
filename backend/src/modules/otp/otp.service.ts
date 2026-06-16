import crypto from 'crypto';
import { query } from '../../database/db';

// Enforce attempt limit and duration
const MAX_OTP_ATTEMPTS = 3;
const OTP_EXPIRY_MINUTES = 10;

const hashString = (str: string): string => {
  return crypto.createHash('sha256').update(str).digest('hex');
};

export const generateOTP = async (bookingId: string): Promise<string> => {
  // Generate a cryptographically secure 6-digit code
  const otpCode = crypto.randomInt(100000, 999999).toString();
  const hashedCode = hashString(otpCode);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  // Invalidate any previous active OTPs for this booking to prevent replay attacks
  await query(
    `UPDATE appointment_otps 
     SET verified = TRUE 
     WHERE booking_id = $1 AND verified = FALSE`,
    [bookingId]
  );

  // Insert the new OTP record
  await query(
    `INSERT INTO appointment_otps (booking_id, otp_code, expires_at, attempts, verified)
     VALUES ($1, $2, $3, 0, FALSE)`,
    [bookingId, hashedCode, expiresAt]
  );

  return otpCode;
};

export interface OTPVerificationResult {
  success: boolean;
  message: string;
}

export const verifyOTP = async (
  bookingId: string,
  userOtp: string
): Promise<OTPVerificationResult> => {
  // Fetch the latest unverified OTP that has not expired
  const res = await query(
    `SELECT id, otp_code, attempts, expires_at 
     FROM appointment_otps 
     WHERE booking_id = $1 AND verified = FALSE 
     ORDER BY created_at DESC 
     LIMIT 1`,
    [bookingId]
  );

  if (res.rowCount === 0) {
    return {
      success: false,
      message: 'No active verification code found. Please request a new one.',
    };
  }

  const otpRecord = res.rows[0];
  const currentTime = new Date();

  // Check if expired
  if (new Date(otpRecord.expires_at) < currentTime) {
    // Mark as verified/used to cleanup
    await query(`UPDATE appointment_otps SET verified = TRUE WHERE id = $1`, [otpRecord.id]);
    return {
      success: false,
      message: 'Verification code has expired. Please request a new one.',
    };
  }

  // Check attempt limit
  if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
    await query(`UPDATE appointment_otps SET verified = TRUE WHERE id = $1`, [otpRecord.id]);
    return {
      success: false,
      message: 'Maximum verification attempts exceeded. Please request a new code.',
    };
  }

  const hashedUserOtp = hashString(userOtp);

  // Verify match
  if (otpRecord.otp_code === hashedUserOtp) {
    // Mark OTP as verified
    await query(
      `UPDATE appointment_otps 
       SET verified = TRUE 
       WHERE id = $1`,
      [otpRecord.id]
    );

    return {
      success: true,
      message: 'Verification successful.',
    };
  } else {
    const newAttempts = otpRecord.attempts + 1;
    
    if (newAttempts >= MAX_OTP_ATTEMPTS) {
      // Mark as invalidated by set verified = true
      await query(
        `UPDATE appointment_otps 
         SET attempts = $1, verified = TRUE 
         WHERE id = $2`,
        [newAttempts, otpRecord.id]
      );
      return {
        success: false,
        message: 'Incorrect code. Maximum attempt limit reached. This code has been invalidated.',
      };
    } else {
      await query(
        `UPDATE appointment_otps 
         SET attempts = $1 
         WHERE id = $2`,
        [newAttempts, otpRecord.id]
      );
      return {
        success: false,
        message: `Incorrect code. You have ${MAX_OTP_ATTEMPTS - newAttempts} attempts remaining.`,
      };
    }
  }
};
