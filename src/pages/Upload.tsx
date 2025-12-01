import { useState } from "react";
import FileUpload from "../components/FileUpload";
import ChatBox from "../components/ChatBox";
import type { UploadResponse, ChatMessage } from "../types/chat";

const UploadPage = () => {
  const [docInfo, setDocInfo] = useState<UploadResponse | null>(null);

  // NEW → store messages for this doc
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Upload your PDF</h1>

      {!docInfo ? (
        <FileUpload
          onUploaded={(info) => {
            setDocInfo(info);
            setMessages([]); // reset chat when new PDF uploaded
          }}
        />
      ) : (
        <ChatBox
          docId={docInfo.docId}
          messages={messages}
          onMessagesChange={setMessages}
        />
      )}
    </div>
  );
};

export default UploadPage;
