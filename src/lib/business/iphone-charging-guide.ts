// @polsia:user-owned
import type { GuidePurchaseContent } from '@/lib/contracts/guide-purchase';

export const iphoneChargingGuideDraftId = 'iphone-wont-charge';

export const iphoneChargingGuide: GuidePurchaseContent = {
  slug: 'iphone-wont-charge',
  title: 'iPhone won’t charge? Try these safe checks',
  description:
    'A short, safe checklist for checking iPhone power, cable, and temperature issues, with model-aware restart steps and clear signs to stop and seek service.',
  audience: 'iPhone owners who want basic charging checks before contacting Apple Support.',
  body: `## Read this first

If the iPhone is swollen, smoking, smells burnt, unusually hot to touch, or visibly damaged, stop using and charging it. Disconnect power only if safe. Do not press, open, puncture, or repair the phone, battery, or charger. Contact Apple or an Apple Authorized Service Provider. A little warmth can be normal; follow Apple’s [temperature guidance](https://support.apple.com/en-us/118431) for a temperature warning. [Apple iPhone safety information](https://support.apple.com/guide/iphone/important-safety-information-iph301fc905/27/ios/27)

If the phone, cable end, or adapter is wet, or iPhone shows a liquid alert, unplug the cable from both the phone and power adapter. Do not reconnect until all are dry. Leave the phone in a dry place with airflow; wait at least 30 minutes before retrying, and allow up to 24 hours if the alert returns. Never use heat or compressed air, insert anything, or override the alert. If it keeps returning with a dry Apple accessory, stop and contact Apple. Follow [Apple’s liquid-alert guidance](https://support.apple.com/en-us/102643).

## Check the power path

1. With the phone and charging ends dry, visually inspect the cable and USB adapter for fraying, breaks, or bent parts. Do not use damaged equipment. Use a compatible cable for your iPhone’s Lightning or USB-C port. [Apple’s charging checks](https://support.apple.com/en-us/108805)
2. Connect the cable firmly to the phone, adapter, and a working wall outlet. Try another wall outlet and, if available, a different compatible undamaged cable and adapter. Do not force a connector that resists insertion. [Apple’s charging checks](https://support.apple.com/en-us/108805)
3. Look into the charging port with a light only. Do not insert a tool, toothpick, cotton swab, paper, or cleaner, and do not scrape the port. If debris appears packed in the port or the connector will not seat normally, stop and arrange service rather than trying to remove it. [Apple’s charging checks](https://support.apple.com/en-us/108805) and [Apple’s connector safety guidance](https://support.apple.com/en-us/102643)
4. Leave the connected iPhone charging for 30 minutes. If it remains off or shows a low-battery screen, follow the model-specific force-restart instructions below, then let it charge for another 30 minutes. [Apple’s charging checks](https://support.apple.com/en-us/108805)

## Force-restart only with your model’s buttons

Use these button sequences only if the phone is not swollen, unusually hot, wet, or visibly damaged. If the buttons or model do not match, use Apple’s instructions for the exact model instead.

- iPhone 8 or later, including iPhone SE (2nd generation or later): quickly press and release Volume Up, quickly press and release Volume Down, then hold the Side button until the Apple logo appears.
- iPhone 7 or iPhone 7 Plus: hold the Side (or Top) button and Volume Down together until the Apple logo appears.
- iPhone 6s or earlier, including iPhone SE (1st generation): hold the Side (or Top) button and Home button together until the Apple logo appears.

These model groups and steps follow [Apple’s charging instructions](https://support.apple.com/en-us/108805). Stop if a button is damaged or the phone becomes unusually hot.

## If iPhone reports liquid

Keep the cable disconnected until the phone, cable ends, and accessory are completely dry. Apple says to leave the iPhone in a dry place with airflow; after at least 30 minutes you can try again, and it may take up to 24 hours to dry fully. Do not use external heat or compressed air, put the phone in rice, or put anything into the connector. If the alert keeps returning with a dry, undamaged Apple cable or accessory, contact Apple for service. Follow [Apple’s full liquid-detection guidance](https://support.apple.com/en-us/102643).

## If charging is on hold

A temperature warning or “Charging On Hold” can pause wired or wireless charging. Move the iPhone out of direct sun or a hot car and let it return to a normal room temperature; do not use an external heat source. If the iPhone is unusually hot to touch, stop charging and get help rather than retrying. See [Apple’s temperature guidance](https://support.apple.com/en-us/118431).

## When to stop and get service

Do not continue checks if the iPhone or battery looks swollen, the phone is unusually hot, smoking, smells burnt, has liquid or impact damage, or the cable or adapter is damaged. Do not open the iPhone, attempt a battery replacement, repair a charger, force a connector, or put tools or cleaners into the port. If the safe checks above do not restore charging after the two 30-minute waits, contact [Apple Support](https://support.apple.com/iphone/repair) or an Apple Authorized Service Provider. A trained technician should handle iPhone battery service. [Apple iPhone safety information](https://support.apple.com/guide/iphone/important-safety-information-iph301fc905/27/ios/27)
`,
  sources: [
    {
      label: 'Apple Support: If your iPhone or iPod touch won’t charge',
      url: 'https://support.apple.com/en-us/108805',
    },
    {
      label: 'Apple Support: If you see a liquid-detection alert on your iPhone',
      url: 'https://support.apple.com/en-us/102643',
    },
    {
      label: 'Apple Support: If your iPhone or iPad gets too hot or too cold',
      url: 'https://support.apple.com/en-us/118431',
    },
    {
      label: 'Apple Support: Important safety information for iPhone',
      url: 'https://support.apple.com/guide/iphone/important-safety-information-iph301fc905/27/ios/27',
    },
    {
      label: 'Apple: iPhone battery service and repair',
      url: 'https://support.apple.com/iphone/repair/battery-replacement',
    },
  ],
};
