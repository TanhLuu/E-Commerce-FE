import { getErrorMessage } from "../../../shared/utils/errors";
// src/features/auth/components/ChangePasswordModal.tsx
import { useMemo } from "react";
import { authApi } from "../api/authApi";
import { useFormState } from "../hooks/useFormState";
import { usePasswordValidation } from "../hooks/usePasswordValidation";
import { AlertMessage, FormButton, PasswordInput, PasswordRequirements } from "./form";
import { decodeToken } from "../../../shared/utils/jwt";

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const token = localStorage.getItem("accessToken");
  const role = token ? decodeToken(token)?.role : null;
  const isAdmin = role === "Admin";

  const {
    values,
    loading,
    success,
    message,
    setFieldValue,
    setLoading,
    setSuccess,
    setMessage,
    reset,
  } = useFormState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const { requirementStatus, isValid, metCount, totalCount } =
    usePasswordValidation(values.newPassword);

  const isConfirmPasswordMatch = useMemo(() => {
    if (!values.newPassword || !values.confirmPassword) return false;
    return values.newPassword === values.confirmPassword;
  }, [values.newPassword, values.confirmPassword]);

  const canSubmit = useMemo(() => {
    return (
      values.currentPassword &&
      values.newPassword &&
      values.confirmPassword &&
      isValid &&
      isConfirmPasswordMatch &&
      values.currentPassword !== values.newPassword &&
      !loading &&
      !isAdmin
    );
  }, [
    values.currentPassword,
    values.newPassword,
    values.confirmPassword,
    isValid,
    isConfirmPasswordMatch,
    loading,
    isAdmin,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canSubmit) return;

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      setSuccess(true);
      setMessage("Đổi mật khẩu thành công! Vui lòng đăng nhập lại.");
      reset();

      // Redirect to login after 2 seconds
      setTimeout(() => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/login";
      }, 2000);
    } catch (err) {
      setMessage(
        getErrorMessage(err, "Đổi mật khẩu thất bại. Vui lòng kiểm tra mật khẩu hiện tại.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      reset();
      setMessage("");
      setSuccess(false);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-md transform overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-2xl transition-all animate-[slideUp_0.3s_ease-out]">
          {/* Decorative gradient top border */}
          <div className="h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
          
          {/* Header */}
          <div className="border-b border-slate-200 dark:border-slate-700 px-6 py-5 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800 dark:to-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Cập nhật mật khẩu
              </h3>
              <button
                onClick={handleClose}
                disabled={loading || isAdmin}
                className="text-2xl text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors disabled:opacity-50 font-light"
              >
                X
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              Cập nhật mật khẩu để bảo vệ tài khoản
            </p>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {isAdmin && (
              <AlertMessage
                type="error"
                message="Tài khoản Admin không được phép thay đổi thông tin cá nhân."
              />
            )}

            {/* SUCCESS MESSAGE */}
            {success && message && (
              <AlertMessage type="success" message={message} />
            )}

            {/* ERROR MESSAGE */}
            {!success && message && (
              <AlertMessage type="error" message={message} />
            )}

            {/* CURRENT PASSWORD */}
            <PasswordInput
              id="currentPassword"
              label="Mật khẩu hiện tại"
              value={values.currentPassword}
              onChange={(value) => setFieldValue("currentPassword", value)}
              placeholder="Nhập mật khẩu hiện tại"
              required
              disabled={loading || isAdmin}
            />

            {/* NEW PASSWORD */}
            <PasswordInput
              id="newPassword"
              label="Mât khẩu mới"
              value={values.newPassword}
              onChange={(value) => setFieldValue("newPassword", value)}
              placeholder="Tạo mât khẩu mới"
              required
              disabled={loading || isAdmin}
              focusRingColor="purple"
              hoverIconColor="purple"
            />

            {/* CONFIRM PASSWORD */}
            <PasswordInput
              id="confirmPassword"
              label="Xác nhận mật khẩu"
              value={values.confirmPassword}
              onChange={(value) => setFieldValue("confirmPassword", value)}
              placeholder="Nhập lại mât khẩu mới"
              required
              disabled={loading || isAdmin}
              showMatchIndicator
              isMatch={isConfirmPasswordMatch}
            />

            {/* PASSWORD REQUIREMENTS */}
            <PasswordRequirements
              requirements={requirementStatus}
              metCount={metCount}
              totalCount={totalCount}
              isValid={isValid}
              showProgress={values.newPassword.length > 0}
            />

            {/* BUTTONS */}
            <div className="flex gap-3 pt-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading || isAdmin}
                className="flex-1 px-5 py-3 rounded-xl font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-200 hover:scale-105 disabled:opacity-50 border-2 border-slate-200 dark:border-slate-700"
              >
                Hủy
              </button>
              
              <FormButton
                type="submit"
                variant="primary"
                loading={loading}
                disabled={!canSubmit}
                fullWidth
                loadingText="Äang xá»­ lÃ½..."
              >
                Cập nhật
              </FormButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


