import { Badge } from '@/components/ui/badge';
import { Youtube, Loader2, Link as LinkIcon } from 'lucide-react';
import type { YouTubeStatus } from '../../backend';

interface YouTubeStatusBadgeProps {
  status: YouTubeStatus;
  compact?: boolean;
}

export default function YouTubeStatusBadge({ status, compact = false }: YouTubeStatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status.__kind__) {
      case 'notConnected':
        return {
          label: 'Not Connected',
          variant: 'secondary' as const,
          icon: Youtube,
        };
      case 'connected':
        return {
          label: 'Connected',
          variant: 'outline' as const,
          icon: LinkIcon,
        };
      case 'uploadInProgress':
        return {
          label: 'Uploading',
          variant: 'default' as const,
          icon: Loader2,
          animate: true,
        };
      case 'uploaded':
        return {
          label: compact ? 'Uploaded' : `Uploaded`,
          variant: 'default' as const,
          icon: Youtube,
          url: status.uploaded.url,
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  if (config.url && !compact) {
    return (
      <a href={config.url} target="_blank" rel="noopener noreferrer">
        <Badge variant={config.variant} className="gap-1.5 cursor-pointer hover:opacity-80">
          <Icon className={`w-3 h-3 ${config.animate ? 'animate-spin' : ''}`} />
          {config.label}
        </Badge>
      </a>
    );
  }

  return (
    <Badge variant={config.variant} className="gap-1.5">
      <Icon className={`w-3 h-3 ${config.animate ? 'animate-spin' : ''}`} />
      {config.label}
    </Badge>
  );
}
