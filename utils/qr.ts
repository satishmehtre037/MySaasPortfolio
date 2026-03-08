import QRCode from "qrcode";

/**
 * Generates a UPI Payment URI
 * @param upiId The recipient's UPI ID (e.g. name@upi)
 * @param name The recipient's name
 * @param amount The amount to be paid
 * @param note Any note for the payment
 */
export function generateUPIUri(upiId: string, name: string, amount: number, note: string = "Invoice Payment") {
  const url = new URL("upi://pay");
  url.searchParams.append("pa", upiId);
  url.searchParams.append("pn", name);
  url.searchParams.append("am", amount.toFixed(2));
  url.searchParams.append("cu", "INR");
  url.searchParams.append("tn", note);
  
  return url.toString().replace(/\+/g, "%20");
}

/**
 * Generates a Base64 QR Code image from a string
 */
export async function generateQRCode(text: string): Promise<string> {
  try {
    return await QRCode.toDataURL(text, {
      margin: 1,
      width: 200,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
    });
  } catch (err) {
    console.error("QR Code Generation Error:", err);
    return "";
  }
}
