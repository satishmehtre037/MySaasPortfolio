"use server";

import Razorpay from "razorpay";
import { supabase } from "@/lib/supabase";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function createRazorpayOrder(invoiceId: string, amount: number) {
  try {
    console.log(`Creating Razorpay order for invoice ${invoiceId}, amount: ${amount}`);
    
    const options = {
      amount: Math.round(amount * 100), // amount in the smallest currency unit (paise for INR)
      currency: "INR",
      receipt: `receipt_${invoiceId.substring(0, 10)}`,
      notes: {
        invoiceId: invoiceId,
      },
    };

    const order = await razorpay.orders.create(options);
    console.log("Razorpay order created:", order.id);
    
    return {
      success: true,
      orderId: order.id,
      amount: order.amount,
      keyId: process.env.RAZORPAY_KEY_ID,
    };
  } catch (error: any) {
    console.error("Error creating Razorpay order:", error);
    return { success: false, error: error.message };
  }
}
