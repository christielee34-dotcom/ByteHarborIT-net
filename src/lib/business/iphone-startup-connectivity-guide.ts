// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const iphoneStartupConnectivityGuideDraftId =
  'byteharbor-iphone-startup-connectivity-troubleshooting';

export const iphoneStartupConnectivityGuide: PublishedGuideInput = {
  slug: 'iphone-startup-connectivity-troubleshooting',
  title: 'iPhone startup and connectivity troubleshooting',
  description:
    'Safe first checks for an iPhone that will not start, has a frozen screen, or cannot connect to Wi-Fi or cellular service.',
  audience: 'iPhone owners',
  body: `## Start with the checks that protect your data

This guide is part of ByteHarbor’s IT Consulting and DIY troubleshooting tips. It covers an iPhone that will not start, a frozen or unresponsive screen, and Wi-Fi or cellular connection problems.

**Stop if the phone is swollen, unusually hot, wet, smoking, or visibly damaged.** Do not open it or keep trying steps; contact Apple Support or an authorized service provider. If it is managed by work or school, contact its IT administrator before changing network settings.

**Protect your information before changing settings.** If iPhone responds, check that you have a recent backup; Apple explains [how to back up iPhone](https://support.apple.com/en-us/118426). Do not erase the phone or choose Restore as a first check. Apple says a computer factory restore erases the device and installs software; read [Apple’s factory-restore warning](https://support.apple.com/en-us/118107) and [recovery-mode guidance](https://support.apple.com/en-us/118106) before considering it.

**Quick first checks:** If the screen is frozen, try one force restart using Apple’s steps for your exact model. For Wi-Fi, check that Wi-Fi is on, Airplane Mode is off, and the intended network has a checkmark; compare with another device if available. For cellular, note whether the status bar says SOS, No Service, or Searching, then try Airplane Mode on for at least 15 seconds and off again. These steps do not require a reset.

## iPhone will not start or the screen is frozen

If the screen still responds, save any open work and restart from Settings or the normal power menu once. If it is frozen or black, use [Apple’s model-specific force-restart instructions](https://support.apple.com/en-us/116940). On many recent iPhones, quickly press and release Volume Up, then Volume Down, then hold the Side button until the Apple logo appears. Button combinations vary by model; use Apple’s page if your buttons or model differ. A force restart is separate from erasing or restoring the phone.

If the Apple logo stays on screen for several minutes without a progress bar, or the phone repeatedly returns to the same screen, stop before choosing Restore. Check Apple’s [recovery-mode steps](https://support.apple.com/en-us/118106), and contact Apple if a button is stuck or the phone still will not start. A computer may offer Update or Restore. Apple says a computer factory restore erases the device and installs software; do not select Restore unless you understand the loss and have a backup you can use. See [Apple’s factory-restore instructions](https://support.apple.com/en-us/118107).

If the screen is black and the phone may simply have no power, use the separate [iPhone charging guide](/iphone-wont-charge). This guide does not repeat charging or connector instructions.

## Wi-Fi will not connect

Open Settings, tap Wi-Fi, make sure Wi-Fi is on, and tap the network you intend to use. Check that Airplane Mode is off. If Wi-Fi is greyed out, restart iPhone once. These are Apple’s first checks in [Wi-Fi connection troubleshooting](https://support.apple.com/en-us/111786).

Notice whether the problem affects just this iPhone, one Wi-Fi network, or every device on the network. If another device connects but this iPhone does not, try the iPhone on a different trusted Wi-Fi network if one is available. If no devices can use the home or office network, contact the person who manages it or the internet provider. On a work, school, or shared network, do not remove a VPN, profile, or security setting yourself.

Do not start with **Reset Network Settings**. Apple warns that it removes saved Wi-Fi networks and passwords as well as cellular, VPN, and APN settings. Before considering it, make sure you can reconnect and restore any required settings; ask the network administrator first on a managed phone. See Apple’s explanation in its [Wi-Fi troubleshooting guide](https://support.apple.com/en-us/111786).

## Cellular service or data is unavailable

Check the status bar. “SOS” or “No Service” means the phone is not connected to your normal cellular network. In Settings, turn Airplane Mode on for at least 15 seconds, then turn it off. Apple recommends this as a first reconnection check in [its SOS, No Service, or Searching guide](https://support.apple.com/en-us/120000).

If your iPhone has more than one cellular line, open Settings > Cellular and check that the line you intend to use is turned on. Do not delete an eSIM or change carrier settings as a first step. Ask your carrier to confirm that the account and plan are active, the area has coverage, and there is no outage. Apple’s cellular guide also explains how to check for a carrier-settings update and when to contact the carrier.

If calls work but only one app cannot get online, check that app’s cellular-data permission before changing the whole phone’s network configuration. If several apps fail over cellular but Wi-Fi works, or the status remains SOS/No Service, the carrier can check account, coverage, and line status. If the carrier rules those out and the problem continues, contact Apple Support.

## Stop and get help

- Stop using the phone for heat, swelling, smoke, liquid exposure, or visible damage. Follow Apple’s [iPhone safety information](https://support.apple.com/guide/iphone/important-safety-information-iph301fc905/27/ios/27) and arrange service.
- Stop if a button is damaged or stuck, the phone remains frozen after one force restart, or it repeatedly returns to the Apple logo. Contact Apple Support before attempting recovery or restore.
- Stop before resetting network settings if you do not know the Wi-Fi passwords or need the saved VPN, cellular, or APN configuration. A managed phone’s IT administrator or carrier should guide the next step.
- If Wi-Fi fails on every device, contact the network administrator or internet provider. If cellular service is missing, contact the carrier first; contact Apple if the carrier confirms service is active and the problem remains.

Change one thing at a time and note what changed. Avoid erasing content or removing saved settings unless you have a current backup, understand what will be removed, and have the information needed to set the phone up again.
`,
  sources: [
    {
      label: 'Apple Support: If your iPhone will not turn on or is frozen',
      url: 'https://support.apple.com/en-us/116940',
    },
    {
      label: 'Apple Support: If you cannot connect to Wi-Fi on your iPhone or iPad',
      url: 'https://support.apple.com/en-us/111786',
    },
    {
      label: 'Apple Support: If you see SOS, No Service, or Searching',
      url: 'https://support.apple.com/en-us/120000',
    },
    {
      label: 'Apple Support: Back up your iPhone, iPad, and iPod touch',
      url: 'https://support.apple.com/en-us/118426',
    },
    {
      label: 'Apple Support: If you cannot update or restore your iPhone',
      url: 'https://support.apple.com/en-us/118106',
    },
    {
      label: 'Apple Support: Restore your iPhone to factory settings using a computer',
      url: 'https://support.apple.com/en-us/118107',
    },
    {
      label: 'Apple Support: Important safety information for iPhone',
      url: 'https://support.apple.com/guide/iphone/important-safety-information-iph301fc905/27/ios/27',
    },
  ],
};
