const Razorpay = require("razorpay");
const crypto = require("crypto");
const { sendOrderEmail } = require("../utils/emailService");
const Order = require("../models/orderModel");
const User = require("../models/userModel");

/**
 * Create a Razorpay SDK instance using configured environment credentials.
 */
function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (
    !keyId ||
    !keySecret ||
    keyId === "your_razorpay_key_id" ||
    keySecret === "your_razorpay_key_secret"
  ) {
    const err = new Error("Razorpay API keys are not configured in .env");
    err.statusCode = 500;
    throw err;
  }

  return {
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret,
  };
}

/**
 * POST /api/payment/create-order
 * Creates a Razorpay order for the current cart total (in INR paise).
 */
exports.createOrder = async (req, res) => {
  try {
    const { cart, amount: rawAmount, userDetails = {} } = req.body;
    const { client, keyId } = getRazorpayClient();

    let totalINR = 0;
    if (Array.isArray(cart) && cart.length > 0) {
      totalINR = cart.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
        0
      );
    } else if (rawAmount) {
      totalINR = Number(rawAmount);
    }

    if (!Number.isFinite(totalINR) || totalINR <= 0) {
      return res.status(400).json({ error: "Invalid order amount" });
    }

    const options = {
      amount: Math.round(totalINR * 100),
      currency: "INR",
      receipt: `cx_${Date.now()}`,
      payment_capture: 1,
      notes: {
        customer_name: userDetails?.name || "",
        customer_phone: userDetails?.phone ? `${userDetails.code || ""}${userDetails.phone}` : "",
        customer_email: userDetails?.email || "",
        order_notes: userDetails?.notes || "",
        item_count: Array.isArray(cart) ? String(cart.length) : "0",
      },
    };

    const order = await client.orders.create(options);
    return res.json({ success: true, order, keyId });
  } catch (error) {
    console.error("Razorpay createOrder error:", error);
    const status = error.statusCode || 500;
    return res.status(status).json({
      error: error.message || "Failed to create Razorpay order",
    });
  }
};

/**
 * POST /api/payment/verify
 * Verifies Razorpay checkout signature and dispatches the order email.
 */
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      cart = [],
      userDetails = {},
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing Razorpay payment fields" });
    }

    const { client, keySecret } = getRazorpayClient();
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "utf8");
    const actualBuf = Buffer.from(String(razorpay_signature), "utf8");
    const isValid =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        error: "Payment signature verification failed",
      });
    }

    let paymentDetails = null;
    try {
      paymentDetails = await client.payments.fetch(razorpay_payment_id);
    } catch (fetchErr) {
      console.warn("Could not fetch payment metadata from Razorpay:", fetchErr.message);
    }

    const paymentMethodLabel = paymentDetails?.method
      ? `${paymentDetails.method.toUpperCase()}${paymentDetails.vpa ? ` (${paymentDetails.vpa})` : ""}${paymentDetails.bank ? ` (${paymentDetails.bank})` : ""}`
      : "Razorpay";

    const customerName = userDetails?.name || paymentDetails?.notes?.customer_name || "Razorpay Customer";
    const customerPhone = userDetails?.phone
      ? `${userDetails.code || ""} ${userDetails.phone}`.trim()
      : paymentDetails?.contact || "";
    const customerEmail = (userDetails?.email || paymentDetails?.email || "").trim().toLowerCase();

    let savedOrder = null;
    if (Array.isArray(cart) && cart.length > 0) {
      const grandTotal = cart.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
        0
      );

      try {
        const matchedUser = customerEmail
          ? await User.findOne({ email: customerEmail }).select("_id").lean()
          : null;

        savedOrder = await Order.create({
          user: matchedUser?._id || null,
          email: customerEmail,
          customerName,
          customerPhone,
          items: cart.map((item) => ({
            productId: String(item.productId || ""),
            productName: item.productName || "Item",
            imageUrl: item.imageUrl || "",
            price: Number(item.price || 0),
            quantity: Number(item.quantity || 1),
          })),
          totalAmount: grandTotal,
          paymentMethod: "razorpay",
          paymentChannel: paymentDetails?.method || "razorpay",
          paymentStatus: "paid",
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          notes: userDetails?.notes || "",
        });
      } catch (orderSaveErr) {
        console.error("Failed to save Order record:", orderSaveErr);
      }

      try {
        const rowsHtml = cart
          .map((item) => {
            const qty = Number(item.quantity || 1);
            const price = Number(item.price || 0);
            const total = price * qty;
            return `
              <tr>
                <td style="text-align:center;">
                  <img src="${item.imageUrl || ""}" alt="${item.productName || ""}" style="width:70px;height:70px;object-fit:cover;border-radius:8px;margin-bottom:6px;" /><br/>
                  <strong>${item.productName || "Item"}</strong>
                </td>
                <td style="text-align:center;">${qty}</td>
                <td style="text-align:center;">₹${price.toLocaleString()}</td>
                <td style="text-align:center;">₹${total.toLocaleString()}</td>
              </tr>
            `;
          })
          .join("");

        const html = `
          <h2>✅ Paid Order Received (Razorpay)</h2>
          <h3>👤 Customer Details</h3>
          <p><strong>Name:</strong> ${customerName}</p>
          ${customerPhone ? `<p><strong>Phone:</strong> ${customerPhone}</p>` : ""}
          ${customerEmail ? `<p><strong>Email:</strong> ${customerEmail}</p>` : ""}
          ${userDetails?.notes ? `<p><strong>Notes:</strong> ${userDetails.notes}</p>` : ""}
          <p><strong>Payment Method:</strong> ${paymentMethodLabel}</p>
          <p><strong>Razorpay Payment ID:</strong> <code>${razorpay_payment_id}</code></p>
          <p><strong>Razorpay Order ID:</strong> <code>${razorpay_order_id}</code></p>
          <hr/>
          <h3>🛒 Order Items</h3>
          <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse;">
            <tr>
              <th>Product</th>
              <th>Qty</th>
              <th>Price (INR)</th>
              <th>Total</th>
            </tr>
            ${rowsHtml}
          </table>
          <h3 style="margin-top: 15px;">Grand Total Paid: ₹${grandTotal.toLocaleString()}</h3>
          <hr/>
          <p>This email is auto-generated from <strong>ChinaXports</strong> Razorpay checkout.</p>
        `;

        await sendOrderEmail("✅ Paid Order Received (Razorpay) | ChinaXports", html);
      } catch (emailErr) {
        console.error("Order email notification failed after Razorpay verify:", emailErr);
      }
    }

    return res.json({
      success: true,
      message: "Payment verified successfully",
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      method: paymentDetails?.method || null,
      status: paymentDetails?.status || "captured",
      order: savedOrder,
    });
  } catch (error) {
    console.error("Razorpay verifyPayment error:", error);
    const status = error.statusCode || 500;
    return res.status(status).json({
      error: error.message || "Payment verification failed",
    });
  }
};
