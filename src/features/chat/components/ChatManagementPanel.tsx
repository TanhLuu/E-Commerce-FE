// src/features/chat/components/ChatManagementPanel.tsx
import { useState } from "react";
import { useChatManagement } from "../hooks/useChatManagement";
import { ConversationStatus, type ViewStaffConversationResponse } from "../types/chat";
import { format } from "../../../shared/utils/format";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ConversationDetailView from "./ConversationDetailView";

interface ChatManagementPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChatManagementPanel = ({ isOpen, onClose }: ChatManagementPanelProps) => {
  const { conversations, loading, error, refreshConversations } = useChatManagement();
  const [selectedStatus, setSelectedStatus] = useState<ConversationStatus>(ConversationStatus.Open);
  const [selectedConversation, setSelectedConversation] = useState<ViewStaffConversationResponse | null>(null);

  if (!isOpen) return null;

  const filteredConversations = conversations.filter((c) => c.status === selectedStatus);

  const getStatusBadge = (status: ConversationStatus) => {
    const styles = {
      [ConversationStatus.Open]: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      [ConversationStatus.Waiting]: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
      [ConversationStatus.Closed]: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[status]}`}>
        {status}
      </span>
    );
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Side Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-4xl bg-white dark:bg-gray-900 shadow-2xl z-50 flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-600 to-purple-600">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {selectedConversation ? "Conversation Details" : "Chat Management"}
            </h2>
            <p className="text-blue-100 text-sm mt-1">
              {selectedConversation 
                ? `Conversation with customer ${selectedConversation.customerId.slice(0, 8)}...`
                : "Manage customer support conversations"
              }
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedConversation(null);
              onClose();
            }}
            className="p-2 rounded-lg hover:bg-white/20 transition-colors"
          >
            <XMarkIcon className="h-6 w-6 text-white" />
          </button>
        </div>

        {/* Content */}
        {selectedConversation ? (
          <ConversationDetailView
            conversation={selectedConversation}
            onBack={() => setSelectedConversation(null)}
            onRefresh={refreshConversations}
          />
        ) : (
          <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex justify-center items-center h-96">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : error ? (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-red-800 dark:text-red-200">{error}</p>
              <button
                onClick={refreshConversations}
                className="mt-2 text-sm text-red-600 dark:text-red-400 hover:underline"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              {/* Filters */}
              <div className="mb-6 flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedStatus(ConversationStatus.Open)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedStatus === ConversationStatus.Open
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                  }`}
                >
                  Open ({conversations.filter((c) => c.status === ConversationStatus.Open).length})
                </button>
                <button
                  onClick={() => setSelectedStatus(ConversationStatus.Closed)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedStatus === ConversationStatus.Closed
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                  }`}
                >
                  Closed ({conversations.filter((c) => c.status === ConversationStatus.Closed).length})
                </button>
              </div>

              {/* Conversations List */}
              {filteredConversations.length === 0 ? (
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center">
                  <p className="text-gray-500 dark:text-gray-400">No conversations found</p>
                </div>
              ) : (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden border border-gray-200 dark:border-gray-700">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Conversation ID
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Customer ID
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Created At
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Assigned At
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {filteredConversations.map((conversation) => (
                          <tr
                            key={conversation.conversationId}
                            className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                          >
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-mono text-gray-900 dark:text-gray-100">
                              {conversation.conversationId.slice(0, 8)}...
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-mono text-gray-900 dark:text-gray-100">
                              {conversation.customerId.slice(0, 8)}...
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {getStatusBadge(conversation.status as ConversationStatus)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                              {format.formatDateTime(conversation.createdAt)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                              {conversation.assignedAt
                                ? format.formatDateTime(conversation.assignedAt)
                                : "-"}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm">
                              <button 
                                onClick={() => setSelectedConversation(conversation)}
                                className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                              >
                                View Details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes slide-in-right {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default ChatManagementPanel;
