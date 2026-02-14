import { useMemo, useState } from "react";
import type { AdminOrderDetail, OrderDetail, OrderItem, OrderStatus } from "../../order/types/order";
import { OrderStatus as OrderStatusEnum } from "../../order/types/order";
import { formatPrice } from "../../order/utils/orderHelpers";
import { format } from "../../../shared/utils/format";
import { reviewApi } from "../api/reviewApi";
import { useMyReviewsByOrderItemIds } from "../hooks/useMyReviewsByOrderItemIds";
import { ReviewStarsDisplay } from "./ReviewStars";
import CreateReviewModal from "./CreateReviewModal";

interface CustomerOrderReviewsProps {
  order: OrderDetail | AdminOrderDetail;
}

function getOrderItemId(item: OrderItem): string | null {
  return item.orderItemId ?? item.id ?? null;
}

export default function CustomerOrderReviews({ order }: CustomerOrderReviewsProps) {
  const canReview = useMemo(() => {
    const s: OrderStatus = order.status;
    return s === OrderStatusEnum.Delivered || s === OrderStatusEnum.Completed;
  }, [order.status]);

  const orderItemIds = useMemo(
    () => order.items.map(getOrderItemId).filter((x): x is string => Boolean(x)),
    [order.items]
  );

  const {
    reviewsById: reviewsByItemId,
    loading,
    error: loadError,
    setReviewForId,
  } = useMyReviewsByOrderItemIds(orderItemIds, canReview);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<OrderItem | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const openModal = (item: OrderItem) => {
    setActiveItem(item);
    setRating(5);
    setComment("");
    setSubmitError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setActiveItem(null);
    setSubmitError(null);
  };

  const handleSubmit = async () => {
    const itemId = activeItem ? getOrderItemId(activeItem) : null;
    if (!itemId) {
      setSubmitError("Không tìm thấy OrderItemId để gửi đánh giá.");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);

      await reviewApi.createReview({
        orderItemId: itemId,
        rating,
        comment: comment.trim() ? comment.trim() : null,
      });

      const r = await reviewApi.getMyReviewByOrderItem(itemId);
      setReviewForId(itemId, r);
      closeModal();
    } catch (e: any) {
      console.error("Failed to create review:", e);
      const msg = e?.response?.data?.message || e?.response?.data || "Tạo đánh giá thất bại. Vui lòng thử lại.";
      setSubmitError(typeof msg === "string" ? msg : "Tạo đánh giá thất bại. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!canReview) {
    return (
      <section className="mt-10">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-gray-100">
          <h2 className="text-xl font-black text-gray-900">Đánh giá sản phẩm</h2>
          <p className="text-gray-600 mt-2">
            Bạn chỉ có thể đánh giá khi đơn hàng ở trạng thái <b>Đã giao</b> hoặc <b>Hoàn thành</b>.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-10">
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-gray-100">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-gray-900">Đánh giá sản phẩm</h2>
            <p className="text-gray-600 mt-1">Đánh giá từng sản phẩm trong đơn hàng này.</p>
          </div>
          {loading && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-blue-600"></div>
              <span>Đang tải...</span>
            </div>
          )}
        </div>

        {loadError && (
          <div className="mt-6 bg-red-50 border border-red-200 text-red-800 rounded-2xl p-4">
            {loadError}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {order.items.map((item) => {
            const itemId = getOrderItemId(item);
            const review = itemId ? reviewsByItemId[itemId] : null;
            const reviewed = Boolean(review);

            return (
              <div
                key={itemId ?? `${item.productId}-${item.productName}`}
                className="bg-gray-50 rounded-2xl p-6 border border-gray-100"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-black text-gray-900 truncate">{item.productName}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {formatPrice(item.price)} x {item.quantity} • <b>{formatPrice(item.total)}</b>
                    </p>
                  </div>

                  {!reviewed ? (
                    <button
                      type="button"
                      onClick={() => openModal(item)}
                      disabled={!itemId}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                      title={!itemId ? "Thiếu OrderItemId trong dữ liệu" : "Đánh giá sản phẩm"}
                    >
                      Đánh giá
                    </button>
                  ) : (
                    <div className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <ReviewStarsDisplay rating={review!.rating} size="sm" />
                        <span className="text-sm font-black text-gray-900">{review!.rating}/5</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Đã đánh giá • {format.formatDateTime(review!.createdAt)}
                      </p>
                    </div>
                  )}
                </div>

                {reviewed && (
                  <div className="mt-4">
                    {review!.comment ? (
                      <p className="text-gray-700 whitespace-pre-wrap break-words">{review!.comment}</p>
                    ) : (
                      <p className="text-gray-500 italic">Không có nhận xét</p>
                    )}

                    {review!.adminReply && (
                      <div className="mt-4 bg-white border border-gray-200 rounded-2xl p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-black text-gray-900">Phản hồi từ Admin/Staff</p>
                          {review!.repliedAt && (
                            <p className="text-xs text-gray-500">{format.formatDateTime(review!.repliedAt)}</p>
                          )}
                        </div>
                        <p className="mt-2 text-gray-700 whitespace-pre-wrap break-words">{review!.adminReply}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <CreateReviewModal
        isOpen={isModalOpen && Boolean(activeItem)}
        productName={activeItem?.productName ?? ""}
        rating={rating}
        comment={comment}
        submitting={submitting}
        error={submitError}
        onClose={closeModal}
        onRatingChange={setRating}
        onCommentChange={setComment}
        onSubmit={handleSubmit}
      />
    </section>
  );
}
