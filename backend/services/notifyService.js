const twilio = require('twilio');
const sgMail = require('@sendgrid/mail');
const admin = require('../config/firebaseAdmin');

const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendNotifications = async (user, bookingDetails) => {
  const promises = [];

  // 1. Twilio SMS
  if (process.env.TWILIO_ACCOUNT_SID !== 'mock_twilio_sid') {
    promises.push(
      twilioClient.messages.create({
        body: `SmartHub: Your booking is confirmed! Amount: ₹${bookingDetails.amount}`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: user.phoneNumber || '+919999999999' // placeholder
      }).catch(err => console.error('Twilio Error:', err))
    );
  }

  // 2. SendGrid Email
  if (process.env.SENDGRID_API_KEY !== 'mock_sendgrid_key') {
    const msg = {
      to: user.email,
      from: process.env.SENDGRID_FROM_EMAIL,
      subject: 'SmartHub Booking Confirmation',
      text: `Hello ${user.displayName},\n\nYour booking is confirmed. Amount: ₹${bookingDetails.amount}.`,
    };
    promises.push(sgMail.send(msg).catch(err => console.error('SendGrid Error:', err)));
  }

  // 3. FCM Browser Notification (Assuming FCM token is stored in DB)
  try {
    const db = admin.firestore();
    const userDocRef = db.collection('users').doc(user.uid);
    const userDoc = await userDocRef.get();
    
    if(userDoc.exists) {
       const fcmToken = userDoc.data().fcmToken;
       if(fcmToken) {
         promises.push(admin.messaging().send({
            token: fcmToken,
            notification: {
              title: 'Booking Confirmed',
              body: `Your payment of ₹${bookingDetails.amount} was successful.`
            }
         }).catch(err => console.error('FCM Error:', err)));
       }
    }
  } catch (error) {
    console.error('FCM user fetch error:', error);
  }

  await Promise.allSettled(promises);
};

module.exports = {
  sendNotifications
};
