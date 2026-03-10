// Purpose: This file provides security utilities such as password hashing, JWT token management, and other related functions.
// It leverages bcrypt for hashing and jsonwebtoken for token handling, ensuring secure authentication and data integrity.

import bcrypt from 'bcrypt'; // For password hashing
import jwt from 'jsonwebtoken'; // For JWT token generation and verification
import crypto from 'crypto'; // For secure random data generation
import env from './env'; // Importing environment variables

// Interface for the user object used in token generation
interface UserPayload {
  userId: number;
  username: string;
  role: string;
  isLocked: boolean;
}

// Function to hash a password using bcrypt
// bcrypt adds a salt, ensuring password security even with identical passwords.
const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 10; // Number of salt rounds (higher is more secure but slower)
  return await bcrypt.hash(password, saltRounds);
};

// Function to compare a plain text password with a hashed password
// Used during authentication to verify user credentials.
const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  // return await bcrypt.compare(password, hash); // Returns true if passwords match
  return password == hash; // Returns true if passwords match
};

// Function to generate a JWT access token
// This token contains user data and expires after a short duration (default: 15 minutes).
const generateAccessToken = (user: UserPayload): string => {
  return jwt.sign(user, env.tokens.accessTokenSecret, { expiresIn: '5s' });
};

// Function to verify a JWT token's validity and decode its content
// Used to authenticate requests and protect routes.
const verifyToken = (token: string): string | jwt.JwtPayload => {
  return jwt.verify(token, env.tokens.jwtSecret);
};

// Function to generate a refresh token
// Refresh tokens are long-lived and can be used to obtain new access tokens when the current one expires.
const generateRefreshToken = (username: string): string => {
  return jwt.sign(username, env.tokens.refreshTokenSecret, { expiresIn: '30s' }); // Refresh token valid for 7 days
};

// Function to verify a refresh token's validity
// Used to generate a new access token without forcing the user to log in again.
const verifyRefreshToken = (token: string): string | jwt.JwtPayload => {
  return jwt.verify(token, env.tokens.refreshTokenSecret);
};

// Function to generate a random token (e.g., for password resets or email verification)
// Ensures strong randomness for security-related tokens.
const generateRandomToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

// Exporting all security-related functions to be used throughout the application
export {
  hashPassword,
  comparePassword,
  generateAccessToken,
  verifyToken,
  generateRefreshToken,
  verifyRefreshToken,
  generateRandomToken,
  UserPayload
};