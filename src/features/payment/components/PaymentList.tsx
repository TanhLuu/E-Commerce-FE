import { useNavigate } from "react-router-dom";
import type { PaymentListItem } from "../types/payment";
import { PaymentStatusBadge, PaymentMethodBadge } from "./index";
import { formatPrice, formatDate } from "../utils/paymentHelpers";

interface PaymentListProps {
  payments: PaymentListItem[];
}

export default function PaymentList({ payments }: PaymentListProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {payments.map((payment) => (
        <div
          key={payment.paymentId}
          className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-gray-100 hover:shadow-2xl transition-all cursor-pointer group"
          onClick={() => navigate(`/orders/${payment.orderId}`)}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* Left Section */}
            <div className="flex-1 space-y-4">
              <div className="flex items-center gap-4 flex-wrap">
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                  Payment #{payment.paymentId.slice(0, 8)}...
                </h3>
                <PaymentStatusBadge status={payment.status} />
                <PaymentMethodBadge method={payment.method} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500 font-medium">Order Code:</span>
                  <p className="text-gray-900 font-mono font-semibold mt-1">
                    {payment.orderCode}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500 font-medium">Ngày tạo:</span>
                  <p className="text-gray-900 font-semibold mt-1">
                    {formatDate(payment.createdAt)}
                  </p>
                </div>
              </div>

              {payment.paidAt && (
                <div className="text-sm">
                  <span className="text-gray-500 font-medium">Ngày thanh toán:</span>
                  <p className="text-gray-900 font-semibold mt-1">
                    {formatDate(payment.paidAt)}
                  </p>
                </div>
              )}
            </div>

            {/* Right Section - Amount */}
            <div className="text-right">
              <p className="text-sm text-gray-500 font-medium mb-2">Số tiền</p>
              <p className="text-3xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {formatPrice(payment.amount)}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
