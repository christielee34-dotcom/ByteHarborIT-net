// @polsia:user-owned
import type { PublishedGuideInput } from '@/lib/contracts/published-guide';

export const printerPaperJamGuideDraftId = 'byteharbor-printer-paper-jam';

export const printerPaperJamChecklist = [
  {
    number: '01',
    title: 'Stop and read the jam message',
    text: 'Stop printing and read the printer’s exact message and jam location. Do not pull paper yet.',
  },
  {
    number: '02',
    title: 'Find the exact model and current instructions',
    text: 'Check the full model number on the printer or its status screen. Open the current official manual or support page for that exact model, match the displayed jam location, and use its instructions. If the printer prompt and a general guide disagree, follow the exact-model instructions.',
  },
  {
    number: '03',
    title: 'Follow the model’s power and cooling steps',
    text: 'Check the exact manual before opening anything. The cited Canon LBP151dw, MF232w, and MF244dw guidance keeps the printer on [3][4]; the cited Brother steps disconnect power [5][6]; the named Xerox models require 40 minutes for fuser cooling [10][11]. Lexmark’s restart instruction applies only when no jammed sheet is visible and after waiting at least 20 seconds [9]. Do not assume one power rule fits every printer.',
  },
  {
    number: '04',
    title: 'Open only a designated access point',
    text: 'Use only the cover or access point named in your exact-model instructions. If a cover resists, the location is unclear, or the paper is inaccessible, stop. Do not pry or reach into an undesignated area.',
  },
  {
    number: '05',
    title: 'Remove visible paper gently when allowed',
    text: 'Remove paper only if the exact-model manual allows it. Use both hands and the stated feed direction; pull gently. Do not yank, force, tear, or use a tool unless the exact manual explicitly directs it. HP LaserJet steps attributed to scissors or unverified access points remain unverified in this guide and require exact-model manual confirmation [1][2].',
  },
  {
    number: '06',
    title: 'Check accessible paths and designated corners',
    text: 'Look only along the accessible paper path and in corners the manual identifies for fragments. Avoid hot or caution-labeled parts. Follow each model section below for specific parts to avoid and stop for a missing required part or service-life warning.',
  },
  {
    number: '07',
    title: 'Close covers and reload suitable paper',
    text: 'Return and latch the covers you opened, as the manual directs. Reload flat, undamaged paper within the tray guides; Brother’s cited instructions specifically require flat tray paper [6].',
  },
  {
    number: '08',
    title: 'Resume and test only as instructed',
    text: 'Restore power or resume printing only as the exact-model instructions direct. Send a test print only if those instructions call for one. For Lexmark X850e, X852e, and X854e, restart only when no jammed sheet is visible and after waiting at least 20 seconds [9].',
  },
] as const;

export const printerPaperJamGuide: PublishedGuideInput = {
  slug: 'printer-paper-jam',
  title: 'How to Safely Clear a Printer Paper Jam',
  description:
    'Model-specific steps for safely clearing a printer paper jam, avoiding printer hazards, and knowing when to contact support.',
  audience: 'US individuals and small businesses',
  body: String.raw`ByteHarbor offers IT Consulting and DIY troubleshooting tips. This field guide is for U.S. individuals and small businesses. Printer construction and jam procedures vary, so the model instructions below are examples for the models named—not universal instructions for every printer from that brand.

## Start with your exact model

Find the full model number on the printer label or its status screen. Open that model’s current manufacturer support page or manual and follow the instructions for the jam location shown by the printer. If the printer’s prompt and a general guide disagree, use the exact-model instructions. Do not open an unlisted cover or reach into an area the manual does not designate.

Power guidance is model-specific. Some cited Canon models must stay on while paper is removed; Brother’s cited steps begin by unplugging; Xerox’s cited models require a 40-minute fuser-cooling wait; and the Lexmark restart step applies only when no jammed sheet is visible. Do not assume every printer should be unplugged or powered down before removal.

## A careful general approach

1. Stop and read the printer’s jam message. Identify the model and the access point named in its manual. Follow any power or cooling instruction before opening a compartment.
2. Open only the designated access point. If the cover resists, stop; do not pry it open.
3. If paper is visible and the model instructions allow removal, hold it with both hands and pull gently in the stated feed direction. Do not yank, force a difficult sheet, or tear it. Use the model’s instructions if they specify a different direction.
4. Check the accessible paper path and designated corners for small fragments. Remove every visible piece without touching hot or caution-labelled parts. Do not use tools unless the exact manual explicitly directs their use.
5. Close and latch the covers you opened. Reload flat, undamaged paper within the tray guides, then restore power or resume printing only as the model’s instructions direct. Send a test print only if the exact-model instructions direct you to.

## HP LaserJet Pro M12 and P1100 models — snapshot steps unverified

This section is limited to HP LaserJet Pro M12a, M12w, P1102, P1102s, P1102w, P1106, P1108, P1109, and P1109w. HP’s model-matched support page identifies this exact family and gives its own jam-clearing steps [1].

The dispatch research snapshot, marked **unverified**, attributes these additional steps to this family: turn the printer off at the front panel; lift the scanner and open the roll cover; move the carriage left only if feasible; cut the jammed paper with scissors; and remove every fragment [2]. Do not treat that snapshot sequence as a confirmed procedure for these LaserJet models. The linked scanner/roll-cover page describes a roll-paper path and does not identify this LaserJet family; HP’s model-matched page [1] does not verify those access points or the use of scissors and cautions against sharp objects in its input-tray steps. Check the exact model’s current manual before attempting any step involving the scanner, a roll cover, carriage movement, or scissors.

## Canon

### imageCLASS LBP151dw — snapshot label: unverified

The dispatch snapshot marks this model block **unverified**. Canon’s LBP151dw user guide [3] says not to turn off the printer while removing a jam because doing so deletes print data. At the indicated location, hold both paper edges, pull the leading edge down, then pull it out. Do not force paper that will not move easily. If you cannot remove it, contact an authorized Canon dealer or Canon at 1-800-OK-CANON. Follow the manual’s location-specific steps.

### imageCLASS MF232w and MF244dw

For these named models, Canon’s user guide says not to turn the machine off while removing a jam because ongoing print data can be deleted [4]. Follow the jam location and on-screen instructions in the manual. If jams recur, check for leftover packing material and confirm the paper is loaded correctly before trying again.

## Brother machines covered by the cited support instructions

Brother’s cited guidance is for the machine families shown on the linked pages; use your exact model’s manual if its parts or access points differ [5][6]. The cited steps begin by unplugging or disconnecting power. Remove the paper tray. Lift the scanner using the plastic tabs or side finger holds described for that machine. For the cited rear-cover design, grasp the Jam Clear Cover at its center and pull it straight away from the back of the machine [6].

Check both side corners for scraps. Do not touch the encoder strip or force the print head; with power disconnected, the print head should move easily on models whose instructions allow it to be moved by hand [5][6]. Keep tray paper completely flat. Check for the white PE Actuator where the manual indicates it. If that part is missing, do not try to replace or reposition it—contact Brother Customer Service [6].

## Epson AcuLaser CX11NF

Use the jam location shown on the printer and open only the designated cover, such as cover C [8]. For the cover C path, raise the scanner as directed, open cover C, and use the green tab to hold the guide up while gently pulling the paper with both hands. Do not force or tear it. Follow the manual to return the guide and close the covers.

The fuser marked **CAUTION HIGH TEMPERATURE** and nearby areas may be very hot. Do not touch them or reach deep into the fuser. Do not touch the lever under the scanner unit; Epson warns it can cause the document cover to fall and damage the printer or injure someone [8]. If the CX11NF displays an end-of-service-life photoconductor message, the photoconductor needs replacement; a jam-clearing attempt will not resolve that service warning [7].

## Lexmark X850e, X852e, and X854e

Follow the indicated jam location. For a jam at Door A, open Door A and pull the paper up and toward you. The fuser roller in this area is hot; avoid touching it. Stop if the paper does not move easily [9].

Only if no jammed paper is visible, power the printer off, wait at least 20 seconds, and restart it. If the jam remains or returns after the recommended checks and correct loading, contact Lexmark Technical Support or a local service provider [9].

## Xerox AltaLink and EC models

For AltaLink C8130/C8135/C8145/C8155/C8170, C8230/C8235/C8245/C8255/C8270, EC8136/EC8156 Color Multifunction Printers, and AltaLink B8145/B8155/B8170, first follow the control-panel instructions and the model’s jam-clearing video or manual [10][11][12][13]. The dispatch snapshot’s instruction for these named families is to power off immediately and wait 40 minutes for the fuser to cool before opening compartments. Remove paper in its normal travel direction without tearing it.

Do not use tools or instruments to clear a jam. Avoid caution-labelled hot areas, do not touch the printed side of jammed sheets, and avoid spilling toner inside the printer. If the control-panel error remains after the prescribed steps, contact a Xerox representative [10][11][12][13].

## Stop and contact service

Do not keep pulling when paper is inaccessible or difficult to remove, or when a cover resists. Stop and contact the manufacturer or an authorized service provider if paper tears and fragments remain inside, jams recur after removal and correct loading, a required part is missing, a service-life warning appears, or the error remains after the exact-model procedure. For potentially hot, damaged, or unfamiliar internal parts, keep the cover closed and ask the manufacturer for the next step.`,
  sources: [
    {
      label: '[1] HP LaserJet Pro M12/P1100 paper-jam support for the listed models (U.S.)',
      url: 'https://support.hp.com/us-en/document/c02011343',
    },
    {
      label:
        '[2] HP roll-paper jam procedure cited in the dispatch snapshot (not verified for the listed LaserJet models)',
      url: 'https://support.hp.com/au-en/document/ish_6428334-6067242-16',
    },
    {
      label: '[3] Canon imageCLASS LBP151dw User Guide — Clearing Paper Jams',
      url: 'https://oip.manual.canon/USRMA-0641-zz-SS-enGB/contents/SS151_troubleshooting_100clearingpaperjams.html',
    },
    {
      label: '[4] Canon imageCLASS MF244dw/MF242dw/MF232w User Guide (U.S.)',
      url: 'https://gdlp01.c-wss.com/gds/4/0300025074/05/MF244dw_UsersGuide_usEN_4.pdf',
    },
    {
      label: '[5] Brother U.S. support — Paper Jam (MFC-J835DW example)',
      url: 'https://support.brother.com/g/b/faqend.aspx?c=us&faqid=faq00000495_042&lang=en&prod=mfcj835dw_us',
    },
    {
      label: '[6] Brother support — Paper Jam, Jam Clear Cover and PE Actuator (DCP-153C example)',
      url: 'https://support.brother.com/g/b/faqend.aspx?c=eu_ot&faqid=faq00000495_027&lang=en&prod=dcp153c_eu',
    },
    {
      label:
        '[7] Epson AcuLaser CX11N/CX11NF Product Information Guide — photoconductor service life',
      url: 'https://files.support.epson.com/pdf/cx11n_/cx11n_pg.pdf',
    },
    {
      label: '[8] Epson AcuLaser CX11NF User Guide — Clearing Jammed Paper',
      url: 'https://files.support.epson.com/htmldocs/cx11nf/cx11nfug/trb_e_1.htm',
    },
    {
      label: '[9] Lexmark support — Door A paper jam for X850e, X852e and X854e',
      url: 'https://support.lexmark.com/en_us/printers/printer/X850E-MFP/article/SO3925.html',
    },
    {
      label: '[10] Xerox AltaLink C8130/C8135/C8145/C8155/C8170 User Guide — paper jams',
      url: 'https://download.support.xerox.com/pub/docs/ALC81XX/userdocs/any-os/en_GB/AltaLink_C81XX_mfp_ug_en-US.pdf',
    },
    {
      label: '[11] Xerox AltaLink B8145/B8155/B8170 User Guide — paper jams',
      url: 'https://download.support.xerox.com/pub/docs/ALB81XX/userdocs/any-os/en_GB/AltaLink_B81XX_mfp_ug_en-US.pdf',
    },
    {
      label: '[12] Xerox AltaLink C8230/C8235/C8245/C8255/C8270 User Guide (official Xerox manual)',
      url: 'https://download.support.xerox.com/pub/docs/ALC82XX/userdocs/any-os/nl/Xerox_AltaLink_C8230_C8235_C8245_C8255_C8270_mfp_ug_nl.pdf',
    },
    {
      label: '[13] Xerox EC8100 official model documentation and user guides',
      url: 'https://www.xerox.com/office/EC8100docs',
    },
  ],
};
