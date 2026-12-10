// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const browserPopUpsChecklist = [
  {
    number: '01',
    title: 'Safely close the unsolicited alert',
    text: 'Do not follow its instructions: do not click links, call numbers, download files, enter credentials or payment details, or grant remote access. Close the alert; if needed, close its tab or quit the browser.',
  },
  {
    number: '02',
    title: 'Identify what is appearing',
    text: 'Tell apart a pop-up window or tab, an ongoing website notification, and a separate device permission prompt for location, a microphone, or a camera. They use different controls.',
  },
  {
    number: '03',
    title: 'Check pop-ups and notifications in Google Chrome',
    text: 'Keep pop-ups blocked, remove unfamiliar sites from the allowed list, and change unwanted site notifications from Allow to Block. The guide gives approximate menu paths.',
  },
  {
    number: '04',
    title: 'Check pop-ups and notifications in Microsoft Edge',
    text: 'Turn on pop-up blocking, remove unfamiliar allowed sites, and block unwanted site notifications. The guide gives approximate menu paths.',
  },
  {
    number: '05',
    title: 'Check pop-ups and notifications in Mozilla Firefox',
    text: 'Keep Block pop-up windows enabled, review exceptions, and block unwanted site notifications in Permissions. The guide gives approximate menu paths.',
  },
  {
    number: '06',
    title: 'Check pop-ups and notifications in Safari on Mac',
    text: 'Review Pop-up Windows and block unwanted sites. Check Safari website notifications when available, or macOS Notifications for Safari. The guide gives approximate menu paths.',
  },
  {
    number: '07',
    title: 'Review unfamiliar or unneeded extensions',
    text: 'After checking pop-up and notification permissions, disable or remove extensions you do not recognize or need. On a work-managed device, ask the workplace administrator before changing a required extension.',
  },
  {
    number: '08',
    title: 'Update the browser',
    text: 'Install an available update for Chrome, Edge, Firefox, or Safari through macOS Software Update. Restart the browser if the update requires it.',
  },
  {
    number: '09',
    title: 'Only then consider a reset or affected-site data removal',
    text: 'Consider this only if the problem remains after permissions, extensions, and updates. Save your work and read the confirmation first: settings and site data can change, you may be signed out, and removing Safari website data can affect that site. Avoid Remove All unless you intend to clear every listed site.',
  },
] as const;

export const browserPopUpsGuide: PublishedGuideInput = {
  slug: 'browser-pop-ups',
  title: 'A safer way to handle unwanted browser pop-ups',
  description:
    'Learn how to spot suspicious browser alerts, block unwanted pop-ups and notifications, and know when to stop and ask for help.',
  audience: 'For people and small businesses in the United States',
  body: `## Start here: treat an unsolicited alert as untrusted

> Safe response: Do not click links, call numbers, download files, enter credentials or payment details, or grant remote access because an unsolicited alert tells you to. Close the alert. If it will not close safely, close its tab or quit the browser. Do not follow instructions shown inside the alert.

The FTC and its refund administrators do not request remote access to your device or payment to receive a refund. If you suspect a tech-support scam, contact the named company through a phone number or website you already know is genuine, and report it at ReportFraud.ftc.gov.

## Know what you are seeing

- Pop-up windows open a new browser window, tab, or panel while you visit a site. A site may use them for legitimate features, but an unexpected one deserves caution.
- Website notifications are ongoing permissions that let a site send alerts to your screen. They can continue after you close the site tab.
- Permission prompts ask a site to use something such as your location, microphone, or camera. These are separate from pop-up windows and notifications; grant access only when you understand why the site needs it.

A browser alert by itself does not prove that your device has malware. Pause and be more cautious if an alert makes urgent, unexplained threats; uses intrusive or misleading warnings; sends you to unfamiliar sites; or arrives with changed browser behavior. Treat any request to call a number, click a link, download software, share credentials or payment details, or allow remote access as a serious warning sign.

## Block pop-ups and revoke notification permissions

These directions focus on desktop versions of the browsers. Menu names can change by version, language, or device. Paths marked approximate were identified as unverified in the supplied research snapshot; use the browser's built-in Settings search or its current official help if a label differs. Do not install a cleanup tool from an alert or an unfamiliar download site.

### Google Chrome

- Pop-up windows: open Settings > Privacy and security > Site Settings > Pop-ups and redirects. This path is approximate. Keep pop-ups blocked and remove unfamiliar sites from any allowed list.
- Notifications: open Settings > Privacy and security > Site Settings > Notifications. Change an unwanted site's permission from Allow to Block. Chrome may also remove notification permissions from sites you have not visited recently, and it warns about intrusive or misleading notifications.

### Microsoft Edge

- Pop-up windows: open Settings > Privacy, search, and services > Site permissions > Pop-ups and redirects. This path is approximate. Turn on Blocked and remove sites you do not recognize from the allowed list.
- Notifications: open Settings > Privacy, search, and services > Site permissions > Notifications. This path is approximate. For an unwanted site, choose Block from its permission menu.

### Mozilla Firefox

- Pop-up windows: open Settings > Privacy & Security > Permissions. Keep Block pop-up windows enabled and review the exceptions list. You can also open Page Info for a site, choose Permissions, and review Opening pop-up windows.
- Notifications: under Privacy & Security > Permissions, open the settings for Notifications and block unwanted sites. In a site's Page Info > Permissions, review Sending notifications; if the choice is locked to its default, clear Use Default before selecting Block or Deny.

### Safari on Mac

- Pop-up windows: open Safari > Settings > Websites > Pop-up Windows. The supplied research marks this path approximate. Use the default setting and each site's menu to choose Block or Block and Notify. Block and Notify keeps the pop-up hidden and lets you decide later whether to show it.
- Notifications: Safari's notification behavior can depend on the site and macOS version, so it may not look like the other browsers. On a Mac, review Safari > Settings > Websites > Notifications when that list is available and choose Deny for a site you do not want. If the setting is not there, search System Settings for Notifications and review Safari's entry.

## Review browser extensions

After checking pop-up and notification permissions, review extensions before changing other browser settings. Open the browser's extension manager (for example, chrome://extensions, edge://extensions, about:addons, or Safari > Settings > Extensions). These paths are approximate. Disable or remove extensions you do not recognize or no longer need. If a device is managed by your workplace, ask its administrator before changing a required extension.

## Update the browser

Update after reviewing extensions. Updates can include security fixes and may require restarting the browser.

- Chrome: open Settings > About Chrome and install an available update.
- Edge: open Settings > Help and feedback > About Microsoft Edge and install an available update.
- Firefox: open the menu > Help > About Firefox and install an available update.
- Safari on Mac: use Apple menu > System Settings > General > Software Update. This path is approximate. Safari updates arrive with macOS updates. If the labels differ, use the built-in Settings search for Software Update.

## Consider a reset only after those checks

Try a reset only if the problem continues after you blocked unwanted permissions, removed unfamiliar extensions, and updated the browser. Before proceeding, save your work and read the browser's confirmation screen. Resets can change preferences, extensions, site permissions, cookies, and site data; they can sign you out or make sites forget saved settings. A managed device should be handled with its workplace administrator.

### Chrome

Settings > Reset settings > Restore settings to their original defaults. This path is approximate. Chrome says this restores content settings and cookies/site data and turns off extensions and themes; bookmarks and saved passwords are kept.

### Edge

Settings > Reset settings > Restore settings to their default values. Review the confirmation before proceeding because settings and extensions can change. If this is a work-managed browser, contact your administrator first.

### Firefox

Help > More Troubleshooting Information > Refresh Firefox. This path is approximate. Refresh removes extensions, themes, site permissions, and modified preferences. Mozilla says bookmarks, browsing and download history, passwords, cookies, and form autofill are kept; note any custom settings you may want to restore.

### Safari on Mac

Safari does not offer the same full-browser reset in this workflow. To clear data for an affected site, use Safari > Settings > Privacy > Manage Website Data, select that site, and choose Remove. This path is approximate. Removing website data can sign you out or change how a site works, so avoid Remove All unless you intend to clear data for every listed site.

Do not download third-party cleanup software in response to a pop-up. If you believe the device itself may be affected, use trusted support for your device or ask a qualified professional.

## Stop and get help when risk remains

Stop troubleshooting and take a safer next step if an alert demands remote access, payment, or credentials; deceptive alerts continue after you block the site; unfamiliar redirects or unexpected browser changes keep returning; or the problem remains after these safe checks.

- If a message names a bank, software company, or other service, contact it using a trusted number or website you already have, not details in the alert.
- For a work-managed device, report the issue to your workplace administrator before changing settings or removing required software.
- If you may have shared payment details, contact your bank or card issuer using the number on the card or its official app. Report a suspected tech-support scam to the FTC at ReportFraud.ftc.gov.
- For help with the browser or device, use ByteHarbor's existing expert-help request form.

Use the browser makers' current help for steps that look different on your device. The paths above are general desktop guidance and may change between releases.`,
  sources: [
    {
      label: 'FTC: How to spot, avoid, and report tech support scams',
      url: 'https://consumer.ftc.gov/articles/how-spot-avoid-and-report-tech-support-scams',
    },
    {
      label: 'FTC: Alerts impersonating the FTC or its refund administrators',
      url: 'https://consumer.ftc.gov/consumer-alerts/2018/04/ftc-asking-access-your-computer-its-scam',
    },
    { label: 'Report Fraud to the FTC', url: 'https://reportfraud.ftc.gov/' },
    {
      label: 'Chrome: Block or allow pop-ups',
      url: 'https://support.google.com/chrome/answer/95472',
    },
    {
      label: 'Chrome: Manage website notifications',
      url: 'https://support.google.com/chrome/answer/3220216',
    },
    {
      label: 'Chrome: Reset settings to default',
      url: 'https://support.google.com/chrome/answer/3296214',
    },
    {
      label: 'Edge: Block pop-ups',
      url: 'https://support.microsoft.com/en-us/edge/block-pop-ups-in-microsoft-edge',
    },
    {
      label: 'Edge: Manage website notifications',
      url: 'https://support.microsoft.com/en-us/edge/manage-website-notifications-in-microsoft-edge',
    },
    {
      label: 'Edge: Check for updates',
      url: 'https://support.microsoft.com/en-us/edge/getting-the-latest-microsoft-edge-update-just-got-easier',
    },
    {
      label: 'Firefox: Pop-up blocker settings',
      url: 'https://support.mozilla.org/en-US/kb/pop-blocker-settings-exceptions-troubleshooting',
    },
    {
      label: 'Firefox: Web push notifications',
      url: 'https://support.mozilla.org/en-US/kb/push-notifications-firefox',
    },
    {
      label: 'Firefox: Refresh Firefox',
      url: 'https://support.mozilla.org/en-US/kb/refresh-firefox-reset-add-ons-and-settings',
    },
    {
      label: 'Apple: Allow or block pop-ups in Safari on Mac',
      url: 'https://support.apple.com/en-gb/guide/safari/sfri40696/mac',
    },
    {
      label: 'Apple: Website settings in Safari on Mac',
      url: 'https://support.apple.com/en-euro/guide/safari/ibrwe2159f50/27.0/mac/27',
    },
    {
      label: 'Apple: Clear website data in Safari on Mac',
      url: 'https://support.apple.com/en-afri/guide/safari/sfri11471/mac',
    },
    { label: 'Apple: Update macOS and Safari', url: 'https://support.apple.com/en-us/108382' },
    {
      label: 'Apple: Troubleshoot Safari on Mac',
      url: 'https://support.apple.com/en-us/102564',
    },
  ],
};
