// src/features/chat/services/chatSignalRService.ts
import * as signalR from "@microsoft/signalr";

class ChatSignalRService {
  private connection: signalR.HubConnection | null = null;
  private listeners: Map<string, Function[]> = new Map();

  async start() {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      return;
    }

    const token = localStorage.getItem("accessToken");
    if (!token) {
      console.warn("No access token found, skipping SignalR connection");
      return;
    }

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${import.meta.env.VITE_API_BASE_URL}/hubs/chat`, {
        accessTokenFactory: () => token,
        // Allow fallback to LongPolling if WebSockets fails
        transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.LongPolling,
        skipNegotiation: false,
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: () => 5000, // Retry every 5 seconds
      })
      .configureLogging(signalR.LogLevel.Information)
      .build();

    // Setup event handlers
    this.connection.on("ReceiveMessage", (payload: any) => {
      // Backend sends PascalCase, convert to camelCase
      const message = {
        messageId: payload.MessageId || payload.messageId,
        conversationId: payload.ConversationId || payload.conversationId,
        senderId: payload.SenderId || payload.senderId,
        senderRole: payload.SenderRole || payload.senderRole,
        content: payload.Content || payload.content,
        createdAt: payload.CreatedAt || payload.createdAt,
      };
      console.log("📩 Received message:", message);
      this.emit("ReceiveMessage", message);
    });

    this.connection.on("ConversationAssigned", (payload: any) => {
      const data = {
        conversationId: payload.ConversationId || payload.conversationId,
        staffId: payload.StaffId || payload.staffId
      };
      console.log("👤 Conversation assigned:", data);
      this.emit("ConversationAssigned", data);
    });

    this.connection.on("ConversationUpdated", (payload: any) => {
      console.log("🔄 Conversation updated:", payload);
      this.emit("ConversationUpdated", payload);
    });

    this.connection.on("MessagesRead", (payload: any) => {
      console.log("👁️ Messages read:", payload);
      this.emit("MessagesRead", payload);
    });

    this.connection.on("ConversationClosed", (payload: any) => {
      console.log("🔒 Conversation closed:", payload);
      this.emit("ConversationClosed", payload);
    });

    try {
      await this.connection.start();
      console.log("✅ SignalR Connected to Chat Hub");
    } catch (err) {
      console.error("❌ SignalR Connection Error:", err);
      console.error("Make sure:");
      console.error("1. Backend is running");
      console.error("2. VITE_API_BASE_URL is set correctly:", import.meta.env.VITE_API_BASE_URL);
      console.error("3. CORS is configured on backend to allow:", window.location.origin);
      console.error("4. Chat hub is registered at: /hubs/chat");
    }
  }

  async stop() {
    if (this.connection) {
      try {
        await this.connection.stop();
      } catch (err) {
        console.error("Error stopping connection:", err);
      }
      this.connection = null;
      this.listeners.clear();
    }
  }

  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => callback(data));
    }
  }

  isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }

  // Join conversation group để nhận messages real-time
  async joinConversation(conversationId: string): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      console.warn("Cannot join conversation: SignalR not connected");
      return;
    }

    try {
      await this.connection.invoke("JoinConversation", conversationId);
      console.log(`✅ Joined conversation: ${conversationId}`);
    } catch (err) {
      console.error(`❌ Failed to join conversation ${conversationId}:`, err);
    }
  }

  // Leave conversation group
  async leaveConversation(conversationId: string): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      return;
    }

    try {
      await this.connection.invoke("LeaveConversation", conversationId);
      console.log(`✅ Left conversation: ${conversationId}`);
    } catch (err) {
      console.error(`❌ Failed to leave conversation ${conversationId}:`, err);
    }
  }

  // Mark conversation as read via SignalR
  async markConversationRead(conversationId: string): Promise<void> {
    if (!this.connection || this.connection.state !== signalR.HubConnectionState.Connected) {
      console.warn("Cannot mark as read: SignalR not connected");
      return;
    }

    try {
      await this.connection.invoke("ConversationRead", conversationId);
      console.log(`✅ Marked conversation as read: ${conversationId}`);
    } catch (err) {
      console.error(`❌ Failed to mark conversation as read ${conversationId}:`, err);
    }
  }
}

export const chatSignalRService = new ChatSignalRService();
