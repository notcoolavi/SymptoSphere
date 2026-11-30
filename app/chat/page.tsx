import type { Metadata } from "next";
import ChatInterface from "@/components/ChatInterface";

export const metadata: Metadata = { title: "Symptom check" };

export default function ChatPage() {
  return <ChatInterface />;
}
