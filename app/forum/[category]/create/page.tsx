'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Container, Card, CardContent, CardHeader } from '@/components/layout/Container';
import { useApp } from '@/app/providers';
import { getTranslation, Locale } from '@/lib/i18n';
import { formatFileSize } from '@/lib/utils';

interface TorrentProgress {
  progress: number;
  status: 'idle' | 'hashing' | 'complete' | 'error';
  error?: string;
  magnetLink?: string;
  infoHash?: string;
  fileSize?: number;
}

export default function CreateThreadPage({ params }: { params: Promise<{ category: string }> }) {
  const router = useRouter();
  const { locale, t, user } = useApp();
  const [category, setCategory] = useState<{ slug: string; name: string } | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [torrentProgress, setTorrentProgress] = useState<TorrentProgress>({ progress: 0, status: 'idle' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadCategory();

    // Initialize Web Worker
    workerRef.current = new Worker('/torrent-worker.js');

    workerRef.current.onmessage = (e) => {
      const { type, progress, status, error, magnetLink, infoHash, fileSize } = e.data;

      if (type === 'ready') {
        console.log('Torrent worker ready');
      } else if (type === 'progress') {
        setTorrentProgress(prev => ({ ...prev, progress, status: status as any }));
      } else if (type === 'complete') {
        setTorrentProgress(prev => ({
          ...prev,
          progress: 100,
          status: 'complete',
          magnetLink,
          infoHash,
          fileSize,
        }));
      } else if (type === 'error') {
        setTorrentProgress(prev => ({ ...prev, status: 'error', error: error || 'Unknown error' }));
        setError(t('forum.uploadError') + ': ' + (error || 'Unknown error'));
      }
    };

    workerRef.current.onerror = (err) => {
      setError('Worker error: ' + err.message);
      setTorrentProgress(prev => ({ ...prev, status: 'error', error: err.message }));
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (torrentProgress.status === 'hashing') {
        e.preventDefault();
        e.returnValue = t('index.hashing');
        return t('index.hashing');
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      workerRef.current?.terminate();
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [torrentProgress.status, locale, t]);

  const loadCategory = async () => {
    const resolvedParams = await params;
    try {
      const res = await fetch('/api/forum/categories');
      const data = await res.json();
      if (data.categories) {
        const cat = data.categories.find((c: any) => c.slug === resolvedParams.category);
        if (cat) setCategory(cat);
      }
    } catch (error) {
      console.error('Failed to load category:', error);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const maxSize = user ? getMaxFileSize(user.role) : 0;
      if (maxSize > 0 && selectedFile.size > maxSize) {
        setError(`File too large. Max size: ${formatFileSize(maxSize)}`);
        return;
      }
      setFile(selectedFile);
      setError('');
      setTorrentProgress({ progress: 0, status: 'idle' });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      const maxSize = user ? getMaxFileSize(user.role) : 0;
      if (maxSize > 0 && droppedFile.size > maxSize) {
        setError(`File too large. Max size: ${formatFileSize(maxSize)}`);
        return;
      }
      setFile(droppedFile);
      setError('');
      setTorrentProgress({ progress: 0, status: 'idle' });
    }
  };

  const generateTorrent = async () => {
    if (!file || !workerRef.current) return;

    setTorrentProgress({ progress: 0, status: 'hashing' });
    setError('');

    workerRef.current.postMessage({
      action: 'create',
      file: {
        name: file.name,
        size: file.size,
        stream: () => file.stream(),
      },
      options: {
        trackers: [
          'wss://tracker.btorrent.xyz',
          'wss://tracker.openwebtorrent.com',
          'wss://tracker.fastcast.nz',
        ],
        pieceLength: 16 * 1024 * 1024,
      },
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    if (!content.trim()) {
      setError('Content is required');
      return;
    }

    if (file && torrentProgress.status !== 'complete') {
      setError('Please wait for torrent generation to complete');
      return;
    }

    setSubmitting(true);

    try {
      const resolvedParams = await params;
      const res = await fetch('/api/forum/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: resolvedParams.category,
          title: title.trim(),
          content: content.trim(),
          magnetLink: torrentProgress.magnetLink || null,
          fileName: file?.name || null,
          fileSize: file?.size || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to create thread');
        setSubmitting(false);
        return;
      }

      router.push(`/forum/${resolvedParams.category}/${data.id}`);
      router.refresh();
    } catch {
      setError('Failed to create thread');
      setSubmitting(false);
    }
  };

  if (!category) {
    return (
      <Container size="md">
        <div className="py-12 text-center animate-pulse">
          <div className="h-8 bg-clay-dark/50 rounded-clay-sm w-1/4 mx-auto" />
        </div>
      </Container>
    );
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Container size="md">
      <div className="py-8 sm:py-12">
        <div className="mb-8">
          <Link href={`/forum/${category.slug}`} className="inline-flex items-center text-clay-dark/70 hover:text-ocean transition-colors mb-4">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {category.name}
          </Link>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-clay-dark">
            {t('forum.newThread')}
          </h1>
        </div>

        <Card>
          <CardHeader>
            <h2 className="font-display font-semibold text-xl text-clay-dark">{t('forum.newThread')}</h2>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div>
                <label htmlFor="title" className="label">{t('forum.threadTitle')} *</label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input"
                  placeholder={t('forum.threadTitle')}
                  required
                  maxLength={200}
                  disabled={submitting}
                />
              </div>

              {/* Content */}
              <div>
                <label htmlFor="content" className="label">{t('forum.threadContent')} *</label>
                <textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="input min-h-[200px] resize-y font-sans"
                  placeholder={t('forum.threadContent')}
                  rows={10}
                  required
                  disabled={submitting}
                />
              </div>

              {/* File Attachment */}
              <div>
                <label className="label">{t('forum.attachFile')}</label>
                <div
                  className={`relative border-2 border-dashed rounded-clay-xl p-8 text-center transition-all duration-200 ${
                    file ? 'border-tangerine bg-tangerine/5' : 'border-clay-dark/50 hover:border-ocean hover:bg-ocean/5'
                  }`}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="file-upload"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleFileSelect}
                    accept="*"
                    disabled={torrentProgress.status === 'hashing' || submitting}
                  />

                  {file ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-center space-x-4 p-4 bg-clay rounded-clay-lg border border-clay-dark">
                        <svg className="w-10 h-10 text-tangerine" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <div className="text-left">
                          <p className="font-medium text-clay-dark">{file.name}</p>
                          <p className="text-sm text-clay-dark/60">{formatBytes(file.size)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setFile(null); setTorrentProgress({ progress: 0, status: 'idle' }); }}
                          className="text-danger hover:underline"
                        >
                          Remove
                        </button>
                      </div>

                      {torrentProgress.status !== 'idle' && (
                        <div className="space-y-3">
                          <div className="progress-bar">
                            <div
                              className="progress-bar-fill"
                              style={{ width: `${torrentProgress.progress}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-sm text-clay-dark/70">
                            <span>
                              {torrentProgress.status === 'hashing' ? t('index.hashing') :
                               torrentProgress.status === 'complete' ? 'Complete!' :
                               torrentProgress.status === 'error' ? 'Error' : 'Processing...'}
                            </span>
                            <span>{torrentProgress.progress}%</span>
                          </div>
                          {torrentProgress.status === 'error' && torrentProgress.error && (
                            <p className="text-danger text-sm">{torrentProgress.error}</p>
                          )}
                        </div>
                      )}

                      {!torrentProgress.magnetLink && file && torrentProgress.status !== 'hashing' && (
                        <button
                          type="button"
                          onClick={generateTorrent}
                          className="btn-accent mt-4"
                          disabled={torrentProgress.status === 'hashing'}
                        >
                          {t('index.generatingTorrent')}
                        </button>
                      )}

                      {torrentProgress.status === 'complete' && torrentProgress.magnetLink && (
                        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-clay-lg text-green-500 text-sm">
                          Torrent generated successfully!
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <svg className="w-12 h-12 mx-auto text-clay-dark/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p className="text-clay-dark/70">Drag & drop a file here, or click to browse (optional)</p>
                      <p className="text-sm text-clay-dark/50">Max size: {user ? formatFileSize(getMaxFileSize(user.role)) : 'N/A'}</p>
                    </div>
                  )}

                  <label htmlFor="file-upload" className="absolute inset-0 cursor-pointer" />
                </div>
              </div>

              {error && (
                <div className="p-4 rounded-clay-lg bg-danger/10 border border-danger/20 text-danger text-sm animate-slide-down">
                  {error}
                </div>
              )}

              {/* Submit */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-clay-dark">
                <Link href={`/forum/${category.slug}`} className="btn-secondary flex-1">
                  {t('common.cancel')}
                </Link>
                <button
                  type="submit"
                  className="btn-primary flex-1"
                  disabled={submitting}
                >
                  {submitting ? t('common.loading') : t('forum.postReply')}
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}

function getMaxFileSize(role: string): number {
  switch (role) {
    case 'marine': return 15 * 1024 * 1024;
    case 'pirate': return 5 * 1024 * 1024;
    case 'dasher':
    case 'admin': return 300 * 1024 * 1024 * 1024;
    default: return 0;
  }
}