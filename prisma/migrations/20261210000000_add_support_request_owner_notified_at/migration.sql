-- Forward-only. Records when the owner notification email for a support request was sent.

-- AlterTable
ALTER TABLE "SupportRequest" ADD COLUMN "ownerNotifiedAt" TIMESTAMP(3);
