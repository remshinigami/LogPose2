// Torrent Generation Web Worker
// Uses @webtorrent/create-torrent for client-side torrent creation

let createTorrent: any = null;

// Load the create-torrent library
async function loadCreateTorrent() {
  if (createTorrent) return createTorrent;

  // Dynamic import for the browser
  const module = await import('https://cdn.jsdelivr.net/npm/@webtorrent/create-torrent@2.0.0/+esm');
  createTorrent = module.default || module;
  return createTorrent;
}

self.onmessage = async function(e) {
  const { file, options, action } = e.data;

  if (action === 'init') {
    try {
      await loadCreateTorrent();
      self.postMessage({ type: 'ready' });
    } catch (err) {
      self.postMessage({ type: 'error', error: err.message });
    }
    return;
  }

  if (action === 'create') {
    try {
      if (!createTorrent) {
        await loadCreateTorrent();
      }

      const fileData = file;
      const trackerUrls = options.trackers || [
        'wss://tracker.btorrent.xyz',
        'wss://tracker.openwebtorrent.com',
        'wss://tracker.fastcast.nz',
      ];

      const torrentOptions = {
        name: fileData.name,
        pieceLength: options.pieceLength || 1024 * 1024 * 16, // 16MB pieces for large files
        announceList: [trackerUrls],
        comment: 'Created by LogPose',
        createdBy: 'LogPose Index',
      };

      // Create a readable stream from the file for chunked processing
      const fileStream = fileData.stream();

      // Use createTorrent with progress callback
      const torrent = await createTorrent(fileStream, torrentOptions, (progress: number) => {
        self.postMessage({
          type: 'progress',
          progress: Math.round(progress * 100),
          status: 'hashing'
        });
      });

      // Generate magnet link
      const magnetURI = torrent.magnetURI;

      self.postMessage({
        type: 'complete',
        magnetLink: magnetURI,
        torrent: torrent.torrentFile,
        infoHash: torrent.infoHash,
        name: torrent.name,
        fileSize: fileData.size,
      });
    } catch (err) {
      self.postMessage({
        type: 'error',
        error: err.message,
        stack: err.stack
      });
    }
  }
};

// Handle cleanup
self.onerror = function(err) {
  self.postMessage({ type: 'error', error: err.message });
};