import * as signalR from "@microsoft/signalr";
import { getValidAccessToken } from "../../../shared/api/axiosAuth";
import { API_CONFIG } from "../../../shared/config/api";
import type {
  ConversationAssignedEvent,
  ConversationEvent,
  ViewMessageResponse,
} from "../types/chat";

interface ChatEvents {
  ReceiveMessage: ViewMessageResponse;
  ConversationAssigned: ConversationAssignedEvent;
  MessagesRead: ConversationEvent;
  ConversationClosed: ConversationEvent;
}

type Listener<T> = (payload: T) => void;

const EVENT_NAMES = [
  "ReceiveMessage",
  "ConversationAssigned",
  "MessagesRead",
  "ConversationClosed",
] as const satisfies readonly (keyof ChatEvents)[];

// The API sends some payloads in PascalCase.
const toCamelCase = (payload: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(payload).map(([key, value]) => [key[0].toLowerCase() + key.slice(1), value])
  );

class ChatSignalRService {
  private connection: signalR.HubConnection | null = null;
  private starting: Promise<void> | null = null;
  private readonly listeners = new Map<keyof ChatEvents, Set<Listener<never>>>();

  // The server forgets the groups of a lost connection, so they are joined again after reconnecting.
  private readonly joined = new Set<string>();

  /** Safe to call from several components: they all wait for the same connection. */
  start(): Promise<void> {
    if (this.isConnected() || !localStorage.getItem("accessToken")) return Promise.resolve();

    this.starting ??= this.connect().finally(() => {
      this.starting = null;
    });
    return this.starting;
  }

  on<E extends keyof ChatEvents>(event: E, listener: Listener<ChatEvents[E]>) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(listener as Listener<never>);
  }

  off<E extends keyof ChatEvents>(event: E, listener: Listener<ChatEvents[E]>) {
    this.listeners.get(event)?.delete(listener as Listener<never>);
  }

  isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }

  async joinConversation(conversationId: string): Promise<void> {
    this.joined.add(conversationId);
    if (this.isConnected()) await this.invoke("JoinConversation", conversationId);
  }

  async leaveConversation(conversationId: string): Promise<void> {
    this.joined.delete(conversationId);
    if (this.isConnected()) await this.invoke("LeaveConversation", conversationId);
  }

  private async connect(): Promise<void> {
    if (!this.connection) {
      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(API_CONFIG.CHAT_HUB, {
          // Called again for every reconnect; the token from page load has expired by then.
          accessTokenFactory: getValidAccessToken,
        })
        .withAutomaticReconnect({ nextRetryDelayInMilliseconds: () => 5000 })
        .configureLogging(signalR.LogLevel.Warning)
        .build();

      for (const event of EVENT_NAMES) {
        this.connection.on(event, (payload: Record<string, unknown>) => {
          const data = toCamelCase(payload) as never;
          this.listeners.get(event)?.forEach((listener) => listener(data));
        });
      }

      this.connection.onreconnected(() => this.rejoin());
    }

    await this.connection.start();
    await this.rejoin();
  }

  private async rejoin(): Promise<void> {
    await Promise.all([...this.joined].map((id) => this.invoke("JoinConversation", id)));
  }

  private async invoke(method: string, conversationId: string): Promise<void> {
    try {
      await this.connection!.invoke(method, conversationId);
    } catch (error) {
      console.error(`${method} failed for conversation ${conversationId}:`, error);
    }
  }
}

export const chatSignalRService = new ChatSignalRService();
