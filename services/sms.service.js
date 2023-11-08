import crypto from "crypto";
import twilio from "twilio";
const accountSid = process.env.TWILIO_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilio_number = process.env.TWILIO_PHONE_NUMBER;
const client = twilio(accountSid, authToken);

export function sendOtpCode(recipientPhoneNumber, otpCode) {
  // const otpCode = crypto.randomInt(100000, 999999).toString();
  // client.messages.create({
  //   body: `Your Criptyc OTP code is: ${otpCode}`,
  //   from: `${twilio_number}`,
  //   to: recipientPhoneNumber
  // });
  return otpCode;
}

export function sendInviteSMS(recipientPhoneNumber, fromName, fromPhone) {
  // const otpCode = crypto.randomInt(100000, 999999).toString();
  // client.messages.create({
  //   body: `${fromName}(${fromPhone}) sent invitation to chat with you on our Criptacy. Please sign up into Criptacy and enjoy! Thank you.`,
  //   from: `${twilio_number}`,
  //   to: recipientPhoneNumber
  // });
  return;
}

export function sendReferralCode(recipientPhoneNumber, fromName, fromPhone, referralCode) {
  // const otpCode = crypto.randomInt(100000, 999999).toString();
  // client.messages.create({
  //   body: ` ${fromName}(${fromPhone}) sent referral code invitation  to sign up on our Criptacy. Referral Code: ${referralCode} Please use this code when sign up! Thank you.`,
  //   from: `${twilio_number}`,
  //   to: recipientPhoneNumber
  // });
  return;
}
