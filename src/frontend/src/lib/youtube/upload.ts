import { getStoredTokens } from './oauth';

export interface UploadMetadata {
  title: string;
  description: string;
  tags?: string[];
  categoryId?: string;
  privacyStatus?: 'public' | 'private' | 'unlisted';
}

export interface UploadResult {
  videoId: string;
  url: string;
}

export async function uploadToYouTube(
  videoBlob: Blob,
  metadata: UploadMetadata,
  onProgress?: (progress: number) => void
): Promise<UploadResult> {
  const tokens = getStoredTokens();
  if (!tokens) {
    throw new Error('Not authenticated with YouTube');
  }

  const videoMetadata = {
    snippet: {
      title: metadata.title,
      description: metadata.description,
      tags: metadata.tags || [],
      categoryId: metadata.categoryId || '10',
    },
    status: {
      privacyStatus: metadata.privacyStatus || 'public',
    },
  };

  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metadataPart = delimiter + 'Content-Type: application/json\r\n\r\n' + JSON.stringify(videoMetadata);

  const videoPart = delimiter + 'Content-Type: video/mp4\r\n\r\n';

  const videoBytes = await videoBlob.arrayBuffer();

  const body = new Uint8Array(
    metadataPart.length + videoPart.length + videoBytes.byteLength + closeDelimiter.length
  );

  let offset = 0;
  const encoder = new TextEncoder();

  body.set(encoder.encode(metadataPart), offset);
  offset += metadataPart.length;

  body.set(encoder.encode(videoPart), offset);
  offset += videoPart.length;

  body.set(new Uint8Array(videoBytes), offset);
  offset += videoBytes.byteLength;

  body.set(encoder.encode(closeDelimiter), offset);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        const progress = (e.loaded / e.total) * 100;
        onProgress(progress);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText);
          const videoId = response.id;
          resolve({
            videoId,
            url: `https://www.youtube.com/watch?v=${videoId}`,
          });
        } catch (error) {
          reject(new Error('Failed to parse upload response'));
        }
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Network error during upload'));
    });

    xhr.addEventListener('abort', () => {
      reject(new Error('Upload aborted'));
    });

    xhr.open('POST', 'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=multipart&part=snippet,status');
    xhr.setRequestHeader('Authorization', `Bearer ${tokens.accessToken}`);
    xhr.setRequestHeader('Content-Type', `multipart/related; boundary=${boundary}`);

    xhr.send(body);
  });
}
