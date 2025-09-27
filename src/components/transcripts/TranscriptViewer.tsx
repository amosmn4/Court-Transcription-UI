// src/components/transcripts/TranscriptViewer.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  PlayIcon,
  PauseIcon,
  MagnifyingGlassIcon,
  SpeakerWaveIcon,
  DocumentArrowDownIcon,
  CheckBadgeIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Card } from '../common/Card';
import { Alert } from '../common/Alert';
import { TranscriptData, TranscriptSegment as TranscriptSegmentModel } from '../../types/transcript.types';
import { formatDuration } from '../../utils/format.utils';
import { clsx } from 'clsx';

interface TranscriptViewerProps {
  transcript: TranscriptData;
  audioUrl?: string;
  isVerified?: boolean;
  canEdit?: boolean;
  onVerify?: () => void;
  onEdit?: (segmentId: number, newText: string) => void;
  onDownload?: () => void;
}

export const TranscriptViewer: React.FC<TranscriptViewerProps> = ({
  transcript,
  audioUrl,
  isVerified = false,
  canEdit = false,
  onVerify,
  onEdit,
  onDownload,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeSegmentId, setActiveSegmentId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingSegmentId, setEditingSegmentId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');

  const audioRef = useRef<HTMLAudioElement>(null);
  const transcriptContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (audioRef.current && audioUrl) {
      const audio = audioRef.current;

      const handleLoadedMetadata = () => setDuration(audio.duration);
      const handleTimeUpdate = () => {
        setCurrentTime(audio.currentTime);
        updateActiveSegment(audio.currentTime);
      };
      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);
      const handleEnded = () => setIsPlaying(false);

      audio.addEventListener('loadedmetadata', handleLoadedMetadata);
      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('play', handlePlay);
      audio.addEventListener('pause', handlePause);
      audio.addEventListener('ended', handleEnded);

      return () => {
        audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
        audio.removeEventListener('timeupdate', handleTimeUpdate);
        audio.removeEventListener('play', handlePlay);
        audio.removeEventListener('pause', handlePause);
        audio.removeEventListener('ended', handleEnded);
      };
    }
  }, [audioUrl]);

  const updateActiveSegment = (time: number) => {
    const segment = transcript.segments.find(
      (seg) => time >= seg.start_time && time <= seg.end_time
    );
    setActiveSegmentId(segment?.id ?? null);
  };

  const togglePlayback = () => {
    if (!audioRef.current) return;
    isPlaying ? audioRef.current.pause() : audioRef.current.play();
  };

  const jumpToTime = (time: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const handleSegmentClick = (segment: TranscriptSegmentModel) => {
    jumpToTime(segment.start_time);
    setActiveSegmentId(segment.id);
  };

  const startEditing = (segment: TranscriptSegmentModel) => {
    setEditingSegmentId(segment.id);
    setEditText(segment.text);
  };

  const saveEdit = () => {
    if (editingSegmentId !== null && onEdit) {
      onEdit(editingSegmentId, editText);
      setEditingSegmentId(null);
      setEditText('');
    }
  };

  const cancelEdit = () => {
    setEditingSegmentId(null);
    setEditText('');
  };

  const filteredSegments = transcript.segments.filter((segment) =>
    segment.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    segment.speaker?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    if (activeSegmentId && transcriptContainerRef.current) {
      const activeElement = document.getElementById(`segment-${activeSegmentId}`);
      if (activeElement) {
        activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [activeSegmentId]);

  return (
    <div className="space-y-6">
      {/* Audio Player */}
      {audioUrl && (
        <Card title="Audio Player">
          <div className="space-y-4">
            <audio ref={audioRef} src={audioUrl} preload="metadata" />
            <div className="flex items-center space-x-4">
              <Button
                variant="primary"
                size="sm"
                onClick={togglePlayback}
                className="flex items-center"
              >
                {isPlaying ? <PauseIcon className="h-5 w-5" /> : <PlayIcon className="h-5 w-5" />}
              </Button>

              <div className="flex-1">
                <div className="text-sm text-gray-600 mb-2">
                  {formatDuration(currentTime)} / {formatDuration(duration)}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-court-blue h-2 rounded-full transition-all duration-100"
                    style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <SpeakerWaveIcon className="h-5 w-5 text-gray-400" />
            </div>
          </div>
        </Card>
      )}

      {/* Transcript Header */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Court Transcript</h2>
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
              <span>Duration: {formatDuration(transcript.duration)}</span>
              <span>Language: {transcript.language}</span>
              <span>Confidence: {Math.round(transcript.confidence_score * 100)}%</span>
              {isVerified && (
                <div className="flex items-center text-green-600">
                  <CheckBadgeIcon className="h-4 w-4 mr-1" />
                  <span>Verified</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex space-x-3">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search transcript..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
              />
            </div>

            {onDownload && (
              <Button variant="secondary" onClick={onDownload}>
                <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                Download
              </Button>
            )}

            {canEdit && onVerify && !isVerified && (
              <Button variant="primary" onClick={onVerify}>
                <CheckBadgeIcon className="h-5 w-5 mr-2" />
                Verify Transcript
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Transcript Content */}
      <Card title="Transcript Content">
        <div ref={transcriptContainerRef} className="max-h-96 overflow-y-auto space-y-1">
          {filteredSegments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {searchQuery ? 'No matching segments found.' : 'No transcript segments available.'}
            </div>
          ) : (
            filteredSegments.map((segment) => (
              <TranscriptSegmentRow
                key={segment.id}
                segment={segment}
                isActive={activeSegmentId === segment.id}
                isEditing={editingSegmentId === segment.id}
                editText={editText}
                canEdit={canEdit}
                onSegmentClick={handleSegmentClick}
                onStartEdit={startEditing}
                onSaveEdit={saveEdit}
                onCancelEdit={cancelEdit}
                onTextChange={setEditText}
              />
            ))
          )}
        </div>
      </Card>

      {/* Transcript Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-court-blue">{transcript.segments.length}</div>
            <div className="text-sm text-gray-600">Total Segments</div>
          </div>
        </Card>

        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-court-blue">
              {new Set(transcript.segments.map((s) => s.speaker).filter(Boolean)).size}
            </div>
            <div className="text-sm text-gray-600">Speakers Identified</div>
          </div>
        </Card>

        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-court-blue">
              {Math.round(transcript.confidence_score * 100)}%
            </div>
            <div className="text-sm text-gray-600">Average Confidence</div>
          </div>
        </Card>

        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-court-blue">
              {transcript.segments.reduce((total, seg) => total + seg.text.split(' ').length, 0)}
            </div>
            <div className="text-sm text-gray-600">Total Words</div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// === Individual transcript segment component ===
interface TranscriptSegmentProps {
  segment: TranscriptSegmentModel;
  isActive: boolean;
  isEditing: boolean;
  editText: string;
  canEdit: boolean;
  onSegmentClick: (segment: TranscriptSegmentModel) => void;
  onStartEdit: (segment: TranscriptSegmentModel) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onTextChange: (text: string) => void;
}

const TranscriptSegmentRow: React.FC<TranscriptSegmentProps> = ({
  segment,
  isActive,
  isEditing,
  editText,
  canEdit,
  onSegmentClick,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onTextChange,
}) => {
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-600';
    if (confidence >= 0.7) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceIcon = (confidence: number) => {
    if (confidence < 0.7) {
      return <ExclamationTriangleIcon className="h-4 w-4 text-yellow-500" />;
    }
    return null;
  };

  return (
    <div
      id={`segment-${segment.id}`}
      className={clsx(
        'p-3 rounded-lg border transition-all duration-200 cursor-pointer',
        isActive ? 'bg-blue-50 border-court-blue shadow-md' : 'bg-white border-gray-200 hover:bg-gray-50'
      )}
      onClick={() => onSegmentClick(segment)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Timestamp and Speaker */}
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {formatDuration(segment.start_time)}
            </span>
            {segment.speaker && (
              <span className="text-xs font-medium text-court-blue bg-blue-100 px-2 py-1 rounded">
                {segment.speaker}
              </span>
            )}
            <div className="flex items-center space-x-1">
              <span className={clsx('text-xs font-medium', getConfidenceColor(segment.confidence))}>
                {Math.round(segment.confidence * 100)}%
              </span>
              {getConfidenceIcon(segment.confidence)}
            </div>
          </div>

          {/* Transcript Text */}
          {isEditing ? (
            <div className="space-y-3">
              <textarea
                value={editText}
                onChange={(e) => onTextChange(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md resize-none focus:ring-court-blue focus:border-court-blue"
                rows={3}
                autoFocus
              />
              <div className="flex space-x-2">
                <Button size="sm" onClick={onSaveEdit}>
                  Save
                </Button>
                <Button size="sm" variant="secondary" onClick={onCancelEdit}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p
              className={clsx(
                'text-sm leading-relaxed',
                isActive ? 'text-gray-900 font-medium' : 'text-gray-700'
              )}
            >
              {segment.text}
            </p>
          )}
        </div>

        {/* Edit Button */}
        {canEdit && !isEditing && (
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onStartEdit(segment);
            }}
            className="ml-3 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            Edit
          </Button>
        )}
      </div>
    </div>
  );
};
