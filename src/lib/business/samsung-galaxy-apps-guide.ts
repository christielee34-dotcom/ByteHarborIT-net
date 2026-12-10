// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const samsungGalaxyAppsGuideDraftId =
  'byteharbor-samsung-galaxy-apps-freeze-or-close-unexpectedly';

export const samsungGalaxyAppsGuide: PublishedGuideInput = {
  slug: 'samsung-galaxy-apps-freeze-or-close-unexpectedly',
  title: 'Samsung Galaxy Apps That Freeze or Close Unexpectedly',
  description:
    'Work through five low-risk checks when an app freezes, crashes, or closes on a Samsung Galaxy phone or tablet, then know when to contact the app developer or Samsung.',
  audience:
    'Samsung Galaxy phone and tablet users across the U.S., including individuals and small businesses.',
  body: `## Start with the affected app

Try these checks one at a time. After each one, reopen the app and see whether it works before continuing. Menu names and locations vary by Galaxy model and software version.

1. Close and reopen the app. Open Recent apps, dismiss the affected app, and launch it again. If it still will not respond, open Settings → Apps → the affected app → Force stop, then open the app again. Settings labels can vary. [Google Play Help explains force stopping an app](https://support.google.com/googleplay/answer/2668665).
2. Restart the Galaxy device. Open the Quick panel, tap the Power icon, then tap Restart. Let the phone or tablet start fully before trying the app again. [Samsung's app troubleshooting steps](https://www.samsung.com/us/support/troubleshoot/TSG10000736/) include restarting the device.
3. Update the affected app. Check for its update in Galaxy Store or Google Play, depending on where you installed it. Install the update offered by the store, then reopen the app. [Samsung lists both stores](https://www.samsung.com/us/support/troubleshoot/TSG10000736/); [Google Play shows its app-update steps](https://support.google.com/googleplay/answer/2668665).
4. Check for an official Galaxy software update. Open Settings → Software update and use the update option shown on your device. Follow the on-screen instructions for any update offered. [Samsung's update instructions](https://www.samsung.com/us/support/troubleshoot/TSG10000736/) vary with the One UI version.
5. Clear only that app's cache. Open Settings → Apps → the affected app → Storage → Clear cache. Check that the button says “Clear cache”; do not choose Clear data or Clear storage. [Samsung explains how to clear an app's cache](https://www.samsung.com/us/support/troubleshoot/TSG10000736/).

## Avoid destructive resets as first steps

Do not clear the app's data, uninstall and reinstall it, or factory-reset the device as routine first-line troubleshooting. Clearing app data can remove that app's saved accounts, settings, files, or other local data; uninstalling can erase data saved in the app. A factory reset erases device data. Before considering any of those steps, check the app maker's backup and recovery guidance and make sure important data is backed up. [Samsung warns about data removed by Clear data and factory reset](https://www.samsung.com/us/support/troubleshoot/TSG10000736/); [Google Play notes that uninstalling can erase saved app data](https://support.google.com/googleplay/answer/2668665).

## When to get help

- One app still fails after these checks: contact that app's developer. Include the app name, Galaxy model, software version, and steps you already tried. Do not share passwords or sign-in codes. [Google Play recommends contacting the developer when other apps work](https://support.google.com/googleplay/answer/2668665).
- Several apps fail, the Galaxy device remains unresponsive, or the same device-wide issue continues in Safe mode: contact [Samsung Support](https://www.samsung.com/us/support/troubleshoot/TSG10000736/). Safe mode temporarily disables downloaded apps and can help distinguish an app-related problem from a device issue. To enter it, open the Power menu, touch and hold Power off, then choose Safe mode; restart the device to leave Safe mode. If the affected downloaded app is unavailable there, that app has not been tested in Safe mode. See [Samsung's Safe mode instructions](https://www.samsung.com/us/support/answer/ANS10003495/).
`,
  sources: [
    {
      label:
        'Samsung Support — Troubleshoot an app crashing or not working on your Samsung Galaxy device',
      url: 'https://www.samsung.com/us/support/troubleshoot/TSG10000736/',
    },
    {
      label: "Google Play Help — Fix an installed Android app that isn't working",
      url: 'https://support.google.com/googleplay/answer/2668665',
    },
    {
      label: 'Samsung Support — Power on your Galaxy phone or tablet in Safe mode',
      url: 'https://www.samsung.com/us/support/answer/ANS10003495/',
    },
  ],
};
