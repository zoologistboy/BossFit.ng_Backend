const message = `
Hello BossFit 👋

I just placed an order and I’d like to complete payment.

🆔 Order ID: ${order.orderId}
💰 Total Amount: ₦${order.total}

Please send payment details.
Thank you.
`;

const whatsappLink = `https://wa.me/${BUSINESS_PHONE}?text=${encodeURIComponent(message)}`;
