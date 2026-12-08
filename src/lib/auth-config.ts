// @polsia:user-owned — configure better-auth here (spread into betterAuth() by @/lib/auth).
// Add emailAndPassword options, plugins, session, socialProviders, databaseHooks, etc.
// Framework owns db/secret/baseURL/admin(), verified-owner bootstrap, and disables
// session cookie caching so verification/role changes appear on the next session read.
// Verification delivery through the email module and sendOnSignUp are provided
// by auth.ts. Override emailVerification here only for intentional customization.
// The supplied profile and admin screens expose a resend button. Email/password
// owners receive admin access only after following their verification link.
// A verified social-provider email can also bootstrap the owner.
//
// Welcome email / signup side-effect (runs alongside the owner-admin grant — install `email`):
//   import { sendEmail } from '@/lib/email/send';
//   databaseHooks: { user: { create: { after: async (user) => {
//     await sendEmail({ to: user.email, subject: 'Welcome', html: '<p>Welcome!</p>' }).catch(() => {});
//   } } } },
// Add a plugin: `plugins: [organization()]` (admin() is added for you).
//
// Per-user fields (a `username`, profile, prefs): don't add a column to `User` (auth.prisma
// is locked) or use `user.additionalFields` (needs that locked column). Make a user-owned
// `prisma/schema/profile.prisma` (model UserProfile { userId String @unique /* fields */ },
// scalar userId) and create the row at signup:
//   import { prisma } from '@/lib/db';
//   databaseHooks: { user: { create: { after: async (user) => {
//     await prisma.userProfile.create({ data: { userId: user.id } }).catch(() => {});
//   } } } },

import type { BetterAuthOptions } from 'better-auth';
import { prisma } from '@/lib/db';
import { env } from '@/lib/env';

const configuredOwnerEmail = env.POLSIA_OWNER_EMAIL?.trim().toLowerCase();

export const authConfig: BetterAuthOptions = {
  emailAndPassword: {
    enabled: true,
  },
  databaseHooks: {
    user: {
      update: {
        after: async (user) => {
          if (!configuredOwnerEmail) return;
          if (user.emailVerified && user.email.toLowerCase() === configuredOwnerEmail) return;

          // The module promotes the configured owner after verification. Revoke
          // stale admin roles if that identity changes or loses verification.
          await prisma.user.updateMany({
            where: { id: user.id },
            data: { role: 'user' },
          });
        },
      },
    },
  },
};
