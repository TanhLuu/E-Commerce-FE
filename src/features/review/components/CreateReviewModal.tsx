import { ReviewStarsInput } from "./ReviewStars";

interface CreateReviewModalProps {
  isOpen: boolean;
  productName: string;
  rating: number;
  comment: string;
  submitting: boolean;
  error: string | null;
  onClose: () => void;
  onRatingChange: (v: number) => void;
  onCommentChange: (v: string) => void;
  onSubmit: () => void;
}

export default function CreateReviewModal({
  isOpen,
  productName,
  rating,
  comment,
  submitting,
  error,
  onClose,
  onRatingChange,
  onCommentChange,
  onSubmit,
}: CreateReviewModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm text-gray-500 font-semibold">Đánh giá sản phẩm</p>
              <h3 className="text-xl font-black text-gray-900 truncate">{productName}</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-700"
              aria-label="Đóng"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <p className="text-sm font-bold text-gray-900 mb-2">Chọn số sao</p>
            <ReviewStarsInput value={rating} onChange={onRatingChange} disabled={submitting} />
          </div>

          <div>
            <p className="text-sm font-bold text-gray-900 mb-2">Nhận xét (tuỳ chọn)</p>
            <textarea
              value={comment}
              onChange={(e) => onCommentChange(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Chia sẻ trải nghiệm của bạn..."
              disabled={submitting}
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-4">
              {error}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 rounded-2xl border border-gray-300 text-gray-800 font-bold hover:bg-gray-50"
            disabled={submitting}
          >
            Huỷ
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={submitting}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-black shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Đang gửi..." : "Gửi đánh giá"}
          </button>
        </div>
      </div>
    </div>
  );
}

