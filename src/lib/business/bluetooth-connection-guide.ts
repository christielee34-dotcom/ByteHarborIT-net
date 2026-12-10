// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const bluetoothConnectionGuideDraftId = 'bluetooth-connection-help-v1';

export const bluetoothConnectionGuide: PublishedGuideInput = {
  slug: 'bluetooth-connection-help',
  title: 'Safe Bluetooth Connection Troubleshooting Guide for US Individuals and Small Businesses',
  description:
    'Ordered, low-risk Bluetooth checks for US individuals and small businesses, with clear stop points for hardware, driver, security, and account-safety concerns.',
  audience: 'US individuals and small businesses with Bluetooth connection problems',
  body: `Use these reversible checks for a Bluetooth accessory that will not pair or stay connected. Menu names can vary by device and operating-system version. Follow steps in order and stop when a check resolves the issue.

## Stop before troubleshooting

> Stop if you notice smoke, sparks, liquid, unusual heat, a swollen battery, a burning smell, visible damage, or a device that will not power on. Do not open the device or continue trying to charge damaged equipment. Contact the device manufacturer or a qualified repair professional.

> Pause if a person or website asks you to share a password or one-time code, disable antivirus or firewall protections, factory-reset a device, change firmware, or run advanced diagnostics. Do not proceed on that instruction. Contact the manufacturer through its official support site or ask your organization's trusted IT administrator.

## Try these low-risk checks in order

1. Check power and batteries. Turn on the Bluetooth accessory. Charge it or connect it to power; replace its batteries if it uses replaceable batteries. Keep it powered while testing.

2. **Bring devices close and enable discovery.** Keep the accessory and host device near each other. HP recommends moving them closer, usually within 10 meters (33 feet), and checking for objects or nearby wireless devices that could weaken the signal. If this is a first pairing, put the accessory in discovery or pairing mode using its own instructions.

3. **Restart the connection.** Turn the accessory off, wait a few seconds, then turn it back on. If it still will not connect, restart the phone, tablet, or computer and try once more.

4. **Check the host's Bluetooth setting.** Confirm Bluetooth is turned on. On Windows, open Quick Settings or Bluetooth & devices in Settings, and confirm Airplane mode is off.

## iPhone and iPad app permissions

If the accessory works through an app, open Settings, then Privacy & Security, then Bluetooth. Confirm that app is allowed to use Bluetooth. Also make sure Bluetooth is on in Settings. If the app is not listed or the connection still fails, follow Apple's current guidance and contact the accessory maker about compatibility.

## Windows: remove and pair again

If the accessory is already listed but will not connect, open Settings, choose Bluetooth & devices, select the accessory, and choose Remove device. Put the accessory into pairing mode, choose Add device, then select it when it appears. Removing a pairing removes that saved Bluetooth connection; it is not a Windows reinstall.

## Windows: check the Bluetooth driver

If pairing still fails, open Device Manager, expand Bluetooth, right-click the Bluetooth adapter, and choose Update driver, then Search automatically for drivers. Follow Windows' prompts and restart if asked. Use Windows Update or the computer maker's official support page for the exact computer model if a newer driver is needed.

If the Bluetooth adapter is missing, the Bluetooth toggle is unavailable, or the problem remains after the supported driver check, stop and contact the computer manufacturer or a qualified IT professional. Avoid repeated driver removal, manual driver sites, or changes you cannot confidently reverse.

## HP PC radio, peripheral, and interference checks

On an HP PC, open Device Manager and look for Bluetooth or Bluetooth Radios. If the computer's Bluetooth card is listed but disabled, use Enable device on that Bluetooth card, then try pairing again. Make sure the accessory itself is on and discoverable. Move the PC and accessory closer, turn off nearby Bluetooth devices that are not in use, and move away from objects such as televisions, microwaves, cordless phones, or other wireless devices that may weaken the signal.

If Bluetooth is not listed, check the exact HP computer model's specifications or contact HP Support before concluding that Bluetooth is unsupported. If the Bluetooth card does not return or the connection remains unreliable, stop and ask HP or a qualified IT professional for model-specific help.

## When to escalate

- Stop for hardware warning signs listed above, or when a Bluetooth control is greyed out and no accessories connect.
- If the device disappears from Device Manager after a restart, or the official driver update does not resolve the issue, contact the computer maker or trusted IT support.
- Never provide passwords, sign-in codes, or account credentials to someone offering unsolicited Bluetooth help, and do not disable security protections as a troubleshooting step.
- Factory resets, firmware changes, and advanced diagnostic tools are outside these first-line checks. Use them only after confirming the exact model's official instructions with the manufacturer or a qualified IT professional.

## Source scope

This guide uses the Apple, Microsoft, and HP support pages listed below. It does not provide Canon, Brother, Epson, Lexmark, or Xerox-specific Bluetooth instructions.
`,
  sources: [
    {
      label: 'Apple Support — If a Bluetooth accessory won’t connect to your iPhone or iPad',
      url: 'https://support.apple.com/en-us/111804',
    },
    {
      label: 'Microsoft Support — Troubleshoot Bluetooth not connecting in Windows',
      url: 'https://support.microsoft.com/en-us/windows/hardware/bluetooth/troubleshoot-bluetooth-not-connecting-in-windows',
    },
    {
      label: 'Microsoft Support — Update Bluetooth drivers in Windows',
      url: 'https://support.microsoft.com/en-us/windows/hardware/bluetooth/update-bluetooth-drivers-in-windows',
    },
    {
      label: 'HP Support — Troubleshooting a Bluetooth connection in Windows',
      url: 'https://support.hp.com/us-en/document/ish_3940873-3521181-16',
    },
  ],
};
