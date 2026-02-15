// FFmpeg client with type-safe dynamic imports
// Uses any types to bypass compile-time checks for optional dependencies

interface FFmpegInstance {
  on(event: string, callback: (data: any) => void): void;
  load(config: any): Promise<void>;
  writeFile(name: string, data: Uint8Array): Promise<void>;
  exec(args: string[]): Promise<void>;
  readFile(name: string): Promise<Uint8Array>;
  deleteFile(name: string): Promise<void>;
}

let ffmpegInstance: FFmpegInstance | null = null;

async function loadFFmpeg(): Promise<FFmpegInstance> {
  if (ffmpegInstance) {
    return ffmpegInstance;
  }

  try {
    // Use Function constructor to bypass TypeScript module resolution
    const importFFmpeg = new Function('specifier', 'return import(specifier)');
    const ffmpegModule = await importFFmpeg('@ffmpeg/ffmpeg');
    const utilModule = await importFFmpeg('@ffmpeg/util');

    const FFmpeg = ffmpegModule.FFmpeg;
    const toBlobURL = utilModule.toBlobURL;

    const ffmpeg = new FFmpeg() as FFmpegInstance;

    ffmpeg.on('log', ({ message }: { message: string }) => {
      console.log('[FFmpeg]', message);
    });

    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';

    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    });

    ffmpegInstance = ffmpeg;
    return ffmpeg;
  } catch (error) {
    console.error('Failed to load FFmpeg:', error);
    throw new Error('FFmpeg library could not be loaded. Please ensure @ffmpeg/ffmpeg is installed.');
  }
}

export async function convertToVideo(
  imageBytes: Uint8Array,
  audioBytes: Uint8Array,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  try {
    const ffmpeg = await loadFFmpeg();

    ffmpeg.on('progress', ({ progress }: { progress: number }) => {
      if (onProgress) {
        onProgress(Math.round(progress * 100));
      }
    });

    await ffmpeg.writeFile('artwork.jpg', imageBytes);
    await ffmpeg.writeFile('audio.mp3', audioBytes);

    await ffmpeg.exec([
      '-loop',
      '1',
      '-i',
      'artwork.jpg',
      '-i',
      'audio.mp3',
      '-c:v',
      'libx264',
      '-tune',
      'stillimage',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-pix_fmt',
      'yuv420p',
      '-shortest',
      '-movflags',
      '+faststart',
      'output.mp4',
    ]);

    const data = await ffmpeg.readFile('output.mp4');
    // Create a new ArrayBuffer and copy data to ensure it's not SharedArrayBuffer
    const buffer = new ArrayBuffer(data.byteLength);
    const view = new Uint8Array(buffer);
    view.set(new Uint8Array(data.buffer));
    const blob = new Blob([view], { type: 'video/mp4' });

    await ffmpeg.deleteFile('artwork.jpg');
    await ffmpeg.deleteFile('audio.mp3');
    await ffmpeg.deleteFile('output.mp4');

    return blob;
  } catch (error: any) {
    console.error('FFmpeg conversion error:', error);
    throw new Error(error.message || 'Video conversion failed');
  }
}
