import type { ReactNode } from "react";
import Header from "../../../shared/components/layout/Header";
import Footer from "../../../shared/components/layout/Footer";

interface PaymentResultLayoutProps {
  loading: boolean;
  error: string | null;
  onReturnClick: () => void;
  returnButtonText: string;
  loadingText?: string;
  children: ReactNode;
  gradientClass?: string;
}

export default function PaymentResultLayout({
  loading,
  error,
  onReturnClick,
  returnButtonText,
  loadingText = "Đang xử lý...",
  children,
  gradientClass = "from-green-50 via-emerald-50 to-teal-50",
}: PaymentResultLayoutProps) {
  return (
    <div className={`min-h-screen flex flex-col bg-gradient-to-br ${gradientClass}`}>
      <Header />

      <main className="flex-1 flex items-center justify-center py-16">
        <div className="max-w-2xl w-full mx-auto px-4">
          {loading ? (
            <div className="bg-white rounded-3xl shadow-2xl p-12 text-center border border-gray-200">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-600 mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">{loadingText}</p>
            </div>
          ) : error ? (
            <div className="bg-white rounded-3xl shadow-2xl p-12 text-center border border-red-200">
              <div className="w-32 h-32 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-6">
                <svg className="w-16 h-16 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">Có lỗi xảy ra</h1>
              <p className="text-gray-600 mb-8">{error}</p>
              <button
                onClick={onReturnClick}
                className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-bold"
              >
                {returnButtonText}
              </button>
            </div>
          ) : (
            children
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
