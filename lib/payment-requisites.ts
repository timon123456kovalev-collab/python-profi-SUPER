import { PAYMENT_REQUISITES_UNAVAILABLE_MESSAGE } from "./payment";

export { PAYMENT_REQUISITES_UNAVAILABLE_MESSAGE };

export interface PaymentRequisites {
  recipientName: string | null;
  cardNumber: string | null;
}

export function getPaymentRequisites(): PaymentRequisites {
  return {
    recipientName: process.env.PAYMENT_RECIPIENT_NAME?.trim() || null,
    cardNumber: process.env.PAYMENT_CARD_NUMBER?.trim() || null,
  };
}

export function isPaymentRequisitesConfigured(
  requisites: PaymentRequisites = getPaymentRequisites()
): boolean {
  return Boolean(requisites.recipientName && requisites.cardNumber);
}
