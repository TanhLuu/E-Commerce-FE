import { useMemo, useState } from "react";
import { DashboardLayout } from "../../../shared/components";
import { format } from "../../../shared/utils/format";
import type { ReviewResponse } from "../types/review";
import { reviewApi } from "../api/reviewApi";
import { useReviewsForAdmin } from "../hooks/useReviewsForAdmin";
import { ReviewStarsDisplay } from "../components/ReviewStars";
import AdminReplyModal from "../components/AdminReplyModal";

type RepliedFilter = "all" | "replied" | "unreplied";

export default function ReviewsManagementPage() {
  const [filter, setFilter] = useState<RepliedFilter>("all");

  const repliedParam = useMemo(() => {
    if (filter === "replied") return true;
    if (filter === "unreplied") return false;
    return null;
  }, [filter]);

  const { reviews, loading, error, refetch } = useReviewsForAdmin(repliedParam);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeReview, setActiveReview] = useState<ReviewResponse | null>(null);
  const [replyText, setReplyText] = useState("");
  const [savingReply, setSavingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  const openReplyModal = (r: ReviewResponse) => {
    setActiveReview(r);
    setReplyText(r.adminReply ?? "");
    setReplyError(null);
    setIsModalOpen(true);
  };

  const closeReplyModal = () => {
    setIsModalOpen(false);
    setActiveReview(null);
    setReplyText("");
    setReplyError(null);
  };

  const saveReply = async () => {
    if (!activeReview) return;

    const text = replyText.trim();
    if (!text) {
      setReplyError("Vui lòng nhập nội dung phản hồi.");
      return;
    }

    try {
      setSavingReply(true);
      setReplyError(null);

      if (activeReview.adminReply) {
        await reviewApi.updateReply(activeReview.id, text);
      } else {
        await reviewApi.reply(activeReview.id, text);
      }

      await refetch();
      closeReplyModal();
    } catch (e: any) {
      console.error("Failed to save reply:", e);
      const msg = e?.response?.data?.message || e?.response?.data || "Lưu phản hồi thất bại. Vui lòng thử lại.";
      setReplyError(typeof msg === "string" ? msg : "Lưu phản hồi thất bại. Vui lòng thử lại.");
    } finally {
      setSavingReply(false);
    }
  };

  const deleteReview = async (r: ReviewResponse) => {
    const ok = window.confirm("Bạn có chắc muốn xóa đánh giá này? Hành động không thể hoàn tác.");
    if (!ok) return;

    try {
      await reviewApi.delete(r.id);
      await refetch();
    } catch (e) {
      console.error("Failed to delete review:", e);
      alert("Xóa đánh giá thất bại. Vui lòng thử lại.");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Quản lý đánh giá
            </h1>
            <p className="text-gray-600 mt-2 text-lg">Xem, phản hồi và xóa đánh giá sản phẩm.</p>
          </div>
          <button
            onClick={refetch}
            className="px-4 py-2 rounded-xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all font-semibold"
          >
            Tải lại
          </button>
        </div>

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "all"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Tất cả
          </button>
          <button
            onClick={() => setFilter("unreplied")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "unreplied"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Chưa phản hồi
          </button>
          <button
            onClick={() => setFilter("replied")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "replied"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Đã phản hồi
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-blue-600"></div>
            <p className="mt-6 text-gray-600 text-lg">Đang tải...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
            <p className="text-red-800 font-semibold">{error}</p>
            <button onClick={refetch} className="mt-3 text-sm text-red-700 hover:underline">
              Thử lại
            </button>
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-16 text-center border border-gray-100">
            <div className="text-6xl mb-4">⭐</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Không có đánh giá</h2>
            <p className="text-gray-600 text-lg">Không tìm thấy đánh giá nào phù hợp bộ lọc hiện tại.</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Khách hàng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Comment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Phản hồi
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Thời gian
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 align-top">
                      <p className="font-bold text-gray-900">{r.customerName}</p>
                      <p className="text-xs text-gray-500 font-mono mt-1">{r.id.slice(0, 8)}...</p>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="flex items-center gap-2">
                        <ReviewStarsDisplay rating={r.rating} size="sm" />
                        <span className="text-sm font-bold text-gray-900">{r.rating}/5</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      {r.comment ? (
                        <p className="text-sm text-gray-700 whitespace-pre-wrap break-words max-w-md">{r.comment}</p>
                      ) : (
                        <p className="text-sm text-gray-400 italic">Không có</p>
                      )}
                    </td>
                    <td className="px-6 py-4 align-top">
                      {r.adminReply ? (
                        <p className="text-sm text-gray-700 whitespace-pre-wrap break-words max-w-md">{r.adminReply}</p>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800">
                          Chưa phản hồi
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 align-top whitespace-nowrap">
                      <p className="text-sm text-gray-700">{format.formatDateTime(r.createdAt)}</p>
                      {r.repliedAt && (
                        <p className="text-xs text-gray-500 mt-1">Phản hồi: {format.formatDateTime(r.repliedAt)}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 align-top whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openReplyModal(r)}
                          className="px-3 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors"
                        >
                          {r.adminReply ? "Sửa phản hồi" : "Phản hồi"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteReview(r)}
                          className="px-3 py-2 rounded-lg bg-red-50 text-red-700 font-bold hover:bg-red-100 transition-colors"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminReplyModal
        isOpen={isModalOpen}
        review={activeReview}
        replyText={replyText}
        saving={savingReply}
        error={replyError}
        onClose={closeReplyModal}
        onReplyTextChange={setReplyText}
        onSave={saveReply}
      />
    </DashboardLayout>
  );
}
