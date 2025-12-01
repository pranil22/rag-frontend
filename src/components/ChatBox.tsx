import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ChatMessage, ChatRequest, ChatResponse } from "../types/chat";
import { API_BASE } from "../api";

interface ChatBoxProps {
    docId: string;
    messages: ChatMessage[]; // initial messages from parent
    onMessagesChange: (msgs: ChatMessage[]) => void;
}

const ChatBox = ({ docId, messages, onMessagesChange }: ChatBoxProps) => {
    const [localMessages, setLocalMessages] = useState<ChatMessage[]>(messages);
    const [question, setQuestion] = useState("");
    const [isThinking, setIsThinking] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    // Sync local state with parent when docId changes
    useEffect(() => {
        setLocalMessages(messages);
    }, [messages, docId]);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [localMessages]);

    const pushMessage = (msg: ChatMessage) => {
        setLocalMessages((prev) => {
            const updated = [...prev, msg];
            onMessagesChange(updated); // sync to parent
            return updated;
        });
    };

    const updateBotMessage = (id: string, text: string) => {
        setLocalMessages((prev) => {
            const updated = prev.map((m) => (m.id === id ? { ...m, text } : m));
            onMessagesChange(updated);
            return updated;
        });
    };

    const ask = async () => {
        if (!question.trim()) return;

        const userMsg: ChatMessage = {
            id: crypto.randomUUID(),
            sender: "you",
            text: question,
        };
        pushMessage(userMsg);

        const botId = crypto.randomUUID();
        pushMessage({ id: botId, sender: "bot", text: "" });

        setQuestion("");
        setIsThinking(true);

        const response = await fetch(`${API_BASE}/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question, doc_id: docId }),
        });

        const reader = response.body?.getReader();

        // Fix for TS error + runtime safety
        if (!reader) {
            updateBotMessage(botId, "❌ Streaming not supported by server.");
            setIsThinking(false);
            return;
        }

        const decoder = new TextDecoder();
        let fullText = "";

        setIsThinking(false);

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            fullText += chunk;

            updateBotMessage(botId, fullText);
        }
    };



    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            ask();
        }
    };

    return (
        <div className="p-4 w-full bg-white dark:bg-gray-900 shadow-lg rounded-xl border border-gray-200 dark:border-gray-700">

            {/* Chat area */}
            <div className="h-[500px] overflow-y-auto border border-gray-200 dark:border-gray-700 p-4 mb-4 bg-gray-50 dark:bg-gray-800 rounded-md">
                {localMessages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`flex items-start gap-3 my-3 animate-fadeUp ${msg.sender === "you" ? "justify-end" : "justify-start"
                            }`}
                    >

                        {/* Avatar */}
                        {msg.sender === "bot" && (
                            <img
                                src="/bot.webp"
                                className="w-8 h-8 rounded-full border dark:border-gray-600"
                            />
                        )}
                        {msg.sender === "you" && (
                            <img
                                src="/user.webp"
                                className="w-8 h-8 rounded-full border dark:border-gray-600 order-last"
                            />
                        )}

                        {/* Message bubble */}
                        <div
                            className={`
                    max-w-[75%] px-4 py-2 rounded-2xl text-sm shadow 
                    ${msg.sender === "you"
                                    ? "bg-blue-600 text-white rounded-br-none"
                                    : "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-none"
                                }
                `}
                        >
                            {msg.sender === "bot" ? (
                                <div className="prose prose-sm max-w-none dark:prose-invert">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {msg.text}
                                    </ReactMarkdown>
                                </div>
                            ) : (
                                msg.text
                            )}
                        </div>

                    </div>
                ))}


                {isThinking && (
                    <div className="my-2 flex justify-start">
                        <div className="px-4 py-2 rounded-2xl bg-gray-200 dark:bg-gray-700 text-xs flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-gray-500 animate-bounce" />
                            <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce delay-150" />
                            <span className="w-2 h-2 rounded-full bg-gray-300 animate-bounce delay-300" />
                            <span className="ml-2">Thinking…</span>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="relative">
                <input
                    className="w-full border border-gray-300 dark:border-gray-600 p-3 pr-16 rounded-full bg-white dark:bg-gray-800 text-sm"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask something from this PDF…"
                />

                <button
                    onClick={ask}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-full bg-blue-600 text-white"
                >
                    Send ➤
                </button>
            </div>
        </div>
    );
};

export default ChatBox;
