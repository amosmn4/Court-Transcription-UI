// src/pages/transcripts/UploadPage.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeftIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import { SessionSelector } from '../../components/sessions/SessionSelector';
import { AudioUpload } from '../../components/transcripts/AudioUpload';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { ROUTES } from '../../constants/routes.constants';

interface UploadFile {
  file: File;
  id: string;
  uploadProgress?: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

const UploadPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [uploadedFiles, setUploadedFiles] = useState<UploadFile[]>([]);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Handle successful upload
  const handleUploadSuccess = (files: any[]) => {
    setUploadedFiles(files);
    setUploadSuccess(true);
    setUploadError(null);
  };

  // Handle upload error
  const handleUploadError = (error: string) => {
    setUploadError(error);
    setUploadSuccess(false);
  };

  // Reset upload state when session changes
  const handleSessionSelect = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    setUploadedFiles([]);
    setUploadSuccess(false);
    setUploadError(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={() => navigate(ROUTES.DASHBOARD)}
            className="flex items-center"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Upload Court Audio
            </h1>
            <p className="text-gray-600">
              Upload audio recordings for automatic transcription
            </p>
          </div>
        </div>
      </div>

      {/* Upload Process Steps */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4">
          <div className="flex items-center">
            {/* Step 1: Select Session */}
            <div className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                selectedSessionId 
                  ? 'bg-court-blue text-white' 
                  : 'bg-gray-200 text-gray-600'
              }`}>
                {selectedSessionId ? <CheckCircleIcon className="h-5 w-5" /> : '1'}
              </div>
              <span className={`ml-2 text-sm font-medium ${
                selectedSessionId ? 'text-court-blue' : 'text-gray-600'
              }`}>
                Select Session
              </span>
            </div>

            {/* Arrow */}
            <div className="flex-1 mx-4 h-px bg-gray-200" />

            {/* Step 2: Upload Files */}
            <div className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                uploadSuccess
                  ? 'bg-court-blue text-white'
                  : selectedSessionId
                  ? 'bg-court-blue text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}>
                {uploadSuccess ? <CheckCircleIcon className="h-5 w-5" /> : '2'}
              </div>
              <span className={`ml-2 text-sm font-medium ${
                uploadSuccess
                  ? 'text-court-blue'
                  : selectedSessionId
                  ? 'text-gray-900'
                  : 'text-gray-600'
              }`}>
                Upload Audio
              </span>
            </div>

            {/* Arrow */}
            <div className="flex-1 mx-4 h-px bg-gray-200" />

            {/* Step 3: Processing */}
            <div className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                uploadSuccess
                  ? 'bg-yellow-500 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}>
                3
              </div>
              <span className={`ml-2 text-sm font-medium ${
                uploadSuccess ? 'text-yellow-600' : 'text-gray-600'
              }`}>
                Processing
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {uploadSuccess && (
        <Alert
          type="success"
          title="Upload Successful!"
          message="Your audio files have been uploaded and transcription has started. You will be notified when the transcripts are ready."
        />
      )}

      {/* Error Message */}
      {uploadError && (
        <Alert
          type="error"
          title="Upload Failed"
          message={uploadError}
          onClose={() => setUploadError(null)}
        />
      )}

      {/* Step 1: Session Selection */}
      {!selectedSessionId && (
        <SessionSelector
          selectedSessionId={selectedSessionId}
          onSessionSelect={handleSessionSelect}
          allowCreateNew={true}
        />
      )}

      {/* Step 2: File Upload */}
      {selectedSessionId && !uploadSuccess && (
        <div className="space-y-4">
          {/* Show selected session info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-blue-900">
                  Selected Session
                </h3>
                <p className="text-sm text-blue-700">
                  Session ID: {selectedSessionId}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedSessionId('')}
                className="text-blue-700 hover:text-blue-900"
              >
                Change Session
              </Button>
            </div>
          </div>

          {/* Audio Upload Component */}
          <AudioUpload
            sessionId={selectedSessionId}
            onUploadSuccess={handleUploadSuccess}
            onUploadError={handleUploadError}
            maxFiles={5}
          />
        </div>
      )}

      {/* Step 3: Upload Complete */}
      {uploadSuccess && (
        <div className="space-y-6">
          {/* Upload Summary */}
          <div className="bg-white shadow rounded-lg p-6">
            <div className="text-center">
              <CheckCircleIcon className="mx-auto h-16 w-16 text-green-500 mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Upload Complete!
              </h2>
              <p className="text-gray-600 mb-6">
                {uploadedFiles.length} audio file{uploadedFiles.length !== 1 ? 's' : ''} uploaded successfully for session {selectedSessionId}
              </p>
              
              {/* Upload Details */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="text-sm font-medium text-gray-900 mb-3">
                  Upload Summary
                </h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Session ID:</span>
                    <span className="font-medium">{selectedSessionId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Files uploaded:</span>
                    <span className="font-medium">{uploadedFiles.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <span className="font-medium text-yellow-600">Processing</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated completion:</span>
                    <span className="font-medium">15-30 minutes</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  onClick={() => {
                    setSelectedSessionId('');
                    setUploadedFiles([]);
                    setUploadSuccess(false);
                  }}
                  variant="secondary"
                >
                  Upload More Files
                </Button>
                <Button
                  onClick={() => navigate(ROUTES.TRANSCRIPTS)}
                >
                  View Transcripts
                </Button>
                <Button
                  onClick={() => navigate(ROUTES.DASHBOARD)}
                  variant="secondary"
                >
                  Back to Dashboard
                </Button>
              </div>
            </div>
          </div>

          {/* What happens next */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              What happens next?
            </h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-blue-600">1</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Audio Processing
                  </p>
                  <p className="text-sm text-gray-600">
                    Your audio files are being processed and prepared for transcription.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-blue-600">2</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    AI Transcription
                  </p>
                  <p className="text-sm text-gray-600">
                    Our AI system will convert speech to text with speaker identification and timestamps.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-blue-600">3</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Review and Verification
                  </p>
                  <p className="text-sm text-gray-600">
                    The assigned judge will review and verify the transcripts for accuracy.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircleIcon className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Ready for Use
                  </p>
                  <p className="text-sm text-gray-600">
                    Verified transcripts will be available for legal proceedings and can be downloaded.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadPage;