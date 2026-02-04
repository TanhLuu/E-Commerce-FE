// src/features/auth/pages/LoginPage.tsx
import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";
import ForgotPasswordForm from "../components/ForgotPasswordForm";
import ecommerceLoginImg from "../../../assets/e-commerce_login.jpg";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

type AuthView = "login" | "register" | "forgot";

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode") as AuthView | null;
  const [view, setView] = useState<AuthView>(mode || "login");

  useEffect(() => {
    if (mode && ["login", "register", "forgot"].includes(mode)) {
      setView(mode);
    }
  }, [mode]);

  return (
      <div
        className="
          min-h-screen relative
          bg-gradient-to-br
          from-slate-900
          via-slate-800
          to-slate-900
          overflow-hidden
        "
        style={{ backgroundColor: 'rgb(15, 23, 42)', color: 'white' }}
      >

      {/* ANIMATED BACKGROUND ELEMENTS */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating Circles */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* BACK TO HOME BUTTON */}
      <Link
        to="/"
        className="absolute top-6 left-6 z-50 flex items-center space-x-2 px-4 py-2 bg-black backdrop-blur-sm rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out group border border-slate-700"
      >
        <ArrowLeftIcon className="h-5 w-5 text-blue-400 group-hover:-translate-x-1 transition-all duration-300" />
        <span className="font-semibold text-white">E-Commerce</span>
      </Link>

      {/* MAIN CONTENT */}
      <div className="relative min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl w-full">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            
            {/* LEFT SIDE - IMAGE & INFO */}
            <div className="hidden lg:flex flex-col items-center justify-center space-y-8">
              {/* IMAGE CONTAINER */}
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
                <div className="relative">
                  <img
                    src={ecommerceLoginImg}
                    alt="E-commerce"
                    className="
                      w-full max-w-lg h-auto rounded-2xl
                      shadow-2xl
                      transform group-hover:scale-[1.02]
                      transition-all duration-500
                    "
                  />
                </div>
              </div>

              {/* INFO TEXT */}
              <div className="text-center space-y-4 max-w-md">
                <h2 className="text-3xl font-bold text-slate-100">
                  Chào mừng đến với E-Commerce
                </h2>
                <p className="text-slate-200">
                  Khám phá hàng ngàn sản phẩm chất lượng với giá tốt nhất.
                  Trải nghiệm mua sắm trực tuyến an toàn và tiện lợi.
                </p>
                
                {/* FEATURES */}
                <div className="grid grid-cols-3 gap-4 pt-6">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-blue-900/30 flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-xs font-medium text-slate-200">An toàn</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-green-900/30 flex items-center justify-center">
                      <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <span className="text-xs font-medium text-slate-200">Nhanh chóng</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-purple-900/30 flex items-center justify-center">
                      <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <span className="text-xs font-medium text-slate-200">Tiết kiệm</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE - AUTH FORMS */}
            <div className="flex justify-center lg:justify-end">
              <div className="w-full max-w-md relative">
                {/* FORM CARD WITH GLASSMORPHISM */}
                <div className="relative">
                  {/* Glow effect */}
                  <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl blur-xl opacity-20"></div>
                  
                  {/* Main card */}
                  <div
                    className="
                      relative
                      bg-slate-800
                      shadow-2xl
                      shadow-black/60
                      rounded-2xl
                      border border-slate-700
                      p-8 md:p-10
                    "
                  >

                    {/* VIEW INDICATOR */}
                    <div className="flex items-center justify-center gap-2 mb-6">
                      <div className={`w-2 h-2 rounded-full transition-all duration-300 ${view === "login" ? "bg-blue-600 w-8" : "bg-slate-600"}`}></div>
                      <div className={`w-2 h-2 rounded-full transition-all duration-300 ${view === "register" ? "bg-green-600 w-8" : "bg-slate-600"}`}></div>
                      <div className={`w-2 h-2 rounded-full transition-all duration-300 ${view === "forgot" ? "bg-purple-600 w-8" : "bg-slate-600"}`}></div>
                    </div>

                    {/* FORMS */}
                    <div className="transition-all duration-500">
                      {view === "login" && (
                        <LoginForm
                          onOpenRegister={() => setView("register")}
                          onForgotPassword={() => setView("forgot")}
                        />
                      )}

                      {view === "register" && (
                        <RegisterForm onSwitchToLogin={() => setView("login")} />
                      )}

                      {view === "forgot" && (
                        <ForgotPasswordForm onBackToLogin={() => setView("login")} />
                      )}
                    </div>
                  </div>

                  {/* DECORATIVE ELEMENTS */}
                  <svg
                    viewBox="0 0 91 91"
                    className="
                      absolute -top-8 -left-8 w-20 h-20
                      text-yellow-300 fill-current
                      opacity-30
                      animate-pulse
                    "
                  >
                    <g fillRule="nonzero">
                      {[...Array(6)].map((_, y) =>
                        [...Array(6)].map((_, x) => (
                          <circle
                            key={`tl-${x}-${y}`}
                            cx={3.261 + x * 15}
                            cy={3.445 + y * 15}
                            r="2.5"
                          />
                        ))
                      )}
                    </g>
                  </svg>

                  <svg
                    viewBox="0 0 91 91"
                    className="
                      absolute -bottom-8 -right-8 w-20 h-20
                      text-indigo-400 fill-current
                      opacity-30
                      animate-pulse
                    "
                    style={{ animationDelay: "1s" }}
                  >
                    <g fillRule="nonzero">
                      {[...Array(6)].map((_, y) =>
                        [...Array(6)].map((_, x) => (
                          <circle
                            key={`br-${x}-${y}`}
                            cx={3.261 + x * 15}
                            cy={3.445 + y * 15}
                            r="2.5"
                          />
                        ))
                      )}
                    </g>
                  </svg>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="absolute bottom-4 left-0 right-0 text-center z-10">
        <p className="text-xs text-slate-300">
          © 2026 E-Commerce Platform. All rights reserved.
        </p>
      </div>
    </div>
  );
}
