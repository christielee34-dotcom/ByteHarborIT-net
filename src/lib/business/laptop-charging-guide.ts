// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const laptopChargingGuideDraftId = 'byteharbor-laptop-wont-charge';

export const laptopChargingGuide: PublishedGuideInput = {
  slug: 'laptop-wont-charge',
  title: "Laptop won't charge? Start with these safe checks",
  description:
    'Check the power source and charger safely, then follow the guidance for your laptop maker and know when to arrange service.',
  audience: 'U.S. individuals and small businesses',
  body: `These external steps are part of ByteHarbor's IT Consulting and DIY troubleshooting tips. Work on the exact model you own; the Apple, Surface, HP, and Lenovo steps below are not interchangeable.

## Stop first if you see a safety warning

Stop using and charging the laptop if its battery or case is swollen, the adapter or cable is damaged, liquid is present, or you notice smoke, sparks, unusual heat, or a burning smell. Do not open the laptop or charger, press on a raised case, or continue a step that feels unsafe. Disconnect power only if you can do so without touching a hazard, then contact the manufacturer or an authorized repair provider. Apple's safety and charging guidance says to stop using damaged adapters or cables; Microsoft directs Surface owners to seek service for damaged charging parts. [Apple Mac charging guidance](https://support.apple.com/en-euro/guide/mac-help/mh29198/27/mac/27) · [Microsoft Surface charging guidance](https://support.microsoft.com/en-us/surface/battery/surface-battery-won-t-charge-or-surface-won-t-run-on-battery)

## Safe external checks

1. Check the outlet with a device you know works, such as a lamp. If it does not work, try another working outlet. Do not open an outlet or use one that is hot, wet, loose, or visibly damaged. [Apple's outlet check](https://support.apple.com/en-us/102464) · [Microsoft Surface outlet check](https://support.microsoft.com/en-us/surface/battery/surface-battery-won-t-charge-or-surface-won-t-run-on-battery)
2. With dry hands, confirm that the charger connections are seated. Look over the adapter, cable, and plug for cuts, fraying, bending, or scorching. Do not use visibly damaged equipment or force a connector. [Apple Mac charging guidance](https://support.apple.com/en-euro/guide/mac-help/mh29198/27/mac/27)
3. Check that the adapter is suitable for the exact laptop model. A connector can fit but still provide too little power. If the laptop is safe to use, disconnect high-power accessories and close demanding apps while checking whether the battery status changes. [Apple adapter and power-draw guidance](https://support.apple.com/en-euro/guide/mac-help/mh29198/27/mac/27) · [Microsoft Surface charging checks](https://support.microsoft.com/en-us/surface/battery/surface-battery-won-t-charge-or-surface-won-t-run-on-battery)

## Apple MacBook only

Check Battery Health in macOS and inspect the charging port, cable, power adapter, and AC wall adapter. Stop using any damaged part. A Mac can use more power than a low-wattage adapter supplies, especially during high-performance work. Move it to a well-ventilated location: Apple says Mac laptops work best at 50° to 95° F (10° to 35° C) ambient temperatures. Check macOS and firmware updates. It can also be normal for battery-health features to pause charging before 100%; review Battery settings before treating that behavior as a fault. [Apple: If your Mac battery won't charge](https://support.apple.com/en-euro/guide/mac-help/mh29198/27/mac/27) · [Apple: If your Mac battery won't charge completely](https://support.apple.com/en-afri/guide/mac-help/mchlbfb7e12a/27/mac/27)

## Microsoft Surface only

Try another working outlet, reseat the cable connections, make sure the Surface Connect supply's USB port is empty, and disconnect high-power accessories. With Surface Connect, its connector LED should light when plugged into the Surface; if it stays off after checking the outlet and connection, the power supply may be the problem. To force a shutdown and restart, follow Microsoft's sequence and hold the power button for 20 seconds. [Microsoft: Surface battery won't charge](https://support.microsoft.com/en-us/surface/battery/surface-battery-won-t-charge-or-surface-won-t-run-on-battery) · [Microsoft: Surface power supply checks](https://support.microsoft.com/en-us/surface/battery/what-to-do-if-your-surface-power-supply-or-charger-doesn-t-work)

## HP notebook only

HP documents two different waits after its hard-reset steps. If the notebook still will not start, leave the AC adapter connected for 30 minutes before pressing the power button. If it starts but the battery will not charge, leave the adapter connected for 1 to 2 hours before continuing. HP also recommends Windows Update, restoring UEFI BIOS defaults, and running Battery Test in the HP app. Use HP's steps for your exact model; if this is a managed work computer, ask IT before changing BIOS settings. [HP: Notebook PCs — battery doesn't charge or power the laptop](https://support.hp.com/nz-en/document/ish_2190971-1693222-16)

## Lenovo ThinkPad only

Lenovo says charging may stop at 95% to 100% while connected to AC to preserve battery life. If the battery is in that range and Windows says “plugged in, not charging,” Lenovo describes that behavior as working as designed. Some Lenovo Vantage versions have a Battery Threshold option; check its setting for your model before treating the behavior as a fault. [Lenovo: Battery stops charging at 95% — ThinkPad](https://support.lenovo.com/uu/en/solutions/HT514263)

## Stop and arrange service

Stop after the safe, model-matched checks if charging does not resume, a battery is not detected, the charger indicator remains off, or a manufacturer diagnostic reports a failure. Do not disassemble the battery, laptop, or adapter, and do not keep testing damaged or unusually hot equipment. Contact the laptop maker or an authorized repair provider; for a work-owned device, contact workplace IT. Tell them the exact model, the battery message and percentage, and which external checks you tried. These checks do not identify a failed component.
`,
  sources: [
    {
      label: "Apple Support — If your Mac battery won't charge",
      url: 'https://support.apple.com/en-euro/guide/mac-help/mh29198/27/mac/27',
    },
    {
      label: "Apple Support — If your Mac battery won't charge completely",
      url: 'https://support.apple.com/en-afri/guide/mac-help/mchlbfb7e12a/27/mac/27',
    },
    {
      label: 'Apple Support — USB-C power adapter is not charging a Mac laptop',
      url: 'https://support.apple.com/en-us/102464',
    },
    {
      label: "Microsoft Support — Surface battery won't charge or Surface won't run on battery",
      url: 'https://support.microsoft.com/en-us/surface/battery/surface-battery-won-t-charge-or-surface-won-t-run-on-battery',
    },
    {
      label: "Microsoft Support — What to do if a Surface power supply or charger doesn't work",
      url: 'https://support.microsoft.com/en-us/surface/battery/what-to-do-if-your-surface-power-supply-or-charger-doesn-t-work',
    },
    {
      label: "HP Support — Notebook PCs: battery doesn't charge or power the laptop",
      url: 'https://support.hp.com/nz-en/document/ish_2190971-1693222-16',
    },
    {
      label: 'Lenovo Support — Battery stops charging at 95% for ThinkPad on Windows',
      url: 'https://support.lenovo.com/uu/en/solutions/HT514263',
    },
  ],
};
