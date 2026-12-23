import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/Button';
import { FormError } from '@/components/ui/FormError';
import { formatMoney } from '@/lib/format';

/**
 * The card form. It is rendered by Stripe inside an iframe, so card details
 * go straight to Stripe and never touch our code or our server.
 * (That is also why this is the one form without React Hook Form.)
 */
export function PaymentForm({ order }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [isPaying, setIsPaying] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const resultPath = `/orders/${order._id}/result`;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements) return; // Stripe.js has not finished loading

    setIsPaying(true);
    setErrorMessage(null);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        // Used only by payment methods that must leave the page (for example 3-D Secure in a new tab).
        return_url: `${window.location.origin}${resultPath}`,
        payment_method_data: { billing_details: billingDetailsFor(order) },
      },
      redirect: 'if_required',
    });

    if (error) {
      // Declined card, wrong CVC, ...: stay here so the customer can try again.
      setErrorMessage(error.message);
      setIsPaying(false);
      return;
    }

    // Stripe accepted the payment. The result page waits for our server to confirm it.
    navigate(resultPath, { replace: true });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <FormError message={errorMessage} />
      <Button type="submit" size="lg" className="w-full" isLoading={isPaying} disabled={!stripe}>
        Pay {formatMoney(order.total)}
      </Button>
    </form>
  );
}

/**
 * Who is paying. Stripe's form asks only for the card's country and postal code, so the name
 * and street come from the order's shipping address: Stripe refuses some international
 * payments without them. Whatever the customer types into Stripe's form wins over these values.
 */
function billingDetailsFor(order) {
  const { fullName, line1, line2, city, state, postalCode, country } = order.shippingAddress;
  const address = { line1, city, state, postal_code: postalCode, country };
  if (line2) address.line2 = line2; // Stripe rejects an empty value, so it is left out instead

  return { name: fullName, address };
}
