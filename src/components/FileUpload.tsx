import { useState } from "react";
import { API_BASE } from "../api";
import type { UploadResponse } from "../types/chat";

interface FileUploadProps {
  onUploaded: (info: UploadResponse) => void;
}

const FileUpload = ({ onUploaded }: FileUploadProps) => {
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const uploadFile = async (file: File) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${API_BASE}/upload`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    const info: UploadResponse = {
      chunks: data.chunks,
      docId: file.name,
    };

    onUploaded(info);
    setLoading(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === "application/pdf") {
      uploadFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  return (
    <div className="mb-4">
      <div
        className={`p-6 border-2 border-dashed rounded-xl cursor-pointer transition
        ${
          isDragging
            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
            : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <p className="text-center text-sm text-gray-600 dark:text-gray-300">
          Drag & drop a PDF here, or{" "}
          <label className="text-blue-600 dark:text-blue-400 underline cursor-pointer">
            browse
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        </p>
        {loading && (
          <p className="mt-3 text-center text-blue-500 dark:text-blue-300">
            Uploading & indexing your PDF…
          </p>
        )}
      </div>
    </div>
  );
};

export default FileUpload;
