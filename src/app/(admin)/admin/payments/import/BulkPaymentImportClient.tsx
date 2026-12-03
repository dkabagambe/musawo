"use client";

import { useState } from "react";
import { Upload, Download, AlertCircle, CheckCircle2, X, Loader2 } from "lucide-react";

interface ImportResult {
  success: boolean;
  processed: number;
  failed: number;
  errors: Array<{ row: number; error: string; data: any }>;
  payments: Array<{
    studentNumber: string;
    studentName: string;
    amount: number;
    course: string;
  }>;
}

export default function BulkPaymentImportClient({ adminName }: { adminName: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState("");

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith(".csv")) {
      setError("Please select a CSV file");
      return;
    }

    setFile(selectedFile);
    setError("");
    setResult(null);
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

      const res = await fetch("/api/admin/payments/import", {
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

  function downloadTemplate() {
    const template = `studentNumber,amount,method,referenceNumber,bankName,notes
S2024001,100000,MTN_MOMO,TXN123456,,First installment
S2024002,150000,BANK_TRANSFER,REF789,Stanbic Bank,Full payment
S2024003,50000,AIRTEL_MONEY,AIR456,,Partial payment`;

    const blob = new Blob([template], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "payment-import-template.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-3">Instructions</h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
          <li>Download the CSV template below</li>
          <li>Fill in student payment details (one student per row)</li>
          <li>Upload the completed CSV file</li>
          <li>Review the results and fix any errors if needed</li>
        </ol>

        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">Required CSV Columns:</h3>
          <ul className="text-xs text-blue-800 space-y-1">
            <li><strong>studentNumber</strong> (required) - Student registration number</li>
            <li><strong>amount</strong> (required) - Payment amount in UGX</li>
            <li><strong>method</strong> (required) - MTN_MOMO, AIRTEL_MONEY, BANK_TRANSFER, CARD, or MANUAL</li>
            <li><strong>referenceNumber</strong> (optional) - Transaction reference</li>
            <li><strong>bankName</strong> (optional) - Bank name if method is BANK_TRANSFER</li>
            <li><strong>notes</strong> (optional) - Internal notes</li>
          </ul>
        </div>

        <button
          onClick={downloadTemplate}
          className="btn-outline mt-4 inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Download CSV Template
        </button>
      </div>

      {/* Upload Section */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Upload CSV File</h2>

        <div className="space-y-4">
          {/* File Input */}
          <div>
            <label className="block">
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary transition-colors cursor-pointer">
                <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-700 mb-1">
                  {file ? file.name : "Click to select CSV file"}
                </p>
                <p className="text-xs text-gray-500">
                  {file ? `${(file.size / 1024).toFixed(2)} KB` : "or drag and drop"}
                </p>
                <input
                  type="file"
                  accept=".csv"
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
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="btn-primary w-full inline-flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload and Process
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Import Results</h2>
            {result.success && (
              <span className="badge badge-success">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Complete
              </span>
            )}
          </div>

          {/* Summary */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-success/10 rounded-lg p-4">
              <p className="text-sm text-gray-500 mb-1">Successfully Processed</p>
              <p className="text-2xl font-bold text-success">{result.processed}</p>
            </div>
            <div className="bg-danger/10 rounded-lg p-4">
              <p className="text-sm text-gray-500 mb-1">Failed</p>
              <p className="text-2xl font-bold text-danger">{result.failed}</p>
            </div>
          </div>

          {/* Successful Payments */}
          {result.payments.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                ✅ Payments Recorded ({result.payments.length})
              </h3>
              <div className="space-y-2">
                {result.payments.map((payment, idx) => (
                  <div
                    key={idx}
                    className="bg-success/5 border border-success/20 rounded-lg p-3 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">
                          {payment.studentName} ({payment.studentNumber})
                        </p>
                        <p className="text-xs text-gray-500">{payment.course}</p>
                      </div>
                      <p className="font-bold text-success">
                        UGX {payment.amount.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Errors */}
          {result.errors.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-danger mb-3">
                ❌ Errors ({result.errors.length})
              </h3>
              <div className="space-y-2">
                {result.errors.map((err, idx) => (
                  <div
                    key={idx}
                    className="bg-danger/5 border border-danger/20 rounded-lg p-3 text-sm"
                  >
                    <div className="flex items-start gap-2">
                      <X className="w-4 h-4 text-danger flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-medium text-danger mb-1">Row {err.row}: {err.error}</p>
                        <p className="text-xs text-gray-600 font-mono">
                          {JSON.stringify(err.data)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-3">
                Fix the errors in your CSV file and upload again.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Notes */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <p className="font-semibold mb-1">Important Notes:</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>All payments will be recorded as COMPLETED immediately</li>
              <li>Students will receive email and in-app notifications</li>
              <li>Enrolment statuses will update automatically</li>
              <li>All imports are logged in the audit trail</li>
              <li>Double-check your CSV before uploading to avoid duplicate payments</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
