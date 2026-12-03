"use client";

import { useState } from "react";
import { Upload, AlertCircle, CheckCircle2, X, Loader2, FileText, Image as ImageIcon } from "lucide-react";

interface UploadResult {
  success: boolean;
  message: string;
  receiptUrl?: string;
}

export default function BulkPaymentImportClient({ adminName }: { adminName: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Check file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(selectedFile.type)) {
      setError("Please select an image (JPG, PNG, GIF, WebP) or PDF file");
      return;
    }

    // Check file size (max 10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10MB");
      return;
    }

    setFile(selectedFile);
    setError("");
    setResult(null);

    // Create preview for images
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }
  }

  async function handleUpload() {
    if (!file) {
      setError("Please select a file first");
      return;
    }

    setUploading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("uploadedBy", adminName);

      const res = await fetch("/api/admin/payments/upload-receipt", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setResult(data);
      if (data.success) {
        setFile(null);
        setPreview(null);
        // Reset file input
        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (fileInput) fileInput.value = "";
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-3">Upload Payment Receipt</h2>
        <p className="text-sm text-gray-700 mb-4">
          Upload a photo or scan of the payment receipt (image or PDF). The receipt will be stored for record-keeping.
        </p>

        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">Supported Formats:</h3>
          <ul className="text-xs text-blue-800 space-y-1">
            <li>📷 <strong>Images:</strong> JPG, PNG, GIF, WebP</li>
            <li>📄 <strong>Documents:</strong> PDF</li>
            <li>📏 <strong>Max Size:</strong> 10MB per file</li>
          </ul>
        </div>
      </div>

      {/* Upload Section */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Select File</h2>

        <div className="space-y-4">
          {/* File Input */}
          <div>
            <label className="block">
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary transition-colors cursor-pointer">
                {preview ? (
                  <div className="space-y-3">
                    <img src={preview} alt="Receipt preview" className="max-h-64 mx-auto rounded-lg" />
                    <p className="text-sm font-medium text-gray-700">{file?.name}</p>
                  </div>
                ) : file?.type === 'application/pdf' ? (
                  <div className="space-y-3">
                    <FileText className="w-16 h-16 text-primary mx-auto" />
                    <p className="text-sm font-medium text-gray-700">{file.name}</p>
                    <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      Click to select receipt file
                    </p>
                    <p className="text-xs text-gray-500">
                      or drag and drop (Image or PDF, max 10MB)
                    </p>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileSelect}
                  className="hidden"
                  disabled={uploading}
                />
              </div>
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-danger/10 border border-danger/20 text-danger rounded-lg px-4 py-3 text-sm flex items-start gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Upload Button */}
          {file && (
            <div className="flex gap-3">
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="btn-primary flex-1 inline-flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload Receipt
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setFile(null);
                  setPreview(null);
                  setError("");
                  const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
                  if (fileInput) fileInput.value = "";
                }}
                className="btn-secondary"
                disabled={uploading}
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Success Result */}
      {result && result.success && (
        <div className="card bg-success/5 border-success/20">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-success mb-2">Receipt Uploaded Successfully!</h3>
              <p className="text-sm text-gray-700">{result.message}</p>
              {result.receiptUrl && (
                <a 
                  href={result.receiptUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline mt-2 inline-block"
                >
                  View uploaded receipt →
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Notes */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <p className="font-semibold mb-1">Important Notes:</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>Upload clear, readable photos of receipts</li>
              <li>Receipts are stored securely and linked to payment records</li>
              <li>You can upload multiple receipts for different payments</li>
              <li>All uploads are logged in the audit trail</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
