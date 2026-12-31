import { format } from "../../../shared/utils/format";
import { useProductReviews } from "../hooks/useProductReviews";
import { ReviewStarsDisplay } from "./ReviewStars";

export default function ProductReviews({ productId }: { productId: string }) {
  const { reviews, loading, error, summary } = useProductReviews(productId);

  return (
    <section className="mt-12 bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl border border-gray-200 overflow-hidden">
      <div className="p-8 border-b border-gray-200/70">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-gray-900">Đánh giá sản phẩm</h2>
            <p className="text-gray-600 mt-1">Nhận xét từ khách hàng đã mua hàng</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-3xl font-black text-gray-900 leading-none">
                {summary.average.toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">{summary.count} đánh giá</div>
            </div>
            <div className="flex flex-col items-start">
              <ReviewStarsDisplay rating={Math.round(summary.average)} size="md" />
            </div>
          </div>
        </div>
      </div>

      <div className="p-8">
        {loading ? (
          <div className="flex items-center gap-3 text-gray-600">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-gray-200 border-t-blue-600"></div>
            <span>Đang tải đánh giá...</span>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700 font-medium">
            {error}
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-10">
            <div className="text-5xl mb-3">📝</div>
            <div className="text-lg font-bold text-gray-900">Chưa có đánh giá</div>
            <div className="text-gray-600 mt-1">Sản phẩm này chưa có nhận xét nào.</div>
          </div>
        ) : (
          <div className="space-y-6">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center font-black">
                      {(review.customerName?.trim()?.[0] ?? "K").toUpperCase()}
                    </div>
                    <div>
                      <div className="font-extrabold text-gray-900">{review.customerName}</div>
                      <div className="flex items-center gap-3 mt-1">
                        <ReviewStarsDisplay rating={review.rating} size="md" />
                        <span className="text-sm text-gray-500">{format.formatDateTime(review.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {(review.comment ?? "").trim().length > 0 && (
                  <p className="mt-4 text-gray-700 leading-relaxed whitespace-pre-wrap break-words">
                    {review.comment}
                  </p>
                )}

                {(review.adminReply ?? "").trim().length > 0 && (
                  <div className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="font-bold text-blue-900">Phản hồi từ shop</div>
                      {review.repliedAt ? (
                        <div className="text-sm text-blue-700">{format.formatDateTime(review.repliedAt)}</div>
                      ) : null}
                    </div>
                    <p className="mt-2 text-blue-900 leading-relaxed whitespace-pre-wrap break-words">
                      {review.adminReply}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
