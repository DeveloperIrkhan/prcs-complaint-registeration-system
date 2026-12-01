import { SenderType } from "@/enums/SenderType";
import { IMessages } from "@/interfaces/interfaces";
import React from "react";

interface ConversationProps {
  messages: IMessages | null;
}

const Conversation = ({ messages }: ConversationProps) => {
  const hasMessages = (messages?.complaintMessage?.length ?? 0) > 0;

  return (
    <div className="flex max-h-80 flex-col gap-3 overflow-y-auto px-2 py-3">
      {hasMessages ? (
        messages?.complaintMessage?.map((item, index) => {
          const isAdmin = item.sender === SenderType.isAdmin;
          const time = item.createdAt
            ? new Date(item.createdAt).toLocaleString()
            : "";

          return (
            <div
              key={index}
              className={`flex items-start ${isAdmin ? "justify-start" : "justify-end"}`}
            >
              <div
                className={`max-w-[75%] px-4 py-2 shadow-sm ${
                  isAdmin
                    ? "rounded-bl-2xl rounded-tr-2xl bg-green-800 text-white"
                    : "rounded-br-2xl rounded-tl-2xl bg-gray-900 text-white"
                }`}
              >
                <p className="text-sm">{item.message}</p>
                <span className="mt-1 block text-right text-[11px] text-white/60">
                  {time}
                </span>
              </div>
            </div>
          );
        })
      ) : (
        <p className="py-6 text-center text-sm italic text-gray-500">
          No messages yet. Start the conversation.
        </p>
      )}
    </div>
  );
};

export default Conversation;
