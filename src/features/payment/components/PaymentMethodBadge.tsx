import { PaymentMethod } from "../types/payment";

interface PaymentMethodBadgeProps {
  method: PaymentMethod;
}

export default function PaymentMethodBadge({ method }: PaymentMethodBadgeProps) {
  if (method === PaymentMethod.PayOS) {
    return (
      <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-lg text-xs font-bold">
        PayOS
      </span>
    );
  }
  return (
    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold">
      COD
    </span>
  );
}
