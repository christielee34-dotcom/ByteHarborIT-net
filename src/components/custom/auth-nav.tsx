// @polsia:user-owned — seeded by polsia/modules/better-auth; restyle freely.
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { signOut, useSession } from '@/lib/auth-client';
import { hasVerifiedAdminAccess } from '@/lib/business/admin-access';

export function AuthNav({
  stacked = false,
  compact = false,
}: {
  stacked?: boolean;
  compact?: boolean;
}) {
  const { data: session, isPending } = useSession();
  const classes = stacked ? 'flex flex-col items-stretch gap-2' : 'flex items-center gap-2';
  const buttonClasses = stacked ? 'w-full justify-start' : undefined;

  // Render nothing until the session resolves — avoids a Sign-in→Profile flash.
  if (isPending) return null;

  if (!session?.user) {
    return (
      <nav aria-label="Account access" className={classes}>
        <Button
          asChild
          variant="ghost"
          size={compact && !stacked ? 'sm' : 'default'}
          className={buttonClasses}
        >
          <Link href="/login">Sign in</Link>
        </Button>
        {!compact ? (
          <Button asChild size={stacked ? 'default' : 'sm'} className={buttonClasses}>
            <Link href="/signup">Create account</Link>
          </Button>
        ) : null}
      </nav>
    );
  }

  const isAdmin = hasVerifiedAdminAccess(session.user);

  return (
    <nav aria-label="Account" className={classes}>
      <Button asChild variant="ghost" size={stacked ? 'default' : 'sm'} className={buttonClasses}>
        <Link href={isAdmin ? '/admin' : '/dashboard'}>
          {isAdmin ? 'Request queue' : 'Dashboard'}
        </Link>
      </Button>
      {!isAdmin ? (
        <Button asChild variant="ghost" size={stacked ? 'default' : 'sm'} className={buttonClasses}>
          <Link href="/profile">Profile</Link>
        </Button>
      ) : null}
      <Button
        type="button"
        variant="secondary"
        size={stacked ? 'default' : 'sm'}
        className={buttonClasses}
        onClick={async () => {
          await signOut();
          window.location.assign('/');
        }}
      >
        Sign out
      </Button>
    </nav>
  );
}
