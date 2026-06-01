import type { Metadata } from 'next';
import AuthForm from '@/data/components/auth/AuthForm';

export const metadata: Metadata = {
  title: 'Sign In — Be In The Know Just Ask JO',
};

interface AuthPageProps {
  searchParams: { mode?: string };
}

export default function AuthPage({ searchParams }: AuthPageProps) {
  const mode = searchParams.mode === 'register' ? 'register' : 'login';

  return (
    <div
      style={{
        minHeight:      '100vh',
        background:     'linear-gradient(135deg, var(--color-navy-900) 0%, var(--color-teal-800) 100%)',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        padding:        '24px 16px',
      }}
    >
      <AuthForm initialMode={mode} />
    </div>
  );
}
