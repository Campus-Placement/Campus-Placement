import jwt from 'jsonwebtoken';

// This function generates a signed JWT for a given user ID
const generateToken = (id) => {
  // jwt.sign() creates the token.
  // The first argument is the payload (the data you want to store in the token).
  // We are storing the user's unique database ID.
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    // The second argument is the secret key from your .env file.
    // This key is used to sign the token, ensuring it cannot be tampered with.

    // The third argument is an options object.
    // 'expiresIn' sets an expiration date for the token (e.g., 30 days).
    // After this time, the token will be invalid, and the user will need to log in again.
    expiresIn: '30d',
  });
};

export default generateToken;

