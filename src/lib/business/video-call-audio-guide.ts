// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const videoCallAudioGuideDraftId = 'byteharbor-video-call-audio-troubleshooting';

export const videoCallAudioGuide: PublishedGuideInput = {
  slug: 'video-call-audio-troubleshooting',
  title: 'Video Call Audio Troubleshooting',
  description: 'Safe checks when you cannot hear a video call or others cannot hear you.',
  audience: 'US individuals and small businesses',
  body: `## Start by separating output from input

- Speaker or output settings control what you hear. Check your device volume, selected speaker, headphones, or other connected audio device.
- Microphone or input settings control what other people hear from you. Check the selected microphone, meeting mute, and microphone permissions separately.
- A microphone test checks the input path; it does not prove that your speaker or output path works.

> These steps use reversible device, app, and permission settings. Stop if a check asks you to make a risky system change or share account information.

## I cannot hear others

### Check speaker and output

- Turn up your device's volume and confirm that the call is using the speaker or headphones you intend to hear through. If the meeting app offers an audio output choice, select that same device there.
- If you use Bluetooth audio, turn Bluetooth on and confirm that your intended headphones or speaker are the connected device. Then check the meeting app's selected speaker again.
- Leave the call and rejoin once after checking the output device. This can refresh the meeting's audio connection.

### Platform checks

- Google Meet on iPhone or iPad: Google Meet Help says Companion mode leaves the microphone and speaker unavailable. If you joined in Companion mode, leave and rejoin the meeting in its regular call mode. This source is specific to iPhone and iPad.
- Microsoft Teams for personal use on desktop: open Settings > Devices > Audio Settings and choose the primary speaker. Menu labels can vary by app version. These instructions are for Teams personal use on desktop.
- Zoom Workplace desktop app: in Audio settings, choose the intended speaker, play its test tone when Test speaker is available, and adjust Output volume. The separate microphone test and Input volume slider check microphone input; they are not speaker tests.

## Others cannot hear me

### Check microphone and input

- Check that you are not muted in the meeting. Select the microphone you intend to use in the meeting's audio settings and your device's input settings, if both are available.
- If you use a Bluetooth microphone or headset, turn Bluetooth on and confirm the intended headset is connected. Recheck that the meeting selected its microphone rather than a different input.
- On Google Meet for iPhone or iPad, leave and rejoin in regular call mode if you joined in Companion mode; Google Meet Help says Companion mode leaves the microphone and speaker unavailable.

### Zoom Workplace desktop app

- Open Zoom's audio settings and use its microphone test: record the test audio and play it back to check whether the selected microphone captures sound. This tests microphone input, not speaker output.
- Adjust the microphone input-volume slider if your recording is too quiet. Automatic microphone volume adjustment can help keep levels consistent; if your voice fades in and out, try turning automatic adjustment off and set the input level manually.

### Microsoft Teams personal use on desktop

- Outside a meeting, open Settings > Devices > Audio Settings, choose the primary microphone, and check Automatically adjust mic sensitivity and noise suppression. In a meeting, use More > Audio settings to check the primary audio device and noise suppression; also check mute and the selected microphone.
- These instructions are for Microsoft Teams personal use on desktop; labels can change between versions.

### Chrome on a computer

- Check the microphone permission for the specific video-call site in Chrome's site settings. If that expected site is blocked, allow microphone access for it. Do not grant permission to an unfamiliar site.
- Separately check that your operating system allows microphone access for the browser or meeting app. The operating-system control is separate from Chrome's site permission.
- If you changed a permission, return to the call and rejoin so the app can retry microphone access.

## Audio drops or is intermittent

### Check the connection first

- Is your Wi-Fi stable? Can you open websites and stream video without buffering? If the connection appears broadly unstable, stop platform troubleshooting and contact your workplace IT team or internet service provider.

### Check for audio-device switching

- Confirm the selected speaker and microphone are still the devices you intend to use. With Bluetooth audio, check that Bluetooth is on and that the correct headset or speaker remains connected.
- Check meeting mute, then leave and rejoin once. On Google Meet for iPhone or iPad, also leave Companion mode and rejoin in regular call mode if you joined that way.

### Adjust the app's microphone input

- Zoom Workplace desktop app: run the microphone test and check its input slider. If the microphone level fades, try disabling automatic microphone volume adjustment and set the level manually. This is an input check, not a speaker test.
- Microsoft Teams personal use on desktop: check Automatically adjust mic sensitivity and noise suppression under Settings > Devices > Audio Settings. If available, adjust microphone sensitivity if it is reacting inconsistently.

## Stop and get help safely

> Do not share passwords or sign-in codes, enter credentials into unfamiliar prompts or support chats, accept unsolicited remote access, edit the Windows registry or a macOS plist, delete system files, install drivers, or disable security features. Stop before making any of these changes.

For a risky request or change, use a support channel you already know is official or contact your workplace IT team. If a tech-support offer seems suspicious or arrives unsolicited, do not follow its instructions or grant access; you can report the offer at [reportfraud.ftc.gov](https://reportfraud.ftc.gov/).

If the Wi-Fi, websites, and video streaming appear stable but call audio still fails after these safe checks, contact the platform's official support, your workplace IT team, or the device maker. Tell them which input or output checks you tried, but never send passwords or sign-in codes.`,
  sources: [
    {
      label: 'Google Meet Help — Fix audio issues in Google Meet - iPhone & iPad',
      url: 'https://support.google.com/meet/answer/10620276?co=GENIE.Platform%3DiOS',
    },
    {
      label: 'Zoom Support — Changing settings in the Zoom Workplace desktop and mobile app',
      url: 'https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060612',
    },
    {
      label: 'Microsoft Support — Manage your device settings in Microsoft Teams for personal use',
      url: 'https://support.microsoft.com/en-us/teams/personal/get-started/manage-your-device-settings-in-microsoft-teams-personal',
    },
    {
      label: 'Chrome Help — Use your camera and microphone in Chrome - Computer',
      url: 'https://support.google.com/chrome/answer/2693767',
    },
  ],
};
