// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const macbookKeyboardTrackpadGuideDraftId =
  'byteharbor-macbook-keyboard-trackpad-not-responding';

export const macbookKeyboardTrackpadGuide: PublishedGuideInput = {
  slug: 'macbook-keyboard-trackpad-not-responding',
  title: 'MacBook Keyboard or Trackpad Not Responding? Safe Checks',
  description:
    'Safe, reversible checks for an unresponsive MacBook keyboard or trackpad, with clear stopping points and service guidance.',
  audience:
    'U.S. individuals and small businesses dealing with an unresponsive MacBook keyboard or trackpad.',
  body: `## Stop first: damage or danger signs

If you see smoke, battery swelling, unusual heat, liquid damage, or other physical damage, stop using the MacBook and do not continue these checks. If it is smoking, move away and do not handle it. Do not open or disassemble the computer, force a key or the trackpad, apply liquid, use Terminal or third-party repair tools, or try a reset that could erase data.

If this is a business-managed Mac, contact your IT administrator before changing any setting that may be managed.

## Check the built-in trackpad

1. Move the pointer using one finger on the built-in trackpad. Two or more fingers are used for gestures such as scrolling, not pointer movement.
2. If the pointer still does not move and the MacBook is cool, dry, and undamaged, connect its power adapter to a working outlet. A low-battery alert may not be visible while the trackpad is unavailable.

## Check the built-in keyboard

1. If the built-in keyboard does not respond, connect the MacBook to power if it is safe to do so; a low-battery alert may be hidden. If you can use a separate keyboard, try it once to see whether the Mac is accepting input.
2. If key presses are delayed, open Apple menu > System Settings > Accessibility > Keyboard and check Slow Keys. When Slow Keys is on, a key must be held longer before it is recognized. Turn it off only if you did not intend to use it and the setting is not managed by your organization.
3. If keyboard keys seem to control the pointer or type unexpectedly, open System Settings > Accessibility > Pointer Control and check Mouse Keys. Turn it off only if it was enabled unintentionally and your organization does not manage the setting. Menu names may differ on older macOS versions.

## Check a connected keyboard separately

These checks are for an external keyboard; they do not test the MacBook's built-in keyboard.

- For a wireless keyboard, check that it is turned on and charged. Confirm Bluetooth is on, then disconnect and reconnect the keyboard using macOS Bluetooth settings.
- For a wired keyboard, disconnect and reconnect its cable, making sure the connector is fully inserted. If possible, try another port. Do not force a connector.
- If the external keyboard works but the built-in keyboard still does not, or if the external keyboard fails after these checks, stop and seek service for the affected device.

## When to get help

Stop and arrange service if there is physical or liquid damage, swelling, unusual heat, smoke, or if the keyboard or trackpad still fails after the safe checks above. Do not keep repeating tests when a problem continues. On a business-managed Mac, contact your IT administrator. Other readers can contact Apple Support or an Apple Authorized Service Provider. Keep the model name and a short description of what stopped responding ready for support.
`,
  sources: [
    {
      label: 'Apple Support — If your Mac doesn’t respond to key presses',
      url: 'https://support.apple.com/en-tm/guide/mac-help/-mchlp1240/mac',
    },
    {
      label: 'Apple Support — If the pointer doesn’t move when using the trackpad with Mac',
      url: 'https://support.apple.com/en-euro/guide/mac-help/mchlp2857/27/mac/27',
    },
    {
      label: 'Apple Support — How to clean your Apple products',
      url: 'https://support.apple.com/en-us/103258',
    },
    {
      label: 'Apple Support — Service and repair for Mac laptops',
      url: 'https://support.apple.com/mac-laptops/repair',
    },
  ],
};
