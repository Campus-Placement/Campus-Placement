import twilio from 'twilio';

const sendSMS = async (to, body) => {
  try {
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    
    const message = await client.messages.create({
      body: body,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to // Must include country code, e.g., +919876543210
    });
    
    console.log(`SMS sent successfully to ${to}. Message SID: ${message.sid}`);
    return message;
  } catch (error) {
    console.error("Twilio SMS Error:", error.message);
  }
};

export default sendSMS;