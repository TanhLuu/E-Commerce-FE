import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface UseCountdownRedirectOptions {
  enabled: boolean;
  initialCount?: number;
  redirectPath: string;
  onCountdownChange?: (count: number) => void;
}

export function useCountdownRedirect({
  enabled,
  initialCount = 5,
  redirectPath,
  onCountdownChange,
}: UseCountdownRedirectOptions) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!enabled) return;

    let count = initialCount;
    onCountdownChange?.(count);

    const timer = setInterval(() => {
      count--;
      onCountdownChange?.(count);

      if (count <= 0) {
        clearInterval(timer);
        navigate(redirectPath);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [enabled, initialCount, redirectPath, onCountdownChange, navigate]);
}
