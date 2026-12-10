// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const macbookCameraGuideDraftId = 'byteharbor-macbook-camera-not-working';

export const macbookCameraGuide: PublishedGuideInput = {
  slug: 'macbook-camera-not-working',
  title: 'MacBook Camera Not Working: Safe Checks',
  description:
    'Tell an app or browser permission problem from a built-in camera issue, then try safe checks and know when to seek service.',
  audience: 'U.S. individuals and small businesses',
  body: `## Who this guide is for

Use these checks when your MacBook's built-in camera will not start, is missing from an app, or shows a black image. The steps use ordinary app and macOS settings. Menu names can vary by macOS version.

If this is a managed small-business Mac, contact your IT administrator before changing privacy settings, Screen Time restrictions, or software. Your organization may control them.

## Start with a quick, safe check

1. Save your work. Quit video-call apps and close browser tabs that may be using the camera, then try one app at a time. The green camera indicator light should be on while the camera is active and turn off after camera-using apps are closed.
2. Check that nothing is covering the camera. If you use a privacy cover, open the display and remove it gently before testing. Do not close the MacBook with a camera cover installed; Apple warns that a cover can damage the display or interfere with sensors.
3. Open Apple's Photo Booth or FaceTime and test the built-in camera. These apps normally have built-in camera access. If the camera works there but not in one meeting app or browser, the built-in camera is working and the problem is more likely specific to that app, website, or its selected camera. If it fails in both, continue with the macOS-wide checks below.

## Check the app and browser first

- In the affected video-call app, open its video or camera settings and select the MacBook's built-in camera if another camera is selected. Quit and reopen the app after changing the selection.
- If you are using a website in Safari, choose Safari > Settings > Websites > Camera. Find the site and check its setting. Allow camera access only for a site you trust; then reload that page and respond to its permission prompt. For another browser, use that browser's own site-permission controls for the specific trusted site.
- If the camera works in Photo Booth or FaceTime but not in the browser, check both the browser's site permission and macOS app permission. A website permission cannot override a macOS setting that blocks the browser.

## Check macOS camera permission

1. Choose Apple menu > System Settings > Privacy & Security > Camera. On older macOS versions, open System Preferences > Security & Privacy > Privacy > Camera.
2. Turn on access for the specific app you want to use. Only apps that have requested camera access may appear in this list. If the app is missing, open it and try its camera feature so macOS can ask for permission.
3. Quit and reopen the app if macOS asks you to, then test again. Do not grant access to an app you do not recognize or trust.

## Check Screen Time and restart

- If Screen Time is in use, open System Settings > Screen Time > Content & Privacy and check that Camera is allowed under App Restrictions (or Apps). Also check App Limits for the affected app. Labels may differ by macOS version.
- Quit the affected app and open it again. If the built-in camera still does not work across apps, restart the Mac and test once more.
- Check for available macOS updates in System Settings > General > Software Update. Save your work and follow Apple's on-screen instructions; do not interrupt an update that is already installing.

## Stop and get help

Stop these checks and seek help if the camera indicator light flashes green, the camera still fails in multiple apps after these steps, the MacBook has physical or liquid damage, or a suggested fix asks you to use Terminal, remove a management profile, disable security protections, force a part, or open the computer. Do not open or disassemble the MacBook, and do not install third-party camera repair or driver tools.

If the MacBook is managed by a small business, contact its IT administrator, especially when a permission is unavailable or managed. Otherwise, contact Apple Support or an Apple Authorized Service Provider if the built-in camera still does not work. Before contacting support, note your Mac model, macOS version, affected app and version, and the exact message you see. Apple's camera indicator and service guidance is linked below.

`,
  sources: [
    {
      label: 'Apple Support — If the built-in camera isn’t working on your Mac',
      url: 'https://support.apple.com/en-us/102437',
    },
    {
      label: 'Apple Support — If FaceTime isn’t working on your Mac',
      url: 'https://support.apple.com/en-us/102203',
    },
    {
      label: 'Apple Support — Change Websites settings in Safari on Mac',
      url: 'https://support.apple.com/en-kz/guide/safari/ibrwe2159f50/mac',
    },
    {
      label: 'Apple Support — Don’t close your MacBook with a camera cover installed',
      url: 'https://support.apple.com/en-us/102177',
    },
  ],
};
