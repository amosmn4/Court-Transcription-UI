// src/components/transcripts/AudioUpload.tsx
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  CloudArrowUpIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  DocumentIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { Alert } from '../common/Alert';
import { validateAudioFile, formatFileSize } from '../../utils/validation.utils';
// import { formatDuration } from '../../utils/format.utils';
import { AUDIO_CONFIG, AUDIO_TYPE_LABELS } from '../../constants/audio.constants';
import { clsx } from 'clsx';

interface AudioFile {
  file: File;
  id: string;
  preview?: string;
  uploadProgress?: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

interface AudioUploadProps {
  sessionId?: string;
  onUploadSuccess?: (files: AudioFile[]) => void;
  onUploadError?: (error: string) => void;
  maxFiles?: number;
}

export const AudioUpload: React.FC<AudioUploadProps> = ({
  sessionId,
  onUploadSuccess,
  onUploadError,
  maxFiles = 5,
}) => {
  const [uploadedFiles, setUploadedFiles] = useState<AudioFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Handle file drop
  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setUploadError(null);

    // Handle rejected files
    if (rejectedFiles.length > 0) {
      const firstRejection = rejectedFiles[0];
      setUploadError(`File rejected: ${firstRejection.errors[0]?.message || 'Invalid file'}`);
      return;
    }

    // Validate and add accepted files
    const newFiles: AudioFile[] = [];
    
    for (const file of acceptedFiles) {
      const validation = validateAudioFile(file);
      
      if (!validation.isValid) {
        setUploadError(validation.error || 'Invalid file');
        continue;
      }

      newFiles.push({
        file,
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        status: 'pending',
      });
    }

    setUploadedFiles(prev => [...prev, ...newFiles].slice(0, maxFiles));
  }, [maxFiles]);

  // Configure dropzone
  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragAccept,
    isDragReject,
  } = useDropzone({
  // ...existing code...
    onDrop,
    accept: {
    'audio/*': AUDIO_CONFIG.extensions,
    },
    maxSize: AUDIO_CONFIG.maxFileSizeMB * 1024 * 1024, // Convert MB to bytes
    maxFiles: maxFiles - uploadedFiles.length,
    disabled: isUploading,
  });

  // Remove file from list
  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
    setUploadError(null);
  };

  // Upload files to server
  const handleUpload = async () => {
    if (!sessionId) {
      setUploadError('Please select a session first');
      return;
    }

    const pendingFiles = uploadedFiles.filter(f => f.status === 'pending');
    if (pendingFiles.length === 0) {
      setUploadError('No files to upload');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      // Upload each file
      for (const fileItem of pendingFiles) {
        // Update status to uploading
        setUploadedFiles(prev =>
          prev.map(f =>
            f.id === fileItem.id
              ? { ...f, status: 'uploading', uploadProgress: 0 }
              : f
          )
        );

        // TODO: Replace with actual API call
        await simulateUpload(fileItem, sessionId);
      }

      onUploadSuccess?.(uploadedFiles);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      setUploadError(errorMessage);
      onUploadError?.(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  // Simulate file upload (replace with real API call)
  const simulateUpload = async (fileItem: AudioFile, sessionId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30;
        
        setUploadedFiles(prev =>
          prev.map(f =>
            f.id === fileItem.id
              ? { ...f, uploadProgress: Math.min(progress, 100) }
              : f
          )
        );

        if (progress >= 100) {
          clearInterval(interval);
          setUploadedFiles(prev =>
            prev.map(f =>
              f.id === fileItem.id
                ? { ...f, status: 'success', uploadProgress: 100 }
                : f
            )
          );
          resolve();
        }
      }, 200);

      // Simulate occasional failures for testing
      setTimeout(() => {
        if (Math.random() < 0.1) { // 10% chance of failure
          clearInterval(interval);
          setUploadedFiles(prev =>
            prev.map(f =>
              f.id === fileItem.id
                ? { ...f, status: 'error', error: 'Upload failed' }
                : f
            )
          );
          reject(new Error('Simulated upload failure'));
        }
      }, 1000);
    });
  };

  // Dropzone styling
  const dropzoneClasses = clsx(
    'border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer',
    {
      'border-court-blue bg-blue-50': isDragAccept,
      'border-red-400 bg-red-50': isDragReject,
      'border-gray-300 hover:border-gray-400': !isDragActive && !isUploading,
      'border-gray-200 bg-gray-50 cursor-not-allowed': isUploading,
    }
  );

  return (
    <div className="space-y-6">
      {/* Upload Instructions */}
      <Card title="Upload Audio Files" subtitle="Upload court session recordings for transcription">
        {/* Dropzone */}
        <div {...getRootProps()} className={dropzoneClasses}>
          <input {...getInputProps()} />
          <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          
          {isDragActive ? (
            <div>
              <p className="text-lg font-medium text-court-blue mb-2">
                Drop your audio files here
              </p>
            </div>
          ) : (
            <div>
              <p className="text-lg font-medium text-gray-900 mb-2">
                Drag and drop audio files here, or click to browse
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Supports: {Object.values(AUDIO_TYPE_LABELS).join(', ')}
              </p>
              <p className="text-xs text-gray-400">
                Maximum file size: {formatFileSize(AUDIO_CONFIG.maxFileSizeMB * 1024 * 1024)} • Maximum {maxFiles} files
              </p>
            </div>
          )}
        </div>

        {/* Upload Error */}
        {uploadError && (
          <Alert
            type="error"
            message={uploadError}
            onClose={() => setUploadError(null)}
          />
        )}

        {/* File List */}
        {uploadedFiles.length > 0 && (
          <div className="mt-6 space-y-3">
            <h3 className="text-sm font-medium text-gray-900">
              Selected Files ({uploadedFiles.length}/{maxFiles})
            </h3>
            
            {uploadedFiles.map((fileItem) => (
              <FileItem
                key={fileItem.id}
                fileItem={fileItem}
                onRemove={removeFile}
                disabled={isUploading}
              />
            ))}
          </div>
        )}

        {/* Upload Button */}
        {uploadedFiles.length > 0 && (
          <div className="mt-6 flex justify-between items-center">
            <p className="text-sm text-gray-500">
              {uploadedFiles.filter(f => f.status === 'pending').length} files ready to upload
            </p>
            <Button
              onClick={handleUpload}
              disabled={isUploading || !sessionId || uploadedFiles.every(f => f.status !== 'pending')}
              loading={isUploading}
            >
              {isUploading ? 'Uploading...' : 'Upload Files'}
            </Button>
          </div>
        )}
      </Card>

      {/* Upload Requirements */}
      <Card title="Upload Requirements">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Supported Formats:</h4>
            <ul className="space-y-1 text-gray-600">
              <li>• MP3 files (.mp3)</li>
              <li>• WAV files (.wav)</li>
              <li>• M4A files (.m4a)</li>
              <li>• MP4 Audio (.mp4)</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Requirements:</h4>
            <ul className="space-y-1 text-gray-600">
              <li>• Maximum file size: {formatFileSize(AUDIO_CONFIG.maxFileSizeMB * 1024 * 1024)}</li>
              <li>• Clear audio quality recommended</li>
              <li>• Single session per file preferred</li>
              <li>• Ensure proper microphone placement</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

// Individual file item component
interface FileItemProps {
  fileItem: AudioFile;
  onRemove: (fileId: string) => void;
  disabled: boolean;
}

const FileItem: React.FC<FileItemProps> = ({ fileItem, onRemove, disabled }) => {
  const { file, status, uploadProgress = 0, error } = fileItem;

  const getStatusIcon = () => {
    switch (status) {
      case 'success':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'error':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
      case 'uploading':
        return <div className="h-5 w-5 border-2 border-court-blue border-t-transparent rounded-full animate-spin" />;
      default:
        return <DocumentIcon className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'success':
        return 'Upload complete';
      case 'error':
        return error || 'Upload failed';
      case 'uploading':
        return `Uploading... ${Math.round(uploadProgress)}%`;
      default:
        return 'Ready to upload';
    }
  };

  return (
    <div className="flex items-center p-4 bg-gray-50 rounded-lg border border-gray-200">
      <div className="flex-shrink-0">
        {getStatusIcon()}
      </div>
      
      <div className="ml-3 flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">
          {file.name}
        </p>
        <div className="flex items-center space-x-2 mt-1">
          <p className="text-xs text-gray-500">
            {formatFileSize(file.size)}
          </p>
          <span className="text-xs text-gray-400">•</span>
          <p className={clsx(
            'text-xs',
            status === 'error' ? 'text-red-600' : 'text-gray-500'
          )}>
            {getStatusText()}
          </p>
        </div>
        
        {/* Progress bar for uploading */}
        {status === 'uploading' && (
          <div className="mt-2 w-full bg-gray-200 rounded-full h-1">
            <div
              className="bg-court-blue h-1 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}
      </div>

      {/* Remove button */}
      {!disabled && status !== 'uploading' && (
        <button
          onClick={() => onRemove(fileItem.id)}
          className="ml-3 text-gray-400 hover:text-red-500"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      )}
    </div>
  );
};