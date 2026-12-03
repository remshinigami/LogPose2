'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Container, Card, CardContent, CardHeader } from '@/components/layout/Container';
import { useApp } from '@/app/providers';
import { getTranslation, Locale } from '@/lib/i18n';
import { canUploadToIndex, formatFileSize } from '@/lib/utils';

interface TorrentProgress {
  progress: number;
  status: 'idle' | 'hashing' | 'complete' | 'error';
  error?: string;
  magnetLink?: string;
  infoHash?: string;
  fileSize?: number;
}

export default function CreateIndexEntryPage() {
  const router = useRouter();
  const { locale, t, user } = useApp();

  if (!user || !canUploadToIndex(user.role)) {
    return (
      <Container size="md">
        <div className="py-12 text-center">
          <Card>
            <CardContent className="p-12">
              <svg className="w-16 h-16 mx-auto text-danger mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <h2 className="font-display font-bold text-2xl text-clay-dark mb-2">{t('index.permissionDenied')}</h2>
              <p className="text-clay-dark/70 mb-6">{t('index.uploadDesc')}</p>
              <Link href="/index" className="btn-primary">{t('nav.index')}</Link>
            </CardContent>
          </Card>
        </div>
      </Container>
    );
  }

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('general');
  const [tags, setTags] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [torrentProgress, setTorrentProgress] = useState<TorrentProgress>({ progress: 0, status: 'idle' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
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
        setError(t('index.uploadError') + ': ' + (error || 'Unknown error'));
      }
    };

    workerRef.current.onerror = (err) => {
      setError('Worker error: ' + err.message);
      setTorrentProgress(prev => ({ ...prev, status: 'error', error: err.message }));
    };

    // Warn before unload during hashing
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
      setTorrentProgress({ progress: 0, status: 'idle' });

      // Auto-fill title from filename
      if (!title) {
        const nameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, '');
        setTitle(nameWithoutExt);
      }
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
      setFile(droppedFile);
      setError('');
      setTorrentProgress({ progress: 0, status: 'idle' });
      if (!title) {
        const nameWithoutExt = droppedFile.name.replace(/\.[^/.]+$/, '');
        setTitle(nameWithoutExt);
      }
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
        pieceLength: 16 * 1024 * 1024, // 16MB pieces for large files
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

    if (!file) {
      setError('Please select a file');
      return;
    }

    if (torrentProgress.status !== 'complete' || !torrentProgress.magnetLink) {
      setError('Please wait for torrent generation to complete');
      return;
    }

    setSubmitting(true);

    try {
      const letter = title.trim().charAt(0).toUpperCase();
      if (!/^[A-Z]$/.test(letter)) {
        setError('Title must start with a letter A-Z');
        setSubmitting(false);
        return;
      }

      const res = await fetch('/api/index', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          letter,
          title: title.trim(),
          description: description.trim() || null,
          magnetLink: torrentProgress.magnetLink,
          fileName: file.name,
          fileSize: file.size,
          category,
          tags: tags.trim() || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t('index.uploadError'));
        setSubmitting(false);
        return;
      }

      router.push('/index');
      router.refresh();
    } catch {
      setError(t('index.uploadError'));
      setSubmitting(false);
    }
  };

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
          <Link href="/index" className="inline-flex items-center text-clay-dark/70 hover:text-ocean transition-colors mb-4">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {t('nav.index')}
          </Link>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-clay-dark">
            {t('index.uploadTitle')}
          </h1>
          <p className="text-clay-dark/70 mt-2">{t('index.uploadDesc')}</p>
        </div>

        <Card>
          <CardHeader>
            <h2 className="font-display font-semibold text-xl text-clay-dark">{t('index.uploadTitle')}</h2>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* File Drop Zone */}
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

                    {/* Torrent Generation Progress */}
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
                        Torrent generated successfully! Magnet link ready.
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <svg className="w-12 h-12 mx-auto text-clay-dark/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p className="text-clay-dark/70">Drag & drop a file here, or click to browse</p>
                    <p className="text-sm text-clay-dark/50">Supports files up to 300GB (streaming hash)</p>
                  </div>
                )}

                <label htmlFor="file-upload" className="absolute inset-0 cursor-pointer" />
              </div>

              {error && (
                <div className="p-4 rounded-clay-lg bg-danger/10 border border-danger/20 text-danger text-sm animate-slide-down">
                  {error}
                </div>
              )}

              {/* Title */}
              <div>
                <label htmlFor="title" className="label">{t('index.entryTitle')} *</label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input"
                  placeholder={t('index.entryTitle')}
                  required
                  maxLength={100}
                  disabled={submitting}
                />
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="label">{t('index.entryDescription')}</label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input min-h-[100px] resize-y"
                  placeholder={t('index.entryDescription')}
                  rows={3}
                  disabled={submitting}
                />
              </div>

              {/* Category & Tags */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="category" className="label">{t('index.category')}</label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="input"
                    disabled={submitting}
                  >
                    <option value="general">General</option>
                    <option value="anime">Anime</option>
                    <option value="manga">Manga</option>
                    <option value="games">Games</option>
                    <option value="software">Software</option>
                    <option value="movies">Movies</option>
                    <option value="music">Music</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="tags" className="label">{t('index.tags')}</label>
                  <input
                    id="tags"
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="input"
                    placeholder={t('index.tags')}
                    disabled={submitting}
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-clay-dark">
                <Link href="/index" className="btn-secondary flex-1">
                  {t('common.cancel')}
                </Link>
                <button
                  type="submit"
                  className="btn-primary flex-1"
                  disabled={submitting || torrentProgress.status !== 'complete' || !torrentProgress.magnetLink}
                >
                  {submitting ? t('common.loading') : t('index.upload')}
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}