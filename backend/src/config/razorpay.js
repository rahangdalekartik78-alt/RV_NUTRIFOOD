import Razorpay from 'razorpay';
import { env } from './env.js';

let razorpayInstance = null;

export function getRazorpayClient() {
  if (!env.isRazorpayConfigured) {
    return null;
  }
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: env.razorpayKeyId,
      key_secret: env.razorpayKeySecret,
    });
  }
  return razorpayInstance;
}
