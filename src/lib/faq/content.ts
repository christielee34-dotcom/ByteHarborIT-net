// @polsia:user-owned — ByteHarbor FAQ content and content shape.

export interface FaqItem {
  /** Stable identifier used to associate each answer with its question. */
  id: string;
  /** Shown on the page and emitted as the JSON-LD Question name. */
  question: string;
  /** Shown on the page and emitted as the JSON-LD Answer text. */
  answer: string;
  /** Optional phrase in the answer that links to a related public route. */
  answerLink?: { text: string; href: string };
  section?: 'pricing';
}

export interface FaqCta {
  label: string;
  href: string;
}

export interface FaqContent {
  intro?: string;
  items: FaqItem[];
  cta: FaqCta | null;
}

export const faqContent: FaqContent = {
  intro:
    'ByteHarbor offers IT Consulting and DIY troubleshooting tips for individuals and small businesses across the U.S. Start with a familiar, reversible check; pause if a step could affect your security, equipment, or files.',
  items: [
    {
      id: 'consulting-coverage',
      question: 'What does ByteHarbor IT consulting cover?',
      answer:
        'ByteHarbor provides practical IT consulting for individuals and small businesses across the U.S. It can help with unresolved technology issues and situations that may put devices, access, or important files at risk.',
    },
    {
      id: 'consulting-pricing',
      section: 'pricing',
      question: 'What is the consulting fee, and when is it due?',
      answer:
        'The flat consulting fee is 20$. It is not charged upfront and is due only at the end of service.',
    },
    {
      id: 'hands-on-help',
      question: 'When may hands-on IT help make sense?',
      answer:
        'Consider requesting help when safe checks have not resolved an issue or continuing could risk your device, access, or important files.',
    },
    {
      id: 'request-it-help',
      question: 'How can I request IT help without an account?',
      answer:
        'Use ByteHarbor’s guided form at /request to ask for help. You can submit it without creating an account.',
      answerLink: { text: '/request', href: '/request' },
    },
    {
      id: 'request-details',
      question: 'What should I include in a support request?',
      answer:
        'Describe the affected device or service, the issue, what you have tried, and a safe way to reach you. Do not include passwords, sign-in codes, payment details, or sensitive files.',
    },
    {
      id: 'wifi-connection',
      question: 'My Wi-Fi is down. What can I safely check first?',
      answer:
        'Check whether the problem affects one device or several. If only one device is offline, turn its Wi-Fi off and back on, then reconnect to your usual network. If several devices are affected, check your internet provider’s official status page and look at the router’s visible lights using its guide. Do not factory-reset the router, change advanced settings, or move unfamiliar provider wiring. Stop if equipment is hot, damaged, wet, or sparking, or if an unexpected prompt asks for your password. Use the guided support request if the safe checks do not help.',
    },
    {
      id: 'slow-computer',
      question: 'Why is my computer running slowly?',
      answer:
        'Notice whether one app or the whole computer is slow, then save your work. Close and reopen one familiar app if your work is safe, or use the computer’s normal Restart option after saving. You can review storage and updates in the built-in settings, but do not delete files you cannot identify or install a cleaner suggested by an alert. Stop if you see a security warning, missing files, a disk warning, unusual heat, or a change request on a work-managed computer. Ask for help before trying unfamiliar or hard-to-undo steps.',
    },
    {
      id: 'printer-connection',
      question: 'Why can’t my printer connect?',
      answer:
        'Check that the printer is awake and shows a normal status. Look at visible cables without handling anything frayed, hot, wet, or damaged. For wireless printing, confirm from the printer’s status screen or its maker’s instructions that the printer and your device use the same home or office network. Try another device only if it is convenient. Avoid factory resets, unfamiliar administrator prompts, and changes to shared network settings. Stop if the printer or cable is unusually hot or damaged, or if the next step is unclear; the printer maker or ByteHarbor can help with model-specific checks.',
    },
    {
      id: 'browser-popups',
      question: 'A browser pop-up says my computer is infected. What should I do?',
      answer:
        'Treat an unexpected urgent warning as suspicious. Do not click its links, call its number, download software, enter a password or payment details, or allow remote access. Close the tab or browser using its normal controls. If you recognize the browser settings, you can review that site’s pop-up or notification permission there; do not install a cleanup tool offered by the alert. If you already shared payment information or credentials, contact the bank or service through a trusted number or website you already know. Stop and ask for expert help if the warning persists, redirects keep appearing, or a security prompt is unfamiliar.',
    },
    {
      id: 'laptop-charging',
      question: 'My laptop won’t charge. What can I check?',
      answer:
        'If the laptop and charger look normal, check the outlet with a device you know works and make sure the charger connections are seated. Check that the adapter is intended for your laptop model, and do not force a connector. Stop charging immediately if the battery or case is swollen, the adapter or cable is damaged, liquid is present, or you notice unusual heat, a burning smell, smoke, or sparks. Do not open the laptop or charger. Contact the manufacturer or an authorized repair provider for a safety concern; you can also use ByteHarbor’s guided request for help choosing a next step.',
    },
    {
      id: 'when-to-stop',
      question: 'When should I stop troubleshooting and ask for help?',
      answer:
        'Stop when you see a suspicious security prompt, possible scam, missing files, unusually hot or damaged equipment, smoke, sparks, liquid, or a damaged power cable. Pause before a factory reset, firmware or BIOS change, firewall or DNS change, administrator prompt, or any step you cannot confidently undo. On a work, school, or shared network, ask its IT administrator before changing settings. For help with an unresolved issue, send ByteHarbor a guided support request. Do not include passwords, sign-in codes, payment details, or sensitive files.',
    },
  ],
  cta: { label: 'Request expert help', href: '/request' },
};
