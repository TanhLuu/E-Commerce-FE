import { ReviewStarsDisplay } from "./ReviewStars";
import type { ReviewResponse } from "../types/review";
import { format } from "../../../shared/utils/format";

interface AdminReplyModalProps {
  isOpen: boolean;
  review: ReviewResponse | null;
  replyText: string;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onReplyTextChange: (v: string) => void;
  onSave: () => void;
}

export default function AdminReplyModal({
  isOpen,
  review,
  replyText,
  saving,
  error,
  onClose,
  onReplyTextChange,
  onSave,
}: AdminReplyModalProps) {
  if (!isOpen || !review) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm text-gray-500 font-semibold">
                {review.adminReply ? "Cập nhật phản hồi" : "Phản hồi đánh giá"}
              </p>
              <h3 className="text-xl font-black text-gray-900 truncate">{review.customerName}</h3>
              <div className="mt-2 flex items-center gap-2">
                <ReviewStarsDisplay rating={review.rating} size="sm" />
                <span className="text-sm font-bold text-gray-900">{review.rating}/5</span>
                <span className="text-xs text-gray-500">• {format.formatDateTime(review.createdAt)}</span>
              </div>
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

        <div className="p-6 space-y-4">
          {review.comment && (
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
              <p className="text-sm font-bold text-gray-900">Comment</p>
              <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap break-words">{review.comment}</p>
            </div>
          )}

          <div>
            <p className="text-sm font-bold text-gray-900 mb-2">Nội dung phản hồi</p>
            <textarea
              value={replyText}
              onChange={(e) => onReplyTextChange(e.target.value)}
              rows={5}
              className="w-full px-4 py-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nhập phản hồi của admin/staff..."
              disabled={saving}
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
            disabled={saving}
          >
            Huỷ
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-black shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      </div>
    </div>
  );
}

