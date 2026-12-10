// @polsia:user-owned — deploy-time database seed. You OWN this file.
//
// seed() runs once when the server boots (via the framework-owned
// src/instrumentation.ts), on the Node server, AFTER the schema is applied. Use it
// for reference/lookup data your app needs to exist BEFORE the first request:
// plans, categories, feature defaults, a first admin row, etc. Read/write the DB
// through the Prisma singleton in @/lib/db (server startup — there is no request,
// so this does NOT go through /api).
//
// RULES — this runs on EVERY deploy/boot, possibly more than once, possibly on more
// than one instance at the same time:
//   1. Make every write IDEMPOTENT — upsert (`where` + `create` + `update`) or
//      `createMany({ ..., skipDuplicates: true })`, NEVER a bare `create`/`insert`.
//   2. Keep it fast and small — it runs before the server serves traffic.
//   3. NOT for recurring work (that's polsia.toml `[[crons]]`) or per-user/
//      request-time logic (that's an /api route handler). There is no request here.
//
// The template ships an empty seed (a no-op). Fill in the body when your app needs
// it; leave it empty to keep seeding off. Don't delete the file — instrumentation.ts
// imports it.
export async function seed(): Promise<void> {
  const [
    { prisma },
    { browserPopUpsGuide },
    { samsungGalaxyAppsGuide, samsungGalaxyAppsGuideDraftId },
    { videoCallAudioGuide, videoCallAudioGuideDraftId },
    { externalMonitorGuide, externalMonitorGuideDraftId },
    { seedRouterFirmwareGuideDraft },
    { computerPowerStartupGuide, computerPowerStartupGuideDraftId },
    { printerPaperJamGuide, printerPaperJamGuideDraftId },
    { laptopChargingGuide, laptopChargingGuideDraftId },
    { macbookOverheatingGuide, macbookOverheatingGuideDraftId },
    { publishMacbookCameraGuideSeed },
    { publishMacbookKeyboardTrackpadGuideSeed },
    { publishMacbookStartupWifiGuideSeed },
    { publishBluetoothGuideSeed },
    { publishIphoneStartupConnectivityGuideSeed },
    { publishIpadStartupConnectivityGuideSeed },
    { iphoneChargingGuide, iphoneChargingGuideDraftId },
  ] = await Promise.all([
    import('@/lib/db'),
    import('@/lib/business/browser-pop-ups-guide'),
    import('@/lib/business/samsung-galaxy-apps-guide'),
    import('@/lib/business/video-call-audio-guide'),
    import('@/lib/business/external-monitor-guide'),
    import('@/lib/business/seed-router-firmware-guide'),
    import('@/lib/business/computer-power-startup-guide'),
    import('@/lib/business/printer-paper-jam-guide'),
    import('@/lib/business/laptop-charging-guide'),
    import('@/lib/business/macbook-overheating-guide'),
    import('@/lib/business/publish-macbook-camera-guide-seed'),
    import('@/lib/business/publish-macbook-keyboard-trackpad-guide-seed'),
    import('@/lib/business/publish-macbook-startup-wifi-guide-seed'),
    import('@/lib/business/publish-bluetooth-guide-seed'),
    import('@/lib/business/publish-iphone-startup-connectivity-guide-seed'),
    import('@/lib/business/publish-ipad-startup-connectivity-guide-seed'),
    import('@/lib/business/iphone-charging-guide'),
  ]);

  await prisma.publishedGuide.upsert({
    where: { slug: browserPopUpsGuide.slug },
    create: browserPopUpsGuide,
    update: {},
  });

  await prisma.guideDraft.upsert({
    where: { id: samsungGalaxyAppsGuideDraftId },
    create: {
      id: samsungGalaxyAppsGuideDraftId,
      title: samsungGalaxyAppsGuide.title,
      body: samsungGalaxyAppsGuide.body,
      status: 'draft',
    },
    update: {},
  });

  await prisma.publishedGuide.upsert({
    where: { slug: samsungGalaxyAppsGuide.slug },
    create: { ...samsungGalaxyAppsGuide, isPublished: true },
    update: {},
  });

  await prisma.guideDraft.upsert({
    where: { id: videoCallAudioGuideDraftId },
    create: {
      id: videoCallAudioGuideDraftId,
      title: videoCallAudioGuide.title,
      body: videoCallAudioGuide.body,
      status: 'draft',
    },
    update: {},
  });

  await prisma.publishedGuide.upsert({
    where: { slug: videoCallAudioGuide.slug },
    create: { ...videoCallAudioGuide, isPublished: true },
    update: {},
  });

  await prisma.guideDraft.upsert({
    where: { id: externalMonitorGuideDraftId },
    create: {
      id: externalMonitorGuideDraftId,
      title: externalMonitorGuide.title,
      body: externalMonitorGuide.body,
      status: 'draft',
    },
    update: {},
  });

  await prisma.publishedGuide.upsert({
    where: { slug: externalMonitorGuide.slug },
    create: { ...externalMonitorGuide, isPublished: true },
    update: {},
  });

  await seedRouterFirmwareGuideDraft();

  await prisma.guideDraft.upsert({
    where: { id: computerPowerStartupGuideDraftId },
    create: {
      id: computerPowerStartupGuideDraftId,
      title: computerPowerStartupGuide.title,
      body: computerPowerStartupGuide.body,
      status: 'draft',
    },
    update: {},
  });

  await prisma.publishedGuide.upsert({
    where: { slug: computerPowerStartupGuide.slug },
    create: { ...computerPowerStartupGuide, isPublished: true },
    update: {},
  });

  await prisma.guideDraft.upsert({
    where: { id: printerPaperJamGuideDraftId },
    create: {
      id: printerPaperJamGuideDraftId,
      title: printerPaperJamGuide.title,
      body: printerPaperJamGuide.body,
      status: 'draft',
    },
    update: {},
  });

  await prisma.publishedGuide.upsert({
    where: { slug: printerPaperJamGuide.slug },
    create: { ...printerPaperJamGuide, isPublished: true },
    update: {},
  });

  await prisma.guideDraft.upsert({
    where: { id: laptopChargingGuideDraftId },
    create: {
      id: laptopChargingGuideDraftId,
      title: laptopChargingGuide.title,
      body: laptopChargingGuide.body,
      status: 'draft',
    },
    update: {},
  });

  await prisma.publishedGuide.upsert({
    where: { slug: laptopChargingGuide.slug },
    create: { ...laptopChargingGuide, isPublished: true },
    update: {},
  });

  await publishBluetoothGuideSeed();

  await prisma.guideDraft.upsert({
    where: { id: macbookOverheatingGuideDraftId },
    create: {
      id: macbookOverheatingGuideDraftId,
      title: macbookOverheatingGuide.title,
      body: macbookOverheatingGuide.body,
      status: 'draft',
    },
    update: {},
  });

  await prisma.publishedGuide.upsert({
    where: { slug: macbookOverheatingGuide.slug },
    create: { ...macbookOverheatingGuide, isPublished: true },
    update: {},
  });

  await publishMacbookCameraGuideSeed();
  await publishMacbookKeyboardTrackpadGuideSeed();
  await publishMacbookStartupWifiGuideSeed();

  await prisma.guideDraft.upsert({
    where: { id: iphoneChargingGuideDraftId },
    create: {
      id: iphoneChargingGuideDraftId,
      title: iphoneChargingGuide.title,
      body: iphoneChargingGuide.body,
      status: 'draft',
    },
    update: {},
  });

  await prisma.publishedGuide.upsert({
    where: { slug: iphoneChargingGuide.slug },
    create: { ...iphoneChargingGuide, isPublished: true },
    update: {},
  });

  await publishIphoneStartupConnectivityGuideSeed();
  await publishIpadStartupConnectivityGuideSeed();
}
