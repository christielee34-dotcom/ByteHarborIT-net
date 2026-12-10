import { describe, expect, it } from 'vitest';
import { routerFirmwareGuide, routerFirmwareGuideDraftId } from '@/lib/business/router-firmware-guide';

const officialSources = [
  'https://www.tp-link.com/us/support/faq/2571/',
  'https://www.cisco.com/c/en/us/support/docs/smb/routers/cisco-rv-series-small-business-routers/smb5831-web-interface-not-responding-after-firmware-upgrade-to-versi.html',
  'https://www.cisco.com/c/en/us/support/docs/field-notices/705/fn70586.html',
  'https://kb.netgear.com/000059633/How-do-I-upload-firmware-to-my-NETGEAR-router-using-a-TFTP-client-on-Microsoft-Windows?article=000059633',
  'https://rog.asus.com/support/faq/1030642/',
  'https://support.linksys.com/kb/article/622-en/?section_id=161',
  'https://www.ftc.gov/business-guidance/blog/2016/02/asus-case-suggests-6-things-watch-internet-of-things',
  'https://www.ftc.gov/system/files/documents/cases/160222asuscmpt.pdf',
];
const verifiedFtcSummaryUrl =
  'https://www.ftc.gov/business-guidance/blog/2016/02/asus-case-suggests-6-things-watch-internet-things';

describe('router firmware troubleshooting guide', () => {
  it('contains the completed, sourced U.S. research brief in the saved guide draft', () => {
    expect(routerFirmwareGuideDraftId).toBe('byteharbor-router-firmware-troubleshooting');
    expect(routerFirmwareGuide).toMatchObject({
      slug: 'router-firmware-help',
      title: 'Router Firmware Update Troubleshooting',
      description:
        'Safe, model-aware checks for router firmware updates, plus clear signs to stop and ask for help.',
      audience: 'U.S. individuals and small businesses',
    });
    expect(routerFirmwareGuide.body).toContain('## Safe checks before an update');
    expect(routerFirmwareGuide.body).toContain('Pause before starting');
    expect(routerFirmwareGuide.body).toContain('## Stop and get help');
    for (const source of officialSources) {
      expect(routerFirmwareGuide.body).toContain(source);
      expect(routerFirmwareGuide.sources.map(({ url }) => url)).toContain(source);
    }
    expect(routerFirmwareGuide.body).toContain(verifiedFtcSummaryUrl);
    expect(routerFirmwareGuide.sources.map(({ url }) => url)).toContain(verifiedFtcSummaryUrl);
  });

  it('gives readers model, revision, region, official firmware, backup, prerequisites, and interruption checks', () => {
    const { body } = routerFirmwareGuide;
    expect(body).toContain('model name, hardware revision, and region');
    expect(body).toContain('manufacturer’s official support site');
    expect(body).toContain('Do not install unofficial, custom, or beta files');
    expect(body).toContain('Back up the router configuration');
    expect(body).toContain('required power adapter or power conditions');
    expect(body).toContain('whether the update needs internet access');
    expect(body).toContain('direct Ethernet connection');
    expect(body).toContain('actively installing or rebooting');
    expect(body).toContain('or safe next step is uncertain');
  });

  it('presents the safe pre-update checks in order', () => {
    const { body } = routerFirmwareGuide;
    const orderedChecks = [
      '1. Read the model name, hardware revision, and region',
      '2. Use firmware supplied by the router manufacturer',
      '3. Back up the router configuration',
      '4. Read the exact model’s update instructions before starting',
      '5. Once the router indicates that an update is actively installing or rebooting',
    ].map((check) => body.indexOf(check));

    expect(orderedChecks.every((index) => index >= 0)).toBe(true);
    expect(orderedChecks).toEqual([...orderedChecks].sort((left, right) => left - right));
  });

  it('keeps TP-Link online, manual-file, stuck-bar, and DNS advice within the cited procedure', () => {
    const { body } = routerFirmwareGuide;
    expect(body).toContain('active internet connection and TP-Link Cloud compatibility');
    expect(body).toContain('purchase region');
    expect(body).toContain('exact model, hardware version, and regional version');
    expect(body).toContain('extract the download, and use the .bin firmware file');
    expect(body).toContain('wait up to five minutes before acting');
    expect(body).toContain('Do not refresh while an update may still be active or when you are unsure');
    expect(body).toContain('Only after a TP-Link online update fails');
    expect(body).toContain('record the original DNS values so you can restore them');
  });

  it('limits the Cisco RV34x upgrade sequence and remote-management direction to the cited case', () => {
    const { body } = routerFirmwareGuide;
    const sequence = [
      'from firmware 1.0.0.33',
      'back up the configuration',
      'upgrade first to 1.0.01.17',
      'reconnect to the interface',
      'save the running configuration to the startup configuration and apply it',
      'then upgrade to 1.0.01.18',
    ];
    let previousIndex = -1;
    for (const phrase of sequence) {
      const index = body.indexOf(phrase);
      expect(index).toBeGreaterThan(previousIndex);
      previousIndex = index;
    }
    expect(body).toContain('Do not enable it as a general workaround');
    expect(body).toContain('only if Cisco support or the network administrator responsible for that router directs you to do so');
    expect(body).toContain('interface remains unresponsive');
  });

  it('keeps manufacturer recovery steps narrowly tied to each documented device and situation', () => {
    const { body } = routerFirmwareGuide;
    expect(body).toContain('exact router call for it');
    expect(body).toContain('firmware file may use the .img or .chk format');
    expect(body).toContain('direct Ethernet connection');
    expect(body).toContain('static IP address on the computer');
    expect(body).toContain('only that model’s firmware, its listed Firmware Restoration utility');
    expect(body).toContain('documented Rescue Mode light pattern and button sequence');
    expect(body).toContain('RT-AC68U example');
    expect(body).toContain('power indicator slowly flashes');
    expect(body).toContain('firmware for the exact router model');
    expect(body).toContain('Do not unplug, power off, refresh, or close the browser during the update');
    expect(body).toContain('child node has not yet joined the EasyMesh network');
    expect(body).toContain('complete its initial setup wizard first');
    expect(body).toContain('factory-reset that child node and add it back');
    expect(body).toContain('Do not factory-reset a router as a general firmware troubleshooting step');
  });

  it('qualifies FTC security examples and routes every listed escalation cue to help', () => {
    const { body } = routerFirmwareGuide;
    expect(body).toContain('allegations and reported harms in the ASUS case');
    expect(body).toContain('not a claim that every router or firmware update has those outcomes');
    expect(body).toContain('Warranty and support consequences depend on the manufacturer and product terms');
    expect(body).toContain('An ASUS power light is abnormal');
    expect(body).toContain('A TP-Link progress bar remains stuck after the five-minute wait');
    expect(body).toContain('A Cisco RV34x interface remains unresponsive');
    expect(body).toContain('continuously rebooting, suspended, reporting a mount boot-package problem, or entering ROMMON');
    expect(body).toContain('Cisco ASR920 routers upgrading to IOS XE 17.3.1 from consolidated-binary mode');
    expect(body).toContain('Console, boot-variable, reload, package, and ROMMON procedures are for the responsible network administrator or Cisco support, not general consumer DIY');
    expect(body).toContain('suspect someone changed router settings without authorization');
    expect(body).toContain('exact manufacturer recovery procedure has failed');
  });

  it('preserves the founder offer, help-request path, and safe support-message instructions', () => {
    expect(routerFirmwareGuide.body).toContain('router model, hardware revision, current firmware version if known');
    expect(routerFirmwareGuide.body).toContain('the update file’s official source, and what you observed');
    expect(routerFirmwareGuide.body).toContain('Do not send anyone your router password, Wi-Fi password, or sign-in codes through an unsolicited support message');
    expect(routerFirmwareGuide.body).toContain('ByteHarbor offers IT Consulting and DIY troubleshooting tips.');
    expect(routerFirmwareGuide.body).toContain('[Request router or firmware help](/request)');
  });
});
