import { useState } from "react";
import FileUpload from "./components/FileUpload";
import ChatBox from "./components/ChatBox";
import type { ChatMessage, ChatSession, UploadResponse } from "./types/chat";

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messagesBySession, setMessagesBySession] =
    useState<Record<string, ChatMessage[]>>({});

  const handleUploaded = (info: UploadResponse) => {
    const id = crypto.randomUUID();
    const session: ChatSession = {
      id,
      title: info.docId,
      docId: info.docId,
    };

    setSessions((prev) => [session, ...prev]);
    setActiveSessionId(id);
    setMessagesBySession((prev) => ({ ...prev, [id]: [] }));
    setSidebarOpen(false); 
  };

  const handleMessagesChange = (id: string, msgs: ChatMessage[]) => {
    setMessagesBySession((prev) => ({ ...prev, [id]: msgs }));
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;
  const activeMessages = activeSessionId
    ? messagesBySession[activeSessionId] || []
    : [];

  return (
    <div>
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">

        {/* ---- TOP MOBILE HEADER ---- */}
        <div className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-950 shadow">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-xl"
          >
            ☰
          </button>
          <h1 className="text-lg font-bold">Chat with PDF</h1>
        </div>

        {/* ---- SIDEBAR ---- */}
        <aside
          className={`
            fixed top-0 left-0 h-full z-40 w-64
            bg-white dark:bg-gray-950
            border-r border-gray-200 dark:border-gray-700
            transform transition-transform duration-300
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          `}
        >
          <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
            <h2 className="text-lg font-bold hidden lg:block">
              Chat with PDF
            </h2>
            <button
              className="lg:hidden text-xl"
              onClick={() => setSidebarOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="p-4 border-b dark:border-gray-700">
            <FileUpload onUploaded={handleUploaded} />
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            <h3 className="text-sm mb-2 text-gray-500 dark:text-gray-400">Chats</h3>

            {sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setActiveSessionId(s.id);
                  setSidebarOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm truncate 
                  ${s.id === activeSessionId
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"}`
                }
              >
                {s.title}
              </button>
            ))}
          </div>
        </aside>

        {/* ---- CHAT AREA ---- */}
        <main className="flex-1 flex flex-col pt-14 lg:pt-0">
          {!activeSession ? (
            <div className="flex flex-col items-center justify-center flex-1 text-center p-6">
              <h2 className="text-xl font-semibold mb-2 text-gray-500">
                Upload a PDF to start chatting
              </h2>
              <p className="text-gray-500">Use the sidebar to upload files</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col p-2 sm:p-4 lg:p-6 overflow-hidden">
              <div className="flex-1 w-full mx-auto max-w-4xl">
                <ChatBox
                  docId={activeSession.docId}
                  messages={activeMessages}
                  onMessagesChange={(msgs) =>
                    handleMessagesChange(activeSession.id, msgs)
                  }
                />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
