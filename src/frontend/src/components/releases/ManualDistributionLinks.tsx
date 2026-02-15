import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import { SiAudiomack, SiSoundcloud, SiBandcamp } from 'react-icons/si';

export default function ManualDistributionLinks() {
  const platforms = [
    {
      name: 'Audiomack',
      icon: SiAudiomack,
      url: 'https://audiomack.com/upload',
      description: 'Upload your music to Audiomack',
    },
    {
      name: 'SoundCloud',
      icon: SiSoundcloud,
      url: 'https://soundcloud.com/upload',
      description: 'Upload your tracks to SoundCloud',
    },
    {
      name: 'Bandcamp',
      icon: SiBandcamp,
      url: 'https://bandcamp.com/artists',
      description: 'Distribute on Bandcamp',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manual Distribution</CardTitle>
        <CardDescription>
          Upload your music manually to these platforms
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {platforms.map((platform) => {
          const Icon = platform.icon;
          return (
            <div
              key={platform.name}
              className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold">{platform.name}</h4>
                  <p className="text-sm text-muted-foreground">{platform.description}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" asChild>
                <a href={platform.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Upload
                </a>
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
