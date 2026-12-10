// @polsia:user-owned
import 'server-only';
import {
  routerFirmwareGuide,
  routerFirmwareGuideDraftId,
} from '@/lib/business/router-firmware-guide';
import { prisma } from '@/lib/db';

export async function seedRouterFirmwareGuideDraft(): Promise<void> {
  await prisma.guideDraft.upsert({
    where: { id: routerFirmwareGuideDraftId },
    create: {
      id: routerFirmwareGuideDraftId,
      title: routerFirmwareGuide.title,
      body: routerFirmwareGuide.body,
      status: 'draft',
    },
    update: {},
  });

  await prisma.publishedGuide.upsert({
    where: { slug: routerFirmwareGuide.slug },
    create: { ...routerFirmwareGuide, isPublished: false },
    update: { isPublished: false },
  });
}
