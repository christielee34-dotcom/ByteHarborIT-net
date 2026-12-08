// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const ipadStartupConnectivityGuideDraftId =
  'byteharbor-ipad-startup-connectivity-troubleshooting-v1';

export const ipadStartupConnectivityGuide: PublishedGuideInput = {
  slug: 'ipad-startup-connectivity-troubleshooting',
  title: 'iPad startup, frozen-screen, and connectivity troubleshooting',
  description:
    'Safe first checks for an iPad that will not start, has a frozen screen, or cannot connect to Wi-Fi or cellular data.',
  audience: 'iPad owners',
  body: `This guide is part of ByteHarbor’s “IT Consulting and DIY troubleshooting tips.”

## Start with safe checks

- Black screen or whole iPad frozen: force-restart once using [Apple’s model-specific steps](https://support.apple.com/en-us/102642). With a Home button, hold Home + Top; without one, press and release the volume button nearest Top, then the other volume button, then hold Top.
- One stuck app while the rest of the screen works: save anything you can, then close and reopen that app. Do not erase the iPad to fix one app.
- Wi-Fi issue: in Settings > Wi-Fi, turn Wi-Fi on and make sure Airplane Mode is off. Check whether other devices can use that network.
- Cellular issue: this applies only to Wi-Fi + Cellular models. If it shows SOS or No Service, turn Airplane Mode on for 15 seconds, then off.

Protect data. If the iPad responds, save or sync open work and check that a recent backup exists and can be used. Apple explains [how to back up an iPad](https://support.apple.com/en-us/118426). Do not erase or restore as a first step. Reset Network Settings removes Wi-Fi networks and passwords plus cellular, VPN, and APN settings; check what you need to reconnect.

Stop and get help. For swelling, unusual heat, liquid, smoke, visible damage, or an unexpected erase, passcode, or computer-trust prompt, stop. Persistent startup or whole-device freezing: Apple Support or authorized service. Wi-Fi failing on every device: network administrator or internet provider. For cellular service, contact the carrier first, then Apple if the carrier confirms service is working. Work- or school-managed iPads: ask the administrator before changing managed settings.

## iPad will not start or the whole screen is frozen

If the iPad responds, save open work and use the normal restart control once. If the screen is black or frozen, use Apple’s force-restart steps for the button layout on your model. On an iPad without a Home button, quickly press and release the volume button closest to the Top button, quickly press and release the other volume button, then hold the Top button until the Apple logo appears. On an iPad with a Home button, hold the Home and Top buttons together until the Apple logo appears. A force restart does not erase your data. Follow [Apple’s current model-specific instructions](https://support.apple.com/en-us/102642) if a button is in a different position or the logo does not appear.

If the screen is black and there are no safety concerns, connect the iPad to a known-good power source and allow time for it to respond; Apple notes that it may need up to an hour of charging before it turns on. Stop if the iPad becomes unusually hot, looks swollen, or appears damaged.

If the Apple logo stays for several minutes, the iPad repeatedly returns to the same screen, or the whole device freezes again, stop before choosing a recovery option and contact Apple Support or an authorized service provider. Apple may offer Update or Restore on a computer. Try Update first when offered. Before choosing Restore, verify that a recent backup exists, that important files and photos are synced elsewhere, and that you can sign in to the Apple Account needed to set up the iPad again. Restore reinstalls iPadOS and erases all data. Read [Apple’s iPad reset and recovery guide](https://support.apple.com/en-us/119858) before proceeding.

## Wi-Fi will not connect

Open Settings > Wi-Fi. Make sure Wi-Fi is on, tap the network you intend to use, and look for its checkmark. Make sure Airplane Mode is off. These are Apple’s first checks in [Wi-Fi connection troubleshooting](https://support.apple.com/en-us/111786).

Check whether the problem affects only this iPad, one Wi-Fi network, or every device on the network. If other devices work, try the iPad on another trusted network if available. Move closer to the router and check whether the network has internet access. If every device is offline, contact the network administrator or internet provider rather than changing the iPad. On a work or school iPad, ask the administrator before removing a VPN, profile, certificate, or saved network.

Do not start with Reset Network Settings. If other checks fail and you are considering it, first make sure you know the Wi-Fi passwords and can restore any needed work, school, VPN, cellular, or APN settings. Apple says this reset removes Wi-Fi networks and passwords plus cellular, VPN, and APN settings; read that caution in [Apple’s Wi-Fi guide](https://support.apple.com/en-us/111786) and consult the network administrator before a managed reset.

## Cellular data or service is unavailable

This section is only for an iPad model marked Wi-Fi + Cellular. A Wi-Fi-only iPad has no cellular service to troubleshoot. On a cellular model, check whether the status bar says SOS, No Service, or Searching. In Settings, turn Airplane Mode on for at least 15 seconds, then turn it off. Apple recommends that reconnection check in its [SOS, No Service, or Searching guide for iPhone and iPad](https://support.apple.com/en-us/120000).

When you have a Wi-Fi connection, open Settings and look for Cellular Data. Confirm it is on if you expect to use mobile data. The name or menu location can vary by model and iPadOS version; Apple explains [cellular-data controls on iPad](https://support.apple.com/en-us/109323). Apple’s [iPad internet guide](https://support.apple.com/guide/ipad/connect-to-the-internet-ipad2db29c3a/27/ipados/27) also explains that only Wi-Fi + Cellular models use a cellular data network. Cellular data may use your plan and incur charges, so check your allowance before testing a lot of downloads.

Do not remove a SIM or eSIM, delete a managed profile, or change carrier settings as a first step. Ask the carrier to confirm that the plan and account are active, the location has coverage, and there is no outage. If the carrier confirms service is working but the iPad still cannot connect, contact Apple Support.

## When to stop and get help

- Stop using the iPad for swelling, unusual heat, liquid exposure, smoke, or visible damage. Do not open it or keep trying restart, charging, or recovery steps; arrange help through Apple or an authorized service provider.
- Stop if a screen or computer asks you to erase or restore the iPad and you have not checked your backup and synced files. Restore erases data; use Update first when Apple offers it.
- Stop after one model-correct force restart if startup trouble or a whole-device freeze persists. Contact Apple Support or an authorized service provider.
- If every device has a Wi-Fi problem, contact the network administrator or internet provider. If only this iPad fails on several trusted networks, contact Apple.
- For a Wi-Fi + Cellular iPad with SOS, No Service, or Searching, ask the carrier about account, plan, coverage, and outages first. Contact Apple if the carrier confirms service is active and the issue remains.
- If the iPad is managed by work or school, consult its administrator before changing network, VPN, profile, certificate, or security settings.

Change one thing at a time and note what happened. Keep erasing or restoring as a last resort after you understand what will be lost and have confirmed a backup or other copy of important data.
`,
  sources: [
    {
      label: 'Apple Support: If your iPad will not turn on or is frozen',
      url: 'https://support.apple.com/en-us/102642',
    },
    {
      label: 'Apple Support: If you cannot connect to Wi-Fi on your iPhone or iPad',
      url: 'https://support.apple.com/en-us/111786',
    },
    {
      label: 'Apple Support: Connect iPad to the internet',
      url: 'https://support.apple.com/guide/ipad/connect-to-the-internet-ipad2db29c3a/27/ipados/27',
    },
    {
      label: 'Apple Support: Use cellular data on your iPhone or iPad',
      url: 'https://support.apple.com/en-us/109323',
    },
    {
      label: 'Apple Support: If you see SOS, No Service, or Searching on your iPhone or iPad',
      url: 'https://support.apple.com/en-us/120000',
    },
    {
      label: 'Apple Support: Back up your iPhone, iPad, and iPod touch',
      url: 'https://support.apple.com/en-us/118426',
    },
    {
      label: 'Apple Support: How to reset your iPad and your passcode using your Mac or PC',
      url: 'https://support.apple.com/en-us/119858',
    },
  ],
};
