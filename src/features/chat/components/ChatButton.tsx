// src/features/chat/components/ChatButton.tsx
import { useState } from "react";
import { ChatBubbleLeftRightIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { decodeToken } from "../../../shared/utils/jwt";
import ChatWindow from "./ChatWindow";

export const ChatButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Chỉ hiển thị cho Customer đã đăng nhập
  const token = localStorage.getItem("accessToken");
  const user = token ? decodeToken(token) : null;
  
  if (!user || user.role !== "Customer") {
    return null;
  }

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
        aria-label="Open chat"
      >
        {isOpen ? (
          <XMarkIcon className="h-6 w-6" />
        ) : (
          <ChatBubbleLeftRightIcon className="h-6 w-6" />
        )}
      </button>

      {/* Chat Window */}
      {isOpen && <ChatWindow onClose={() => setIsOpen(false)} />}
    </>
  );
};
