// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const externalMonitorGuideDraftId = 'byteharbor-external-monitor-not-detected';

export const externalMonitorGuide: PublishedGuideInput = {
  slug: 'external-monitor-not-detected',
  title: 'External monitor not detected? Safe checks for Windows and macOS',
  description:
    'Safe Windows and macOS checks when your computer does not detect an external monitor, with clear cues for when to stop and get help.',
  audience: 'US individuals and small businesses.',
  body: `## Start with the simple checks

These steps are for people and small businesses whose Windows computer or Mac does not detect an external monitor. ByteHarbor offers IT consulting and DIY troubleshooting tips; start with these safe checks before requesting help. Begin with power, cables, and ports before changing software or settings. Make one check at a time. Keep a short note of what you tried and whether the monitor appeared; that record can help if you need support.

> Stop if you find visible damage or a loose port. Do not force a connector or keep moving a damaged cable.

### 1. Confirm the monitor has power

Turn the monitor on and check that its power indicator is lit. If it has a separate power cable, make sure it is seated and check the monitor's own power control. If there is still no power indicator after checking power, stop here and contact the monitor maker or a qualified repair professional.

### 2. Check both ends of the video connection

Check that the video cable is firmly seated in the monitor and the computer. Make sure it is connected to the monitor's video input and a video output on the computer, rather than a port that only looks similar. Do not force the plug.

### 3. Confirm the cable and adapter fit your computer

Identify your computer model and the ports it supports. Check that the cable carries video and that any adapter is suitable for that model and the monitor. If this is a work computer or you are unsure which connection to use, ask workplace IT or check support information from the computer maker before buying or changing adapters. Connector shape alone does not confirm compatibility.

## Windows checks

Try these in order, recording the result of each one. If the computer is managed by your workplace, check with IT before disconnecting equipment that your work setup requires.

### 1. Disconnect accessories

Disconnect docks, dongles, adapters, and other accessories between the computer and monitor, then connect the monitor directly using a cable and port that fit the computer. If a direct connection is not available, note which accessories remain in the connection path.

### 2. Select Extend

Press the Windows logo key + P, then select **Extend**. Check whether the external monitor is detected.

### 3. Try another available video output

If the computer has another video output port, try it with the monitor. Available port types may include HDMI, VGA, DVI, or DisplayPort. Use a port and cable that fit your computer and monitor; do not force a plug or use an adapter whose compatibility you have not checked.

If the monitor appears on another port, that result may point to a difference in the original port or connection path, but it does not identify a cause by itself.

### 4. Try another compatible cable

If you have a cable that is known to work with both devices, try it once. Record whether detection changes. Do not use a cable with bent connectors, fraying, or other visible damage.

### 5. Check the monitor with another computer

If available, connect the monitor to another computer with a compatible cable. If it works there, the result may help narrow attention to the first computer or its connection path; it is not a definitive diagnosis. If it still fails with another computer and cable, stop and contact the monitor maker or a qualified repair professional.

### 6. Try the Windows graphics reset

As a low-risk reset, press the Windows logo key + Ctrl + Shift + B once. Then check whether the display is detected. If the monitor still does not appear after these safe checks, stop and contact the computer maker, workplace IT, or a qualified repair professional as appropriate.

## macOS checks

Try these in order and note whether detection changes.

### 1. Check power, cable, and model compatibility

Confirm that the display is on and that its power indicator is lit. Check that the cable is securely connected to the correct port on the Mac and the display. Verify that the cable and any needed adapter suit your Mac model. Also check the number of external displays your particular Mac model supports; support can vary by model.

### 2. Unplug and reconnect the display

Unplug the display cable from the Mac, then reconnect it securely. Check whether the Mac detects the display.

### 3. Ask macOS to detect displays

Open **System Settings > Displays**. Hold the Option key to reveal **Detect Displays**, then select it. Check whether the monitor appears.

If it remains undetected after these safe checks, stop and contact Apple Support, workplace IT, or a qualified repair professional as appropriate. These checks do not establish which component, if any, has failed.

## Stop and get help safely

Stop troubleshooting if any of these apply:

- The monitor still has no power indicator after you have checked its power.
- You see bent pins, corrosion, a loose port, or a damaged, bent, or frayed cable. Do not keep testing or force the connection.
- The monitor still fails when tested with another computer and a compatible cable.
- The monitor is not detected after the safe checks for your operating system above.

Choose support based on what failed: contact the monitor maker about the display, the computer maker about the computer, workplace IT for a work-managed setup, or a qualified repair professional if inspection or repair is needed. These results are clues to share, not a diagnosis.

Unsolicited remote access, opening the computer, disabling security protections, and unfamiliar “driver repair” software are red flags. End a suspicious or pressuring contact. Use a support channel you independently know, such as a manufacturer site you navigate to yourself or your workplace's normal IT contact. Never share passwords or sign-in codes with an unsolicited support contact.

## Official sources

The steps above follow the supplied Microsoft and Apple support guidance. Model-specific cable, adapter, display-count, and repair questions can depend on your exact equipment, so confirm those details with its maker or workplace IT.
`,
  sources: [
    {
      label: 'Microsoft Support — Troubleshoot external monitor connections in Windows',
      url: 'https://support.microsoft.com/en-us/windows/hardware/display-graphics/troubleshoot-external-monitor-connections-in-windows',
    },
    {
      label: 'Apple Support — Use external displays with your Mac',
      url: 'https://support.apple.com/guide/mac-help/use-external-displays-mchl7c7ebe08/12.0/mac/12.0',
    },
  ],
};
