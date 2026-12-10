// @polsia:user-owned
import type { GuidePurchaseContent } from '@/lib/contracts/guide-purchase';
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const computerPowerStartupGuideDraftId = 'byteharbor-computer-power-startup';

export const computerPowerStartupChecklist: NonNullable<GuidePurchaseContent['checklist']> = [
  {
    number: '01',
    title: 'Look over the power adapter, cable, plug, and connections',
    text: 'Make sure the cable is firmly connected at both ends. Do not plug in or use a cable, plug, or adapter that is frayed, cut, crushed, melted, scorched, or otherwise visibly damaged. Stop if you notice smoke, a burning smell, unusual heat, liquid, sparks, or battery swelling.',
  },
  {
    number: '02',
    title: 'Check the wall outlet',
    text: 'Use a separate device you know works, such as a lamp. If that device does not work there, try a different working outlet. Do not open an outlet or attempt electrical repairs.',
  },
  {
    number: '03',
    title: 'Use only a confirmed compatible cable or adapter',
    text: 'If available, try another power cable or adapter confirmed compatible with your exact computer model and its manufacturer’s requirements. Do not force a connector or substitute an unknown charger.',
  },
  {
    number: '04',
    title: 'Connect the correct power supply and allow the computer to charge',
    text: 'For a Surface, Microsoft says to connect its designed power supply and charge for at least 15 minutes before trying again. For other models, follow the manufacturer’s charging instructions.',
  },
  {
    number: '05',
    title: 'Disconnect accessories and try starting the computer by itself',
    text: 'Disconnect docks, USB drives, hubs, printers, memory cards, phones, and other accessories. Keep a required external display connected only when checking whether a desktop computer is on but its screen is blank.',
  },
];

export const computerPowerStartupGuide: PublishedGuideInput = {
  slug: 'computer-wont-turn-on-or-start',
  title: "Computer Won't Turn On or Start: Safe First Checks",
  description:
    'Safe first steps and clear repair handoffs when a computer will not power on or finish startup.',
  audience: 'U.S. individuals and small businesses',
  body: `## Who this guide is for

This ByteHarbor field guide is for U.S. individuals and small businesses. It is part of ByteHarbor’s IT Consulting and DIY troubleshooting tips offer. The checks below are external and do not require tools, opening the case, or removing a component.

## First tell which problem you have

No power usually means there are no signs that the computer has started: no power light, startup sound, fan, keyboard light, or other response. A laptop battery that is fully drained can look this way.

Power but no completed startup means the computer shows a logo, a loading indicator, a startup error, a flashing question mark, or other activity but never reaches the sign-in screen or desktop. A computer with lights, sounds, or fans and a blank display may also be on, with a display or startup problem. Do not treat an image or startup screen as proof that the computer has no power.

## Safe external checks, in order

1. Look over the power adapter, cable, plug, and connections. Make sure the cable is firmly connected at both ends. Do not plug in or use a cable, plug, or adapter that is frayed, cut, crushed, melted, scorched, or otherwise visibly damaged. Stop if you notice smoke, a burning smell, unusual heat, liquid, sparks, or battery swelling.
2. Check the wall outlet with a separate device you know works, such as a lamp. If that device does not work there, try a different working outlet; do not open an outlet or attempt electrical repairs.
3. If available, try another power cable or adapter that is confirmed compatible with your exact computer model and meets its manufacturer’s requirements. Do not force a connector or substitute an unknown charger.
4. Connect the correct power supply and allow the computer to charge. For a Surface, Microsoft says to connect its designed power supply and charge for at least 15 minutes before trying again. For other models, follow the manufacturer's charging instructions.
5. Disconnect docks, USB drives, hubs, printers, memory cards, phones, and other accessories, then try starting the computer by itself. Keep a required external display connected only when you are checking whether a desktop computer is on but its screen is blank.

If you have a Mac without a built-in display, confirm that its external display has power, is connected to the Mac, and is turned on. A sleeping, disconnected, or unpowered display can look like a computer that did not start.

## Model-specific power steps

### Microsoft Surface only

After charging and disconnecting accessories, connect a keyboard and press Ctrl+Shift+Win+B once to try to wake the Surface. If it still does not respond, press and hold its Power button until the logo appears, about 20 seconds. These steps are for the Surface models covered by Microsoft's guidance; do not assume the shortcut or timing applies to another PC.

If the Surface still will not turn on after those steps, stop and request service from Microsoft. For an organization-owned Surface, contact the organization's IT administrator or use Microsoft's business service options.

### Mac only

With the Mac connected to power, press and hold its Power button for about 10 seconds, then press and release the button normally. On a Mac laptop with Touch ID, press and hold the Touch ID button as Apple's instructions describe. If the Mac still does not respond, disconnect its accessories and repeat this power-button step.

If a flashing question mark, a circle with a line through it, or another startup screen appears, the Mac has power but is not completing startup. Follow [Apple's startup-screen guidance](https://support.apple.com/en-us/102675). If the Mac seems to be on but its screen stays blank, use [Apple's blank-screen guidance](https://support.apple.com/en-us/102575). If it still shows no sign of power after the checks above, contact Apple Support or an Apple Authorized Service Provider.

### Other computers

For a Windows PC or another make of computer, use the official support instructions for its exact manufacturer and model. Do not apply Surface-only button combinations or assume that Apple's Mac steps fit another computer.

## Stop and get qualified service

Do not open or disassemble the computer, attempt an internal repair, or remove or replace a built-in battery. Do not use a visibly damaged power cable. The external checks in this guide need no screwdriver, meter, or other repair tool.

These limits protect you and the device. Microsoft's Surface repair-safety guidance warns that opening or repairing an electronic device can cause electric shock, fire, serious injury, or damage to the device or other property; that guidance is for people with the required knowledge, experience, and specialized tools. Apple's MacBook Air safety guidance warns that ignoring its safety instructions can cause fire, electric shock, injury, or damage, and says built-in battery service must follow Apple's repair-manual instructions. Apple also warns specifically that disassembling an iMac without following those instructions can cause injury or damage that might not be covered by its limited warranty. Warranty terms vary by model, so check the matching manufacturer service and warranty guidance before any repair.

For Surface repair or replacement after the checks above, [start with Microsoft's Surface service options](https://support.microsoft.com/en-us/surface/service-repair/how-to-get-service-or-repair-for-surface). For a Mac, contact Apple or an Apple Authorized Service Provider. For any other make, contact its manufacturer or an authorized repair provider. If you see smoke, sparks, a burning smell, liquid damage, a swollen battery, or unusual heat, stop using and charging the device and seek qualified help.
`,
  sources: [
    {
      label: 'Surface won’t turn on or start — Microsoft Support',
      url: 'https://support.microsoft.com/en-us/surface/startup/surface-won-t-turn-on-or-start?os=windows-10',
    },
    {
      label: 'How to get service or repair for Surface — Microsoft Support',
      url: 'https://support.microsoft.com/en-us/surface/service-repair/how-to-get-service-or-repair-for-surface',
    },
    {
      label: 'Repair Safety Guidelines for Surface — Microsoft Learn',
      url: 'https://learn.microsoft.com/en-us/surface/service-guides/surface-repair-safety-guidelines',
    },
    {
      label: 'If your Mac doesn’t turn on — Apple Support',
      url: 'https://support.apple.com/en-us/102623',
    },
    {
      label: 'If your Mac doesn’t start up all the way — Apple Support',
      url: 'https://support.apple.com/en-us/102675',
    },
    {
      label: 'If your Mac starts up to a blank screen — Apple Support',
      url: 'https://support.apple.com/en-us/102575',
    },
    {
      label: 'Important safety information for MacBook Air — Apple Support',
      url: 'https://support.apple.com/guide/macbook-air/important-safety-information-apd9b8f7aa11/2026/mac/27',
    },
    {
      label: 'Important safety information for iMac — Apple Support',
      url: 'https://support.apple.com/guide/imac/important-safety-information-apd9b8f7aa11/2026/mac/27',
    },
  ],
};
