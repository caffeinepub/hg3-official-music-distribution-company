import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Release, YouTubeStatus } from '../backend';

export function useGetAllReleases() {
  const { actor, isFetching } = useActor();

  return useQuery<Release[]>({
    queryKey: ['releases'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllReleases();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetRelease(releaseId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Release>({
    queryKey: ['release', releaseId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getRelease(releaseId);
    },
    enabled: !!actor && !isFetching && !!releaseId,
  });
}

export function useCreateRelease() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: string; title: string; description: string; artist: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.createRelease(data.id, data.title, data.description, data.artist);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releases'] });
    },
  });
}

export function useDeleteRelease() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (releaseId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteRelease(releaseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['releases'] });
    },
  });
}

export function useUpdateYouTubeStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { releaseId: string; status: YouTubeStatus }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateYouTubeStatus(data.releaseId, data.status);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['release', variables.releaseId] });
      queryClient.invalidateQueries({ queryKey: ['releases'] });
    },
  });
}
