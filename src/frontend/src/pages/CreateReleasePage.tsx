import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCreateRelease } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function CreateReleasePage() {
  const navigate = useNavigate();
  const createRelease = useCreateRelease();
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.artist.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const releaseId = `release_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await createRelease.mutateAsync({
        id: releaseId,
        title: formData.title.trim(),
        artist: formData.artist.trim(),
        description: formData.description.trim(),
      });
      toast.success('Release created successfully');
      navigate({ to: '/releases/$releaseId', params: { releaseId } });
    } catch (error) {
      toast.error('Failed to create release');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: '/dashboard' })}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create New Release</h1>
          <p className="text-muted-foreground mt-1">Add your music release details</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Release Information</CardTitle>
          <CardDescription>Enter the basic details for your music release</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                placeholder="Enter release title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                disabled={createRelease.isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="artist">
                Artist <span className="text-destructive">*</span>
              </Label>
              <Input
                id="artist"
                placeholder="Enter artist name"
                value={formData.artist}
                onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
                disabled={createRelease.isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter release description (optional)"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                disabled={createRelease.isPending}
                rows={4}
              />
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate({ to: '/dashboard' })}
                disabled={createRelease.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createRelease.isPending} className="flex-1">
                {createRelease.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Create Release
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
