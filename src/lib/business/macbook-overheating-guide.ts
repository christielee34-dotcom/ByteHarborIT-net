// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const macbookOverheatingGuideDraftId = 'byteharbor-macbook-overheating';

export const macbookOverheatingGuide: PublishedGuideInput = {
  slug: 'macbook-overheating',
  title: 'MacBook Running Hot? Safe Checks and When to Get Help',
  description:
    'Safe checks for a MacBook that seems unusually hot, with clear guidance on when to stop and get help.',
  audience: 'US individuals and small businesses whose MacBook seems unusually hot.',
  body: `## Stop first: when to get help

> Discontinue use and seek Apple or qualified service if your MacBook is too hot to hold comfortably, has a burnt or burning smell, shuts down unexpectedly, or its fan continues running persistently after the external checks below. Do not continue troubleshooting when one of these signs is present.

These are conservative ByteHarbor warning signs based on the supplied research, not Apple-published danger thresholds. Apple’s cited guidance does not set a numeric unsafe temperature, and this guide does not invent one.

## Safe external checks

1. Put the MacBook on a stable, hard, flat surface such as a desk or table. Keep its ventilation openings and keyboard unobstructed. Do not put anything into an opening.
2. Check the room temperature. Apple lists an ambient operating range of 50–95°F (10–35°C) for Mac laptops. Move the MacBook to a room within that range if needed.
3. Install available macOS software updates. Open Software Update in System Settings; earlier macOS versions may call it System Preferences.
4. If the MacBook is warm during ordinary use, open Activity Monitor from Applications > Utilities and choose the CPU tab. Look for an app or process using sustained CPU activity. Save your work before closing an app you recognize; do not force-quit a process just because it is unfamiliar.

## What fan noise can mean

Fans can become louder during demanding work such as video processing, graphics-heavy tasks, or file indexing. Apple describes this airflow noise as a normal part of cooling. Give a demanding task time to finish and keep the MacBook on an open, hard surface. Fan noise alone during heavy work does not show that a component has failed.

If there are no stop signs but the fan keeps running after you have checked the surface, airflow, room temperature, updates, and CPU activity, close and reopen the lid or restart the MacBook. Apple lists these as next steps when issues persist. If the heat or fan behavior continues, stop using the MacBook and contact Apple Support or a qualified service provider.

## Avoid internal or third-party diagnostics

Do not open or disassemble the MacBook, use compressed air, or install third-party apps to diagnose a hardware-temperature problem. Apple cautions against using third-party apps to diagnose possible hardware issues. The external checks here do not identify a failed component or replace service advice.

When you contact support, describe what the MacBook was doing, where it was used, whether the fan was running, and which external checks you completed. Do not keep using it if one of the stop signs above appears.
`,
  sources: [
    {
      label: 'Keep your Mac laptop within acceptable operating temperatures - Apple Support',
      url: 'https://support.apple.com/en-us/102336',
    },
    {
      label: 'About fans and fan noise in your Apple product - Apple Support',
      url: 'https://support.apple.com/en-us/101576',
    },
  ],
};
