// @polsia:user-owned

import { laptopChargingGuide } from '@/lib/business/laptop-charging-guide';
import {
  ipadAppsGuide,
  iphoneWifiGuide,
  macbookPowerGuide,
  pixelBluetoothGuide,
  samsungWifiGuide,
} from '@/lib/business/mobile-device-guides';
import type { GuidePurchaseContent } from '@/lib/contracts/guide-purchase';

export const builtInGuideContent: Record<string, GuidePurchaseContent> = {
  'laptop-wont-charge': laptopChargingGuide,
  [iphoneWifiGuide.slug]: iphoneWifiGuide,
  [macbookPowerGuide.slug]: macbookPowerGuide,
  [ipadAppsGuide.slug]: ipadAppsGuide,
  [samsungWifiGuide.slug]: samsungWifiGuide,
  [pixelBluetoothGuide.slug]: pixelBluetoothGuide,
  'wifi-help': {
    slug: 'wifi-help',
    title: 'Wi-Fi troubleshooting',
    description:
      'Safe first checks for common home and small-business Wi-Fi connection problems across the United States, with clear cues for when to get expert help.',
    audience: 'U.S. homes and small businesses',
    body: `## Try one check at a time

These steps avoid advanced router settings. If a network is managed by your employer, landlord, or provider, ask its administrator before changing anything.

## Safe checks

1. Find out how much is affected. Try another phone, computer, or tablet if one is nearby. If only one device is offline, turn that device’s Wi-Fi off and back on, then reconnect to your usual network. Only remove a saved network if you know its current password.
2. Check for a provider outage. If several devices are offline, check your internet provider’s official app, service-status page, or support number from your bill. At a small business, ask the network administrator whether maintenance or a recent change is underway.
3. Look at power, cables, and status lights. Make sure the modem and router have power and accessible cables are seated. Indicator lights differ by model, so compare them with the maker’s guide. Don’t move unfamiliar fiber or provider wiring.
4. Restart only with the maker’s instructions. Restart only when the equipment looks normal and the maker’s or provider’s instructions recommend it. Follow those steps and give the connection time to return before testing again. A restart briefly disconnects everyone using the network.
5. Test once more and note what changed. Try the same device and a second device again. Note whether the issue affects one room or the whole site, when it began, and any status lights you observed. Those details help an ISP or IT professional narrow it down.

## Do not factory-reset the router

A factory reset can erase settings needed to reconnect. Avoid changing DNS, firewall, or administrator settings unless your provider or IT administrator guides you.

## Read the pattern

### Only one device

Reconnect that device and compare with another. If other devices work, the issue may be limited to its Wi-Fi settings or software; avoid deleting saved settings you may need later.

### Several devices at once

Check the provider’s outage information and equipment status. For an office network, let the person responsible for it know before restarting shared equipment.

### Only in one area

Test near the router, then in the problem area. A difference can point to coverage or interference; don’t buy equipment or move provider wiring based on one test alone.

## Stop if the problem may be risky

- Heat, smoke, sparks, liquid, or damaged power cables: don’t handle the equipment. Move away and contact a qualified professional; use emergency services if there is immediate danger.
- Unexpected login prompts or security alerts: stop entering passwords and contact your provider or workplace IT through a known, trusted channel.
- The connection still fails after safe checks: ask your ISP or an IT professional to help rather than changing advanced settings or repeatedly resetting equipment.

If the safe checks have not resolved the issue, [send ByteHarbor a guided IT request](/request).`,
    sources: [],
    checklist: [
      {
        number: '01',
        title: 'Find out how much is affected',
        text: 'Try another phone, computer, or tablet if one is nearby. If only one device is offline, turn that device’s Wi-Fi off and back on, then reconnect to your usual network. Only remove a saved network if you know its current password.',
      },
      {
        number: '02',
        title: 'Check for a provider outage',
        text: 'If several devices are offline, check your internet provider’s official app, service-status page, or support number from your bill. At a small business, ask the network administrator whether maintenance or a recent change is underway.',
      },
      {
        number: '03',
        title: 'Look at power, cables, and status lights',
        text: 'Make sure the modem and router have power and accessible cables are seated. Indicator lights differ by model, so compare them with the maker’s guide. Don’t move unfamiliar fiber or provider wiring.',
      },
      {
        number: '04',
        title: 'Restart only with the maker’s instructions',
        text: 'Restart only when the equipment looks normal and the maker’s or provider’s instructions recommend it. Follow those steps and give the connection time to return before testing again. A restart briefly disconnects everyone using the network.',
      },
      {
        number: '05',
        title: 'Test once more and note what changed',
        text: 'Try the same device and a second device again. Note whether the issue affects one room or the whole site, when it began, and any status lights you observed. Those details help an ISP or IT professional narrow it down.',
      },
    ],
  },
  'slow-computer-help': {
    slug: 'slow-computer-help',
    title: 'Slow-computer troubleshooting',
    description:
      'Safe, reversible slow-computer checks for individuals and small businesses in the United States, with clear cues for when to stop and get help.',
    audience: 'U.S. individuals and small businesses',
    body: `## Try these checks in order

Keep your work safe, use the settings already included with your computer, and make one change at a time. You do not need a third-party cleaner or advanced system settings for these first checks.

1. Check whether one app or the whole computer is slow. Notice what feels slow. If one app is affected but other familiar tasks work normally, the issue may be limited to that app. If opening menus, switching between apps, and other basic tasks are all slow, treat it as a whole-computer slowdown. Write down what you notice before changing anything.
2. Save your work before closing or restarting. Save open documents and wait for any file transfer or important task to finish. Close an unresponsive app only after saving what you can; do not force-close work you may lose. If the whole computer remains slow, use its normal Restart option once your work is safe.
3. Review storage in your built-in settings. On Windows, open Settings, then System, then Storage. On a Mac, open Apple menu, System Settings, General, then Storage. Review the available space and built-in guidance only. Do not delete files or empty folders unless you are certain what they contain and have another copy if needed.
4. Check for updates in the operating system settings. On Windows, check Windows Update in Settings. On a Mac, open System Settings, General, then Software Update. Save your work, use a reliable power and internet connection, and allow time for any update you choose to install. Follow your workplace IT process on a managed computer.
5. Try one reversible step at a time. After each check, see whether the same task feels better and note what changed. If the slowdown returns or a step does not feel clear, stop and ask for help rather than making several changes at once.

## Use the pattern to choose your next step

### Only one app feels slow

Save your work in that app. If safe to do so, close and reopen only the app, then compare with another familiar task. If the issue continues, use the app maker’s trusted support channel.

### Several everyday tasks feel slow

Save open work, restart normally, then review storage and update status through the computer’s built-in settings. Check the same task again after each step.

### It is a business-managed computer

Your organization may manage updates, storage, and security settings. Check with its IT administrator before installing updates, closing managed apps, or changing device settings.

## Stop if the issue could put something at risk

- Security alerts or suspicious activity: stop interacting with unexpected prompts and contact workplace IT, trusted device or software support, or a qualified IT professional through a known channel. Do not turn off security protection.
- Missing files or a disk warning: pause cleanup, installation, and file recovery attempts. Ask your IT administrator if the computer is managed; otherwise, contact trusted device support or a qualified IT professional.
- Overheating or damaged equipment: stop using the computer and get help from your IT administrator or a qualified device professional. If there is immediate danger, move away and contact emergency services.
- Slowdown continues after these safe checks: managed business users should contact their IT administrator. Other readers can use trusted device or software support or speak with a qualified IT professional.

For help choosing a next step, [send ByteHarbor a guided request](/request).`,
    sources: [],
  },
  'printer-help': {
    slug: 'printer-help',
    title: 'Printer troubleshooting',
    description:
      'Safe, ordered checks for common home and small-business printer connection problems in the United States, with clear points to stop and get help.',
    audience: 'U.S. homes and small businesses',
    body: `## Try one check at a time

These steps stay with visible status checks and normal device controls. Printer menus differ by model; leave an unfamiliar prompt alone and use the model’s official guide.

1. Work out what is failing. Check whether one computer or phone cannot find the printer, or whether every device has the same problem. Note when it began, the exact message, the printer make and model, and whether it connects by Wi-Fi, Ethernet, or USB. Do not include network passwords or sign-in codes in your notes or support request.
2. Check the printer’s power and visible status. Wake the printer with its normal Power or control-panel button and wait for it to show Ready. Read any message on its display and confirm that Wi-Fi is on if you use wireless printing. For USB or Ethernet, check that the cable is seated at both ends. Do not handle a frayed, hot, wet, or damaged cable.
3. Confirm the printer and device use the right network. For Wi-Fi printing, use the printer’s network status screen or the maker’s instructions to check which network name it joined. Check that your computer or phone is on that same home or office network, not a guest or public network that may keep devices from seeing each other. If your Wi-Fi name or password recently changed, use the printer maker’s exact setup instructions; do not guess at a reset.
4. See whether the problem is local or shared. If it is safe and convenient, try the same printer from another device already on the network. If that works, the problem may be limited to the first device. If several devices also cannot reach the internet, check your internet provider’s official status information. In a workplace, tell the person responsible for the network before changing shared equipment.
5. Restart the printer and your device once. Save open work. Use the printer’s normal Power control to turn it off, wait about 30 seconds, then turn it back on and let it finish starting. Restart the computer or phone through its usual menu if needed. Only unplug an undamaged power cord if the printer’s instructions say to; do not restart a shared router as a first step because it disconnects everyone.
6. Use the built-in connection check. If the printer offers a wireless status or network test report, run that check and note its result. On Windows 11, Microsoft recommends starting with the printer troubleshooter in Get Help. For Apple devices, confirm that the model supports AirPrint and that the device and printer are on the same Wi-Fi network. For other systems or setup steps, follow the current instructions for your exact printer model from its manufacturer.

## Do not factory-reset the printer or router

A reset can erase network and administrator settings. Avoid changing Wi-Fi security, firewall, DNS, fixed IP, or firmware settings unless the responsible administrator or the maker’s instructions guide you through the exact step.

## Read the pattern

### Only one computer or phone

If the printer is ready and another device can print, use the first device’s built-in printer settings or troubleshooter. Ask the device’s support team if its instructions suggest removing managed settings or installing software.

### The printer is missing from every device

Check the printer’s wireless status and the network name shown on the printer. Make sure your device is using the same non-guest network; follow the manufacturer’s model-specific reconnection steps if those names do not match.

### Several devices cannot get online

The issue may extend beyond printing. Check your internet provider’s official outage information, and let workplace IT know before restarting any shared network equipment.

## Stop when the next step is unsafe or unfamiliar

- Heat, smoke, sparks, liquid, or damaged power wiring: stop using the printer and do not touch damaged wiring. Disconnect power only if you can do so safely without handling the damaged area; otherwise move away and contact a qualified repair professional. Call emergency services if there is immediate danger.
- A work, school, apartment, or shared-office printer or network: pause before changing router settings, reconnecting shared equipment, removing the printer, or changing its network. Contact the organization’s IT or network administrator.
- A prompt asks for an unfamiliar administrator password, network reset, firewall/DNS change, or firmware update: do not guess, reset, or change advanced settings. Ask the printer manufacturer through its official support channel, or the network administrator if the equipment is managed.
- Several devices lose internet access, or the printer remains unavailable after these checks: contact your internet provider about a wider service problem. For a printer-only problem, use the manufacturer’s official support for model-specific help or send ByteHarbor a guided request.

## Official instructions

Button names and setup rules vary by printer. These official pages cover common platform checks; for another brand, search its official support site by the exact model name printed on the device.

- [Microsoft Support: fix printer connection and printing problems in Windows](https://support.microsoft.com/en-us/windows/hardware/printer/fix-printer-connection-and-printing-problems-in-windows)
- [Apple Support: AirPrint compatibility and setup](https://support.apple.com/en-us/102895)
- [HP Support: troubleshoot a Wi-Fi connection to an HP printer](https://support.hp.com/us-en/document/ish_2026505-1746064-16)

The menu and reset steps vary by device. [Send ByteHarbor a guided request](/request) if you want help with the exact model.`,
    sources: [
      {
        label: 'Microsoft Support: fix printer connection and printing problems in Windows',
        url: 'https://support.microsoft.com/en-us/windows/hardware/printer/fix-printer-connection-and-printing-problems-in-windows',
      },
      {
        label: 'Apple Support: AirPrint compatibility and setup',
        url: 'https://support.apple.com/en-us/102895',
      },
      {
        label: 'HP Support: troubleshoot a Wi-Fi connection to an HP printer',
        url: 'https://support.hp.com/us-en/document/ish_2026505-1746064-16',
      },
    ],
    checklist: [
      {
        number: '01',
        title: 'Work out what is failing',
        text: 'Check whether one computer or phone cannot find the printer, or whether every device has the same problem. Note when it began, the exact message, the printer make and model, and whether it connects by Wi-Fi, Ethernet, or USB. Do not include network passwords or sign-in codes in your notes or support request.',
      },
      {
        number: '02',
        title: 'Check the printer’s power and visible status',
        text: 'Wake the printer with its normal Power or control-panel button and wait for it to show Ready. Read any message on its display and confirm that Wi-Fi is on if you use wireless printing. For USB or Ethernet, check that the cable is seated at both ends. Do not handle a frayed, hot, wet, or damaged cable.',
      },
      {
        number: '03',
        title: 'Confirm the printer and device use the right network',
        text: 'For Wi-Fi printing, use the printer’s network status screen or the maker’s instructions to check which network name it joined. Check that your computer or phone is on that same home or office network, not a guest or public network that may keep devices from seeing each other. If your Wi-Fi name or password recently changed, use the printer maker’s exact setup instructions; do not guess at a reset.',
      },
      {
        number: '04',
        title: 'See whether the problem is local or shared',
        text: 'If it is safe and convenient, try the same printer from another device already on the network. If that works, the problem may be limited to the first device. If several devices also cannot reach the internet, check your internet provider’s official status information. In a workplace, tell the person responsible for the network before changing shared equipment.',
      },
      {
        number: '05',
        title: 'Restart the printer and your device once',
        text: 'Save open work. Use the printer’s normal Power control to turn it off, wait about 30 seconds, then turn it back on and let it finish starting. Restart the computer or phone through its usual menu if needed. Only unplug an undamaged power cord if the printer’s instructions say to; do not restart a shared router as a first step because it disconnects everyone.',
      },
      {
        number: '06',
        title: 'Use the built-in connection check',
        text: 'If the printer offers a wireless status or network test report, run that check and note its result. On Windows 11, Microsoft recommends starting with the printer troubleshooter in Get Help. For Apple devices, confirm that the model supports AirPrint and that the device and printer are on the same Wi-Fi network. For other systems or setup steps, follow the current instructions for your exact printer model from its manufacturer.',
      },
    ],
  },
  'external-monitor-not-detected': {
    slug: 'external-monitor-not-detected',
    title: 'External monitor not detected',
    description:
      'Safe Windows and macOS checks when a computer does not detect an external monitor, with clear cues for when to stop and get help.',
    audience: 'U.S. individuals and small businesses',
    body: `## Try one check at a time

These steps stay with power, cables, ports, and the display settings already included with your computer. Connector names and menu wording differ by model, so compare anything unfamiliar with the maker’s guide. Keep a short note of each check and whether the monitor appeared.

## Safe checks

1. Work out what is failing. Note which computer and which monitor are involved, whether the monitor has ever worked with this computer, when the problem began, and what changed just before it: a new cable, adapter, dock, desk move, or update. Write down the make and model printed on the monitor and on the computer. Do not include passwords or account details in those notes.
2. Confirm the monitor has power. Turn the monitor on with its own power control and check that its power indicator is lit. Make sure its power cable is seated at the monitor and at the wall or power strip. If there is still no power indicator after those checks, stop here and contact the monitor maker or a qualified repair professional.
3. Check both ends of the video cable. Make sure the video cable is firmly seated in the monitor and in the computer, and that it is in a video port rather than one that only looks similar. Do not force a plug, and do not handle a frayed, bent, hot, or damaged cable or connector.
4. Confirm the monitor’s input source. Use the monitor’s own input or source button to select the port the cable is in, such as HDMI, DisplayPort, or USB-C, and read any message on its screen. If the monitor shows “no signal” on that input, try the monitor’s other inputs one at a time only if a matching cable is available.
5. Confirm the cable and adapter suit your computer. Identify the ports on your computer and use a cable that is meant to carry video. Connector shape alone does not confirm compatibility, and some adapters and docks do not pass video. If this is a work computer or you are unsure which connection to use, ask workplace IT or check the computer maker’s support pages before buying a different adapter.
6. Use the display settings already built in. On Windows, press the Windows logo key + P and choose Extend, then open Settings, System, and Display, and use Detect. On a Mac, open System Settings and then Displays, and check whether the monitor is listed; if it is not, follow Apple’s instructions for your exact Mac model. Make one change, then look at the monitor before trying anything else.
7. Test once more and note what changed. Repeat the same connection and check, then note whether the monitor appeared, showed “no signal”, or stayed blank, and which port and cable you used. Those details help a manufacturer’s support team or an IT professional narrow it down.

## Do not reset or reinstall display software

Avoid factory-resetting the monitor, reinstalling or rolling back graphics drivers, and changing advanced resolution, refresh rate, color, or scaling settings unless the maker’s instructions or your IT administrator guide you through the exact step. Do not open the monitor or the computer case, and do not install driver software from an unfamiliar download site.

## Read the pattern

### One monitor on one computer

Check power, the cable at both ends, and the monitor’s selected input, then compare with another cable or port if you have one that fits. If the monitor works on another computer, the issue may be limited to this computer’s port, adapter, or display settings.

### The monitor shows “no signal”

The monitor has power but is not receiving a picture. Confirm the selected input matches the cable, then reseat the cable at both ends before changing any software setting.

### A dock, adapter, or USB-C hub is in the path

Connect the monitor directly to the computer with a cable that fits, if one is available, and check again. If a direct connection is not possible, note which accessories are in the path and use the accessory maker’s support instructions for that model.

### It is a work or shared computer

Your organization may manage display settings, drivers, and which accessories are allowed. Check with its IT administrator before changing settings or installing software, and tell them which monitor and cable you are using.

## Stop if the problem may be risky

- Heat, smoke, sparks, liquid, a burning smell, or a damaged cable, plug, or port: stop using the equipment and do not touch damaged parts. Disconnect power only if you can do so safely without handling the damaged area; otherwise move away and contact a qualified repair professional. Call emergency services if there is immediate danger.
- A prompt asks for an administrator password, a driver download from an unfamiliar source, or a system settings change you do not recognize: do not guess or continue. Ask workplace IT or the computer or monitor maker through its official support channel.
- The monitor is still not detected after these safe checks: ask the monitor or computer maker’s official support for model-specific help, or speak with a qualified IT professional, rather than opening the equipment or repeatedly resetting it.

If the safe checks have not resolved the issue, [send ByteHarbor a guided IT request](/request).`,
    sources: [],
  },
};
