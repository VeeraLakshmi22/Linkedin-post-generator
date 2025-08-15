import React, { useState, useCallback, useRef } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, Eye, Check } from 'lucide-react';
import axios, { AxiosInstance, AxiosError } from 'axios';

// Define the Axios instance with TypeScript
const api: AxiosInstance = axios.create({
  baseURL: 'http://localhost:5000',
  timeout: 30000,
});

// Define interface for API error responses
interface ApiErrorResponse {
  error: string;
}

export const TextExtractor: React.FC = () => {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [generatedCaption, setGeneratedCaption] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds 10MB limit.');
      return;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload an image (JPEG/PNG) or PDF file.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setExtractedText(null);
    setGeneratedCaption(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post<{ extractedText: string }>('/api/extract-text', formData);
      const { extractedText } = response.data;
      setExtractedText(extractedText);

      const aiResponse = await api.post<{ caption: string }>('/api/generate-caption', { extractedText });
      setGeneratedCaption(aiResponse.data.caption);
    } catch (err: unknown) {
      const error = err as AxiosError<ApiErrorResponse>;
      setError(
        error.response?.data?.error ||
        error.code === 'ECONNABORTED'
          ? 'Request timed out. Please try again.'
          : 'Failed to process the file.'
      );
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const copyToClipboard = async () => {
    if (generatedCaption) {
      await navigator.clipboard.writeText(generatedCaption);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const resetForm = () => {
    setExtractedText(null);
    setGeneratedCaption(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Upload className="w-5 h-5 mr-2 text-green-600" />
            Extract & Generate LinkedIn Caption
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Upload a certificate image or PDF (max 10MB) to auto-generate your LinkedIn post
          </p>
        </div>

        <div className="p-6">
          {!extractedText && !generatedCaption && (
            <div
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                dragActive ? 'border-green-400 bg-green-50' : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileInput}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isProcessing}
                ref={fileInputRef}
                aria-label="Upload certificate image or PDF"
              />

              {isProcessing ? (
                <div className="space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Processing...</h3>
                    <p className="text-sm text-gray-500">Extracting text and generating caption</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Upload Certificate</h3>
                    <p className="text-sm text-gray-500">Drag and drop an image or PDF or click to upload</p>
                    <p className="text-xs text-gray-400 mt-2">Supports JPEG, PNG, and PDF (max 10MB)</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
              <AlertCircle className="w-5 h-5 text-red-600 mr-3" />
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {extractedText && generatedCaption && (
            <div className="space-y-6">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <h3 className="text-lg font-medium text-gray-900">Extracted Text</h3>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 whitespace-pre-wrap text-gray-800">
                {extractedText}
              </div>

              <div className="flex items-center space-x-2 mt-6">
                <Eye className="w-5 h-5 text-blue-600" />
                <h4 className="text-lg font-medium text-gray-900">Generated LinkedIn Caption</h4>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 whitespace-pre-wrap text-gray-800">
                {generatedCaption}
              </div>
              <button
                onClick={copyToClipboard}
                className="mt-4 w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
                aria-label={copied ? 'Caption copied' : 'Copy caption to clipboard'}
              >
                {copied ? <Check className="w-4 h-4 mr-2" /> : <FileText className="w-4 h-4 mr-2" />}
                {copied ? 'Copied!' : 'Copy Caption'}
              </button>

              <button
                onClick={resetForm}
                className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-gray-700 transition-colors mt-4"
                aria-label="Upload another certificate"
              >
                Upload Another File
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};