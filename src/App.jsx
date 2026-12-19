import { useState, useRef, useEffect } from "react";
import { main } from "./chatbot/index";
import Markdown from 'react-markdown';
import { PiChatTeardropTextDuotone,PiChatTeardropSlashDuotone  } from "react-icons/pi";



export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(true);
  const [input, setInput] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text: "Hi there! How can I help you today?",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
    
  ]);

  const messagesEndRef = useRef(null);

  // Auto-scroll to the bottom when new messages or typing state appear
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isReplying, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    const userText = input.trim();
    if (!userText || isReplying) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: userText,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsReplying(true);

    try {
      // 1. Await the actual string response from main() instead of storing a Promise
      const replyText = await main(userText);

      const botMessage = {
        id: Date.now() + 1,
        sender: "bot",
        text: replyText,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Chatbot error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: "Sorry, something went wrong while fetching the answer. Please try again.",
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } finally {
      setIsReplying(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end ">
      {/* Collapsible Chat Window */}
      {isOpen && (
        <div className="mb-3 flex h-[480px] w-80 sm:w-96 flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-2xl transition-all">
          {/* 1. Header & Collapse Button */}
          <div className="navbar min-h-14 bg-brand-gradient px-4 text-primary-content">
            <div className="flex-1 items-center gap-2">
      
              <div>
                <h3 className="text-sm font-bold leading-tight">PSCCHC Assistant</h3>
                <div className="flex items-center gap-1">
                 <span class="relative flex size-3">
  <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
  <span class="relative inline-flex size-3 rounded-full bg-emerald-500"></span>
</span>
                <p className="text-xs opacity-80"> Online</p>
              </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="btn btn-circle btn-ghost btn-sm text-primary-content"
              aria-label="Collapse chat"
            >
              ✕
            </button>
          </div>

          {/* 2. Chat Messages Part */}
          <div className="flex-1 overflow-y-auto bg-base-200/50 p-4 space-y-2">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat ${
                  msg.sender === "user" ? "chat-end" : "chat-start"
                }`}
              >
                <div className="chat-header mb-1 text-xs opacity-60 ">
                  {msg.sender === "user" ? "You" : "PSCCHC Assistant"}
                  <time className="ml-1">{msg.time}</time>
                </div>
                <div
                  className={`chat-bubble text-sm  ${
                    msg.sender === "user"
                      ? "chat-bubble-primary"
                      : "bg-base-100 text-base-content shadow-sm card "
                  }`}
                >
                     <Markdown>{typeof msg.text === "string" ? msg.text : ""}</Markdown>
                </div>
              </div>
            ))}

            {/* 3. Replying / Typing Indicator Part */}
            {isReplying && (
              <div className="chat chat-start">
                <div className="chat-header mb-1 text-xs opacity-60">
                  Assistant is replying...
                </div>
                <div className="chat-bubble bg-base-100 text-base-content shadow-sm flex items-center">
                  <span className="loading loading-dots loading-sm text-[#008793]"></span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* 4. Input Part */}
          <form
            onSubmit={handleSend}
            className="border-t border-base-300 bg-base-100 p-3"
          >
            <div className="join w-full ">
              <textarea

                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                className="resize-none input input-bordered input-sm join-item w-60 focus:outline-none text-base  "
              />
              <button
                type="submit"
                disabled={!input.trim() || isReplying}
                className="btn btn-primary join-item btn-sm w-20 text-sm"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Toggle Button (Reopens when collapsed) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-circle bg-brand-gradient btn-lg shadow-lg"
        aria-label="Toggle chatbot"
      >
        {isOpen ? (
          <span className="text-xl"><PiChatTeardropSlashDuotone className="h-8 w-8 text-white" />
</span>
        ) : (
         <PiChatTeardropTextDuotone  className="h-8 w-8 text-white" />

          // <svg
          //   xmlns="http://w3.org"
          //   className="h-6 w-6"
          //   fill="none"
          //   viewBox="0 0 24 24"
          //   stroke="currentColor"
          // >
          //   <path
          //     strokeLinecap="round"
          //     strokeLinejoin="round"
          //     strokeWidth={2}
          //     d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
          //   />
          // </svg>
        )}
      </button>
    </div>
  );
}
