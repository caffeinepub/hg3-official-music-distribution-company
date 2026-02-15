import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { ExternalBlob } from '../backend';
import { useState } from 'react';

export function useUploadArtwork(releaseId: string) {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const [uploadProgress, setUploadProgress] = useState(0);

  return useMutation({
    mutationFn: async (file: File) => {
      if (!actor) throw new Error('Actor not available');
      
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });
      
      await actor.addArtwork(releaseId, blob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['release', releaseId] });
      setUploadProgress(0);
    },
    onError: () => {
      setUploadProgress(0);
    },
  });
}

export function useUploadAudio(releaseId: string) {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const [uploadProgress, setUploadProgress] = useState(0);

  return useMutation({
    mutationFn: async (file: File) => {
      if (!actor) throw new Error('Actor not available');
      
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });
      
      await actor.addAudioFile(releaseId, blob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['release', releaseId] });
      setUploadProgress(0);
    },
    onError: () => {
      setUploadProgress(0);
    },
  });
}

export { useState as useUploadProgress };
