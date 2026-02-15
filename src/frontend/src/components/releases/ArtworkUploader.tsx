import { useRef, useState } from 'react';
import { useUploadArtwork } from '../../hooks/useReleaseMedia';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface ArtworkUploaderProps {
  releaseId: string;
}

export default function ArtworkUploader({ releaseId }: ArtworkUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadArtwork = useUploadArtwork(releaseId);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please select a valid image file (JPEG, PNG, or WebP)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image file must be less than 10MB');
      return;
    }

    try {
      await uploadArtwork.mutateAsync(file);
      toast.success('Artwork uploaded successfully');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      toast.error('Failed to upload artwork');
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />
      <Button
        variant="outline"
        className="w-full"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploadArtwork.isPending}
      >
        {uploadArtwork.isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Uploading...
          </>
        ) : (
          <>
            <Upload className="w-4 h-4 mr-2" />
            Upload Artwork
          </>
        )}
      </Button>
      {uploadArtwork.isPending && uploadProgress > 0 && (
        <Progress value={uploadProgress} className="h-2" />
      )}
    </div>
  );
}
