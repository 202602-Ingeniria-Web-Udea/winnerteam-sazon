export interface ConversationItem {
  id: string;
  title: string;
  updated_at: string;
}
export interface UIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}
