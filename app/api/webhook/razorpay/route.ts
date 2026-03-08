import { crypto } from "node:crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { updateInvoiceStatus } from "@/app/actions/invoices";

const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET!;

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = headers().get("x-razorpay-signature");

    if (!signature) {
      return NextResponse.json({ error: "No signature provided" }, { status: 400 });
    }

    // Verify signature
    const expectedSignature = crypto
      .createHmac("sha256", WEBHOOK_SECRET)
      .update(body)
      .digest("hex");

    if (signature !== expectedSignature) {
      console.error("Invalid Razorpay webhook signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(body);
    console.log("Razorpay Webhook Event:", event.event);

    if (event.event === "payment.captured") {
      const payment = event.payload.payment.entity;
      const invoiceId = payment.notes.invoiceId;
      const amount = payment.amount / 100; // convert back to major unit

      console.log(`Processing payment for invoice ${invoiceId}: ${amount}`);

      if (invoiceId) {
        // 1. Update Invoice Status
        await updateInvoiceStatus(invoiceId, "paid");

        // 2. Create Payment Record
        const { error: paymentError } = await supabase
          .from("payments")
          .insert([{
            invoice_id: invoiceId,
            amount: amount,
            payment_method: payment.method,
            transaction_id: payment.id,
            status: "completed"
          }]);

        if (paymentError) {
          console.error("Error creating payment record in webhook:", paymentError);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Razorpay Webhook Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
