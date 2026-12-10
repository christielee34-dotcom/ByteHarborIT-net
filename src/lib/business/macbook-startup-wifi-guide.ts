// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const macbookStartupWifiGuideDraftId = 'byteharbor-macbook-startup-wifi-troubleshooting';

export const macbookStartupWifiGuide: PublishedGuideInput = {
  slug: 'macbook-startup-wifi-troubleshooting',
  title: 'MacBook startup and Wi-Fi troubleshooting',
  description:
    'Safe first checks for a MacBook that will not start or connect to Wi-Fi, with clear data-protection and service guidance.',
  audience: 'U.S. individuals and small businesses using a MacBook.',
  body: `ByteHarbor's IT Consulting and DIY troubleshooting tips start with safe checks for MacBook startup and Wi-Fi.

Stop for smoke, sparks, swelling, unusual heat, liquid or physical damage, or unsafe power equipment. Do not open or force the MacBook.

## First checks: startup and Wi-Fi

### MacBook will not turn on

Check an undamaged, compatible power adapter and cable in a working outlet. Do not force a connection. Press the normal power button once. A screen, Apple logo, progress bar, or question mark means the Mac has power but may not finish starting; note what you see.

### MacBook Wi-Fi problem

Check Wi-Fi is on and the MacBook is using the expected network, then try a familiar website. Check another device on that same Wi-Fi. If only the MacBook fails, the issue may be on the Mac; if several devices fail, contact the network administrator or internet provider.

## Stop first if anything looks unsafe

Stop for smoke, sparks, a swollen case, unusual heat, liquid, physical damage, unsafe power equipment, or any step that requires opening or forcing the MacBook. Do not connect damaged or wet equipment. Move away from smoke or immediate danger and contact emergency services if needed. For persistent MacBook problems, contact Apple Support or an Apple Authorized Service Provider; for a managed MacBook, contact your IT administrator.

## Before any recovery or reset

Some Mac startup choices or an erase can remove files, accounts, or settings; a network-settings reset may require you to re-enter Wi-Fi details and could remove VPN or organization connections. Before considering a recovery, erase, restore, reinstall, or network reset, back up files you need and note connection settings. If the Mac will not start and important files are not backed up, stop and ask Apple Support or your IT administrator before choosing a recovery option. The first checks in this guide do not require a reset.

## If the MacBook has no sign of power

Look over the charger, cable, plug, and MacBook port without bending or taking anything apart. If they are undamaged and dry, check that the adapter is suitable for your MacBook and connected to a working outlet. Try the normal power button once after the MacBook has had a little time connected. If there is still no sign of power, stop and contact Apple Support or an Apple Authorized Service Provider. Do not borrow an adapter unless you know it is compatible.

## If the MacBook powers on but does not finish starting

An Apple logo, progress bar, flashing question mark, or other screen means this is different from a MacBook with no power. Write down the symbol or message and when it appears. Startup options differ between Apple silicon and Intel models and can vary by macOS version, so follow Apple's instructions for your model and the screen you see. Do not try a key combination or recovery step from instructions for a different Mac.

If the MacBook is managed by an organization, contact its IT administrator before recovery or other software changes. If it still will not start, contact Apple Support or an Apple Authorized Service Provider and explain what appears on screen.

## If Wi-Fi does not work on the MacBook

Use the Wi-Fi control in the menu bar or Control Center to confirm Wi-Fi is on and the MacBook is connected to the network you expect. Menu names can differ by macOS version. Check whether a familiar website opens, then compare with a second device on that same network if one is available.

- If the second device works, the issue may be limited to the MacBook. Follow Apple's Mac Wi-Fi instructions for your macOS version. If it is a work-managed MacBook, check with IT before changing network settings.
- If several devices on the same network cannot connect, ask the network administrator to check the shared network. At home, contact your internet provider if the network still has no internet service.
- If the MacBook connects on another trusted network but not the usual one, ask the network administrator or internet provider to check that network. Do not change router or workplace network settings unless the person responsible for them directs you.

If the MacBook is online but a single app or website is not, note the exact message and check that service's own status or support. Avoid repeatedly changing Wi-Fi settings when the problem is limited to one service.

## When to stop and get help

Stop if a step asks you to open the MacBook, force a connector or part, use damaged or unsafe power equipment, erase or reset something, or make a change you do not understand. For persistent startup or MacBook problems, contact Apple Support or an Apple Authorized Service Provider. For a managed MacBook, contact your organization's IT administrator. When Wi-Fi fails across the network, contact the network administrator or, for home service, your internet provider.

These checks support ByteHarbor's IT Consulting and DIY troubleshooting tips; they are not a repair procedure. Keep the MacBook model, macOS version if known, the exact screen or message, and whether other devices are affected ready when you ask for help. Never send a password or Wi-Fi passphrase in a support request.
`,
  sources: [
    {
      label: "Apple Support — If your Mac doesn't turn on",
      url: 'https://support.apple.com/en-us/102623',
    },
    {
      label: "Apple Support — If your Mac doesn't start up all the way",
      url: 'https://support.apple.com/en-us/102675',
    },
    {
      label: "Apple Support — If your Mac isn't connecting to the internet over Wi-Fi",
      url: 'https://support.apple.com/en-us/101588',
    },
    {
      label: 'Apple Support — Important safety information for MacBook Air',
      url: 'https://support.apple.com/guide/macbook-air/important-safety-information-apd9b8f7aa11/mac',
    },
    {
      label: 'Apple Support — Important safety information for MacBook Pro',
      url: 'https://support.apple.com/en-mide/guide/macbook-pro/apd9b8f7aa11/mac',
    },
    {
      label: 'Apple Support — Back up your Mac with Time Machine',
      url: 'https://support.apple.com/en-us/104984',
    },
    {
      label: 'Apple Support — Erase your Mac and reset it to factory settings',
      url: 'https://support.apple.com/en-us/102664',
    },
  ],
};
