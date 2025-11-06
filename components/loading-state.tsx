import { Loader2 } from 'lucide-react';

export const DummyLoading = () => (
  <div className="flex h-60 items-center justify-center">
    <Loader2 className="mr-2 animate-spin" />
    <span>Loading...</span>
  </div>
);
