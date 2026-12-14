import type { Metadata } from 'next';
import ErrorScreen from '@/components/ErrorScreen';

export const metadata: Metadata = {
  title: 'Page not found — FormFit',
  description: 'The page you are looking for is not available.',
};

export default function NotFound() {
  return (
    <ErrorScreen
      code="404"
      title="Looks like you're lost"
      description="The page you are looking for is not available. It may have moved, or the link may have a typo."
    />
  );
}
