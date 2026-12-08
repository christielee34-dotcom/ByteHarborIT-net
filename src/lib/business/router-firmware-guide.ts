// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const routerFirmwareGuideDraftId = 'byteharbor-router-firmware-troubleshooting';

export const routerFirmwareGuide: PublishedGuideInput = {
  slug: 'router-firmware-help',
  title: 'Router Firmware Update Troubleshooting',
  description:
    'Safe, model-aware checks for router firmware updates, plus clear signs to stop and ask for help.',
  audience: 'U.S. individuals and small businesses',
  body: `## Who this guide is for

This guide is for U.S. individuals and small businesses dealing with a router firmware update that will not start, appears stuck, or leaves the router difficult to reach. It covers firmware-update problems specifically; ByteHarbor’s general Wi-Fi guide is for ordinary connection problems.

## Safe checks before an update

1. Read the model name, hardware revision, and region from the router label or its settings. Match all of them to the firmware and instructions on the manufacturer’s official support site for the place the router was purchased. File names and similar model names are not enough to confirm a match.
2. Use firmware supplied by the router manufacturer for that exact model and revision. Do not install unofficial, custom, or beta files as a troubleshooting shortcut.
3. Back up the router configuration using the manufacturer’s instructions. Keep the backup somewhere separate from the router so it remains available if the router becomes unreachable.
4. Read the exact model’s update instructions before starting. Confirm its required power adapter or power conditions, whether the update needs internet access, and whether it calls for a direct Ethernet connection or another connection method. These requirements vary by model and update method.
5. Once the router indicates that an update is actively installing or rebooting, do not turn it off, unplug it, close the update browser, or disconnect a required connection. Wait for the manufacturer’s stated completion. If a manufacturer gives a specific stuck-update procedure, follow that only for the matching model and situation.

> Pause before starting if the model, hardware revision, region, firmware source, or safe next step is uncertain. Use the manufacturer’s official support channel, your ISP or network administrator, or a qualified IT professional to confirm it.

## TP-Link: online updates, manual files, and a stuck bar

[TP-Link’s update-failure guidance](https://www.tp-link.com/us/support/faq/2571/) says online firmware updates require both an active internet connection and TP-Link Cloud compatibility. A router that does not support TP-Link Cloud cannot use that online update method.

For a manual update, TP-Link says to download the file from its official site for the router’s purchase region, check the exact model, hardware version, and regional version (such as US or EU), extract the download, and use the .bin firmware file. Do not upload the compressed ZIP file or a file for a similar model.

If a TP-Link progress bar appears stuck, the cited TP-Link article says to wait up to five minutes before acting. It then suggests refreshing the page and retrying the upgrade, or using Firefox, Microsoft Edge, or Chrome. Follow that only when the exact model’s instructions support it and you can tell the update is no longer active. Do not refresh while an update may still be active or when you are unsure; contact TP-Link support instead.

Only after a TP-Link online update fails, TP-Link lists manually assigning a WAN/Internet DNS server such as 8.8.8.8 or 1.1.1.1 as a possible troubleshooting step. This is not a pre-update requirement or general router setting. Check the instructions for your exact model, record the original DNS values so you can restore them, and ask TP-Link or your network administrator if you are unsure.

## Cisco RV34x: one version-specific upgrade path

[Cisco’s RV34x field notice](https://www.cisco.com/c/en/us/support/docs/smb/routers/cisco-rv-series-small-business-routers/smb5831-web-interface-not-responding-after-firmware-upgrade-to-versi.html) describes a specific issue: upgrading directly from firmware 1.0.0.33 to 1.0.01.18 may leave the web interface unresponsive. Cisco’s documented path for that starting version is to back up the configuration, upgrade first to 1.0.01.17, reconnect to the interface, save the running configuration to the startup configuration and apply it, then upgrade to 1.0.01.18. This version sequence is for the cited RV34x case; check Cisco’s current instructions for the exact model before acting.

Cisco’s article also mentions temporarily enabling remote web management in case LAN access fails. That exposes router administration for remote access. Do not enable it as a general workaround; use it only if Cisco support or the network administrator responsible for that router directs you to do so.

If the RV34x interface remains unresponsive after the documented version path, stop and contact Cisco support or the responsible network administrator. Do not repeatedly reset or attempt unrelated recovery steps.

## NETGEAR: treat TFTP as exact-model recovery

NETGEAR’s [Windows TFTP recovery instructions](https://kb.netgear.com/000059633/How-do-I-upload-firmware-to-my-NETGEAR-router-using-a-TFTP-client-on-Microsoft-Windows?article=000059633) say the extracted firmware file may use the .img or .chk format. That recovery article calls for a direct Ethernet connection between the computer and router and a static IP address on the computer. Those are steps in that specific NETGEAR recovery procedure, not general setup advice for every router or every update.

Use TFTP only when NETGEAR’s official instructions for your exact router call for it. NETGEAR notes that TFTP requires more networking and computer knowledge and advises contacting its support team if any step is unclear. Do not transfer those instructions to another model or manufacturer.

## ASUS: an abnormal power light and Rescue Mode

ASUS identifies an abnormally flashing power light as a reason to use its model-specific Rescue Mode guidance. Light meanings and recovery support vary by router, so confirm the exact model’s official ASUS support page before continuing. Use only that model’s firmware, its listed Firmware Restoration utility, and its documented Rescue Mode light pattern and button sequence.

In ASUS’s [power LED troubleshooting procedure](https://rog.asus.com/support/faq/1030642/), the RT-AC68U example enters Rescue Mode by holding Reset while reconnecting power and keeping Reset pressed until the power indicator slowly flashes. That is the cited model’s example, not a universal ASUS sequence. The procedure uses its unzipped model firmware with ASUS Firmware Restoration; afterward, ASUS directs Windows users to restore TCP/IPv4 settings to their original defaults. Do not use a firmware file, utility, light pattern, or button sequence for a different model.

If the light does not match the exact model’s Rescue Mode instructions, or Firmware Restoration does not resolve the issue, stop and contact ASUS support or a qualified IT professional.

## Linksys: exact firmware and one EasyMesh child-node case

Linksys says to use firmware for the exact router model and extract a ZIP before upload. Do not unplug, power off, refresh, or close the browser during the update. Follow the [Linksys manual-update instructions](https://support.linksys.com/kb/article/622-en/?section_id=161) for the matching model and node type.

There is a narrow EasyMesh exception in that same Linksys guide: if a child node has not yet joined the EasyMesh network, complete its initial setup wizard first, even if there is no internet connection; update it; then factory-reset that child node and add it back to the EasyMesh network. The reset applies only to this documented, not-yet-joined child-node case. Do not factory-reset a router as a general firmware troubleshooting step.

## Security: use official firmware and check unexpected changes

The FTC’s [ASUS router case summary](https://www.ftc.gov/business-guidance/blog/2016/02/asus-case-suggests-6-things-watch-internet-of-things) describes attackers exploiting router weaknesses to change security settings without the owner’s knowledge, including disabling a firewall, allowing unauthenticated access to storage, or redirecting web traffic to malicious sites. The FTC’s [indexed version of the case summary](https://www.ftc.gov/business-guidance/blog/2016/02/asus-case-suggests-6-things-watch-internet-things) uses the same official case account. In its [complaint](https://www.ftc.gov/system/files/documents/cases/160222asuscmpt.pdf), the FTC alleged that attackers could obtain router login credentials; when remote management was enabled, those credentials could expose the admin account. The complaint says the ASUS vulnerabilities put other local-network devices at risk and could redirect someone seeking a legitimate financial site to a fraudulent one. It also recounts a consumer report of USB-stored login and financial information being used for fraudulent charges. These were allegations and reported harms in the ASUS case, not a claim that every router or firmware update has those outcomes.

For DIY updates, stick to official manufacturer firmware for the exact model and region. Avoid unofficial, custom, or beta firmware files. Warranty and support consequences depend on the manufacturer and product terms; check the applicable policy rather than assuming a specific outcome.

## Stop and get help

Stop the update or recovery attempt and contact the manufacturer, your ISP or network administrator, or a qualified IT professional when:

- An ASUS power light is abnormal and the exact model’s Rescue Mode steps are unclear or do not work.
- A TP-Link progress bar remains stuck after the five-minute wait, or the router may still be installing an update.
- A Cisco RV34x interface remains unresponsive after the version-specific path above.
- A business or enterprise router is continuously rebooting, suspended, reporting a mount boot-package problem, or entering ROMMON. This includes Cisco ASR920 routers upgrading to IOS XE 17.3.1 from consolidated-binary mode. Cisco’s [Field Notice 70586](https://www.cisco.com/c/en/us/support/docs/field-notices/705/fn70586.html) describes the affected ASR920 upgrade and recovery context. Console, boot-variable, reload, package, and ROMMON procedures are for the responsible network administrator or Cisco support, not general consumer DIY.
- You suspect someone changed router settings without authorization, or the exact manufacturer recovery procedure has failed.

When asking for help, share the router model, hardware revision, current firmware version if known, the update file’s official source, and what you observed. Do not send anyone your router password, Wi-Fi password, or sign-in codes through an unsolicited support message. ByteHarbor offers IT Consulting and DIY troubleshooting tips. [Request router or firmware help](/request) through the guided support form.
`,
  sources: [
    {
      label: 'Cisco Support — RV34x interface after upgrade to version 1.0.01.18',
      url: 'https://www.cisco.com/c/en/us/support/docs/smb/routers/cisco-rv-series-small-business-routers/smb5831-web-interface-not-responding-after-firmware-upgrade-to-versi.html',
    },
    {
      label: 'Cisco Support — Field Notice 70586: ASR920 upgrade to IOS XE 17.3.1',
      url: 'https://www.cisco.com/c/en/us/support/docs/field-notices/705/fn70586.html',
    },
    {
      label: 'NETGEAR Support — Upload router firmware using TFTP on Windows',
      url: 'https://kb.netgear.com/000059633/How-do-I-upload-firmware-to-my-NETGEAR-router-using-a-TFTP-client-on-Microsoft-Windows?article=000059633',
    },
    {
      label: 'TP-Link Support — Router firmware update failed: how to fix it',
      url: 'https://www.tp-link.com/us/support/faq/2571/',
    },
    {
      label: 'ASUS ROG Support — Router power LED flashing and Rescue Mode',
      url: 'https://rog.asus.com/support/faq/1030642/',
    },
    {
      label: 'Linksys Support — Manually updating the Dual-Band EasyMesh router firmware',
      url: 'https://support.linksys.com/kb/article/622-en/?section_id=161',
    },
    {
      label: 'FTC — ASUS router security case: things to watch in the Internet of Things',
      url: 'https://www.ftc.gov/business-guidance/blog/2016/02/asus-case-suggests-6-things-watch-internet-of-things',
    },
    {
      label: 'FTC — ASUS router security case summary (indexed page)',
      url: 'https://www.ftc.gov/business-guidance/blog/2016/02/asus-case-suggests-6-things-watch-internet-things',
    },
    {
      label: 'FTC — Complaint in the ASUS router security case',
      url: 'https://www.ftc.gov/system/files/documents/cases/160222asuscmpt.pdf',
    },
  ],
};
