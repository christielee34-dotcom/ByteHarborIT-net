// @polsia:user-owned
import type { GuidePurchaseContent } from '@/lib/contracts/guide-purchase';

export const iphoneWifiGuide: GuidePurchaseContent = {
  slug: 'iphone-wi-fi-wont-connect',
  title: "iPhone won't connect to Wi-Fi? Start with these checks",
  description:
    'Separate an iPhone setting issue from a home-network or internet-provider problem with careful, reversible checks.',
  audience: 'iPhone owners at home or work',
  body: `A Wi-Fi problem can come from the iPhone, the router, or the internet connection beyond it. These checks help you narrow down where to look without changing advanced settings.

## Start with the pattern

1. Check whether another device can use the same Wi-Fi. If several devices are offline, focus on the router or provider before changing the iPhone. If only this iPhone has trouble, continue with the phone checks below.
2. Note what the iPhone says. “No Internet Connection” after joining is different from the network not appearing or the password being rejected. Write down the exact message and when the problem began; do not share Wi-Fi passwords or verification codes in a support request.
3. If you can, try a different trusted Wi-Fi network. If the iPhone works there, that points toward the original network or its settings. Do not use an unfamiliar public network for private work just to test.

## Check the iPhone

1. Open Settings and tap Wi-Fi. Make sure Wi-Fi is on, then tap the network you intend to use. Check for the blue checkmark beside its name. If you are unsure of the password, ask the network owner instead of guessing.
2. Make sure Airplane Mode is off. If the iPhone joined but apps still cannot get online, open a familiar site or app again after checking whether another device on the same network has internet access.
3. Restart the iPhone once using its normal power controls, then try the same network again. Menu and button steps vary by iPhone model; use Apple's restart instructions for your model if you need them.
4. If your iPhone has a VPN or security app, do not remove it as a first step. For a work-managed phone, ask the administrator before changing VPN, security, or network profiles. For a personal phone, use the app maker's official instructions if the problem began after installing or changing that app.

## Check the home network

1. Compare the network name on the iPhone with the one provided by the router owner. Some homes have separate guest and main networks. A guest network may intentionally keep devices from reaching each other.
2. If other devices also fail, check your internet provider's official service-status page or app. Look at the router's visible status indicators and compare them with its own manual; lights mean different things on different models.
3. Restart a home router only if its manufacturer or provider recommends it and nobody is relying on the connection for a call, work, or safety device. Use the maker's normal restart steps and wait for the connection to return before testing again. Do not press the reset button: a factory reset can erase settings.
4. If the router is managed by work, school, a landlord, or a shared building, stop before restarting it or changing settings. Contact the person responsible for that network.

## Avoid these shortcuts

Do not factory-reset the iPhone, erase its contents, change router security or DNS settings, or remove a saved network unless you know how to reconnect and have the current password. Resetting network settings is a later step because it removes saved network and related settings; consult Apple or your IT administrator before using it.

## Stop and get help

- Stop using or charging the iPhone if it is unusually hot, swollen, wet, visibly damaged, or smells burnt. Do not open it; arrange service through Apple or an authorized repair provider.
- If several devices cannot get online, contact your internet provider. If only this iPhone fails on multiple trusted networks after a normal restart, use Apple's official support or a qualified technician.
- On a work-managed phone or shared network, ask the administrator before changing profiles, passwords, or router settings.

Apple's Wi-Fi setup article is a useful device reference. The network comparisons here are practical triage to help decide whether to contact the router owner, provider, or device support; they do not identify a failed part.

## Official reference

- [Apple Support: Connect to Wi-Fi on your iPhone or iPad](https://support.apple.com/en-us/111107)
- [Apple Support: If you can't connect to Wi-Fi on your iPhone or iPad](https://support.apple.com/en-us/111786)
`,
  sources: [
    {
      label: 'Apple Support: Connect to Wi-Fi on your iPhone or iPad',
      url: 'https://support.apple.com/en-us/111107',
    },
    {
      label: "Apple Support: If you can't connect to Wi-Fi on your iPhone or iPad",
      url: 'https://support.apple.com/en-us/111786',
    },
  ],
};

export const macbookPowerGuide: GuidePurchaseContent = {
  slug: 'macbook-wont-turn-on',
  title: "MacBook won't turn on? Check power and startup signs",
  description:
    'Check the outlet, charging setup, and connected accessories, then tell a no-power problem from a startup or display problem.',
  audience: 'MacBook owners',
  body: `A MacBook that appears dead may have a power problem, or it may be turning on without showing a normal startup screen. Try these external checks before considering service.

## Stop first if anything looks unsafe

If the case or battery looks swollen, the adapter or cable is damaged, liquid is present, or you notice smoke, sparks, a burning smell, or unusual heat, stop. Do not connect power, press on a raised case, or open the MacBook. Arrange help through Apple or an authorized repair provider.

## Try these checks in order

1. Check the power source. Try a working wall outlet and make sure the power adapter is firmly connected at both ends. Inspect the adapter, cable, and connector without bending or forcing them. Do not use a damaged charger or cable. Use an adapter suitable for your MacBook model.
2. Leave it connected briefly. If the battery may be fully depleted, keep a safe, compatible adapter connected for a short while before testing the power button again. If the adapter or MacBook becomes unusually hot, disconnect only if safe and stop.
3. Disconnect accessories. Unplug external drives, hubs, printers, phones, and other accessories. A faulty accessory or cable can interfere with startup. Leave the charger connected, then try the normal power button once.
4. Press and hold the power button for about ten seconds, release it, then press and release it normally. On MacBook models with Touch ID, that button is also the power button. Avoid repeatedly holding keys or trying combinations from guides for a different model.
5. Look and listen for signs of startup. Check for a startup sound, keyboard backlight, fan, or other familiar sign. A lit screen with a flashing question mark or another symbol means the Mac is on but may not be starting macOS; that is different from no power. Note exactly what appears.

## Choose the next step by what you see

- **No signs of power:** Recheck only the safe outlet, adapter, and cable connections. If another known-compatible adapter is available, it can help narrow down the charger, but do not borrow an incompatible one.
- **A symbol or progress screen appears:** The Mac is getting power. Write down the symbol or message and follow Apple's startup guidance for the exact screen; do not erase or reinstall macOS as an initial troubleshooting step.
- **The screen stays black but the Mac seems active:** Stop treating it as a simple charging issue. Disconnect accessories and seek Apple or authorized support if the display remains blank.

## Do not open the MacBook

Do not open the case, disconnect an internal battery, attempt board-level repair, or use a charger with exposed or damaged parts. SMC reset instructions apply only to some older Intel-based Macs; Apple says they are not needed on Apple silicon. Do not try an SMC procedure unless Apple confirms it matches your specific model.

## Stop and arrange service

Stop after these external checks if the MacBook remains unresponsive, its adapter or port is damaged, it was exposed to liquid, the battery may be swollen, or you see a persistent startup symbol or blank screen. Use Apple's support or an authorized repair provider. For a work-owned MacBook, contact IT before recovery or reinstall steps. Tell support your model, adapter type, and what appeared on screen; do not include passwords.

## Official reference

- [Apple Support: If your Mac doesn't turn on](https://support.apple.com/en-us/102623)
`,
  sources: [
    {
      label: "Apple Support: If your Mac doesn't turn on",
      url: 'https://support.apple.com/en-us/102623',
    },
  ],
};

export const ipadAppsGuide: GuidePurchaseContent = {
  slug: 'ipad-apps-freezing',
  title: 'iPad apps keep freezing? Narrow it down safely',
  description:
    'Work out whether one app or the iPad is affected, then try low-risk checks before removing anything that may hold local data.',
  audience: 'iPad owners',
  body: `When an iPad app freezes, start by checking whether the problem follows one app or affects the whole iPad. Avoid deleting an app or resetting the device until you know how its data is saved.

## Check what is freezing

1. Note the app name, what you were doing, and whether the screen, touch input, or only one feature stopped responding. If other apps still work, the problem may be limited to that app.
2. If the app is still open and responsive enough, save or sync your work using the app's normal controls. Do not repeatedly tap a frozen screen or force-close an app while it may be saving something important.
3. Check whether the app needs a network connection. Open a familiar site or another app you trust. If several online apps are affected, check Wi-Fi or the service's official status information before changing the iPad.

## Try safe app checks

1. If the app is clearly not responding and no save is in progress, close that app once using the normal app switcher, then reopen it. Avoid routinely force-closing apps that are working; it can slow the next launch and does not fix every cause.
2. Restart the iPad from its normal power menu, then open the same app and repeat the task once. Button sequences vary across iPad models, so use Apple's model-specific restart instructions if the screen is unresponsive.
3. Open the App Store, tap your profile, and check for an update to the affected app. If the app itself is current, check Settings for an iPadOS update when you have time, a reliable connection, and enough battery or power.
4. Check available storage in Settings. If it is nearly full, review Apple's recommendations and remove only files you recognize and have backed up. Do not delete photos, downloads, or app data just to make space without checking what will be removed.
5. If only one app continues to freeze, check the app developer's official support page for service notices and known version-specific problems. Avoid installing unofficial “cleaner” or repair utilities.

## Before reinstalling an app

Deleting an app can remove data stored only on the iPad. Before reinstalling, confirm that the app's documents, notes, game progress, or drafts are synced or backed up and that you can sign back in. If the app contains work, school, health, financial, or other important information, ask its provider or your organization before deleting it.

## Stop and get help

- If the whole iPad remains frozen after a normal restart, its screen is damaged, or it becomes unusually hot or swollen, stop using it and contact Apple or an authorized repair provider. Do not open the device or continue charging a damaged or swollen iPad.
- If one app repeatedly freezes after its update and a restart, contact the app developer through its official support channel and include the app name and version, iPad model, iPadOS version, and the steps that reproduce the issue. Do not share account passwords or private content.
- For a school- or work-managed iPad, contact the administrator before removing apps, profiles, or data.

## Official reference

- [Apple Support: If an app on your iPhone or iPad stops responding, closes unexpectedly, or won't open](https://support.apple.com/en-us/119876)
`,
  sources: [
    {
      label:
        "Apple Support: If an app on your iPhone or iPad stops responding, closes unexpectedly, or won't open",
      url: 'https://support.apple.com/en-us/119876',
    },
  ],
};

export const samsungWifiGuide: GuidePurchaseContent = {
  slug: 'samsung-galaxy-wi-fi-wont-connect',
  title: "Samsung Galaxy won't connect to Wi-Fi? Try these checks",
  description:
    "Check the Galaxy connection, compare with other devices, and use Samsung's own diagnostics before considering a settings reset.",
  audience: 'Samsung Galaxy phone owners',
  body: `Wi-Fi menus vary by Galaxy model and software version. Start with checks that do not erase saved connections, then decide whether the phone, router, or provider needs attention.

## Check the phone and network

1. See whether another device can join the same Wi-Fi. If several devices are offline, check the router or provider rather than resetting the Galaxy phone.
2. On the Galaxy phone, open Settings, tap Connections, then Wi-Fi. Confirm Wi-Fi is on and select the correct network. If the password is rejected, ask the network owner to confirm it; do not post the password in a support request.
3. Check whether the Galaxy says it is connected but has no internet, cannot authenticate, or cannot find the network. Note the exact message. Check that the phone is not connected to a guest network or another nearby network with a similar name.
4. Restart the Galaxy phone using its normal power menu. When it is back on, try the same network once more. Menu names and layouts vary by model.
5. If your mobile plan and data allowance permit, check whether the phone can reach the internet over mobile data. This helps compare Wi-Fi with the wider connection, but mobile charges may apply. You can also try a different trusted Wi-Fi network.

## Check the router carefully

1. If other devices also fail, check the router maker's status guidance and your internet provider's official service information. Compare the router's visible lights with its own manual.
2. Restart a personal home router only when the router maker or provider recommends it and other household members can tolerate a short outage. Follow its normal restart instructions and wait for service to return.
3. For work, school, apartment, guest, or shared-building Wi-Fi, contact the network administrator before restarting equipment or changing settings.

## Use Galaxy diagnostics before resetting settings

If available on your model, open Samsung Members, choose Support, then Phone diagnostics and Wi-Fi. Follow the result shown in the app. If Samsung Members is missing or the menus differ, use Samsung's support site for your exact model rather than guessing.

Resetting Wi-Fi and Bluetooth settings can remove saved network connections and paired devices. Treat it as a later step, make sure you know the Wi-Fi password and can pair your accessories again, and do not use it on a managed phone without administrator approval. A factory reset is not a first-line Wi-Fi check.

## Stop and get help

- Stop using or charging the phone if it is swollen, unusually hot, wet, visibly damaged, or smells burnt. Do not open it; contact Samsung or an authorized service provider.
- If the Galaxy cannot connect to any trusted Wi-Fi network after a restart, use Samsung Members diagnostics or Samsung's official support. If multiple devices cannot get online, contact the internet provider or network administrator.
- Ask workplace IT before changing Wi-Fi, Bluetooth, VPN, security, or management settings on a work phone.

## Official reference

- [Samsung Support: Wi-Fi connection issues on a Samsung Galaxy device](https://www.samsung.com/us/support/troubleshoot/TSG10002018/)
`,
  sources: [
    {
      label: 'Samsung Support: Wi-Fi connection issues on a Samsung Galaxy device',
      url: 'https://www.samsung.com/us/support/troubleshoot/TSG10002018/',
    },
  ],
};

export const pixelBluetoothGuide: GuidePurchaseContent = {
  slug: 'pixel-bluetooth-wont-pair',
  title: "Pixel Bluetooth won't pair? Check both devices",
  description:
    'Confirm the accessory is ready to pair, compare it with another device, and retry the Pixel connection without broad resets.',
  audience: 'Google Pixel phone owners',
  body: `Bluetooth pairing uses settings on both the Pixel phone and the accessory. Before resetting anything, check that both devices are powered, nearby, and ready for a new connection.

## Prepare the accessory

1. Check its battery or power, then follow the accessory maker's instructions to put it into pairing mode. Being switched on does not always mean it is discoverable.
2. Keep the accessory close to the Pixel while pairing, and move away from other devices that may reconnect to it automatically.
3. If the accessory is already paired with a tablet, laptop, car, or another phone, disconnect it there or turn Bluetooth off on that device temporarily. Some accessories connect to only one device at a time.

## Pair from Pixel settings

1. On the Pixel, open Settings, tap Connected devices, then Connection preferences and Bluetooth. Turn on Use Bluetooth.
2. Keep the Bluetooth settings screen open, tap Pair new device, and select the accessory's exact name when it appears. Follow the prompts on both screens. If a pairing code appears, compare it with the accessory's instructions before accepting.
3. If it already appears under Saved devices, tap it once to connect. If it says connected but the accessory does not work, check its selected input or audio source in the accessory's own controls.
4. Toggle Bluetooth off and back on once, then restart both devices normally and try pairing again. Avoid repeatedly clearing Bluetooth app data or resetting all network settings.
5. If possible, test the accessory with another compatible device, or test the Pixel with another Bluetooth accessory. This helps identify which side may need support.

## Remove one old pairing only when needed

If the saved entry is stale and the accessory maker recommends a fresh pairing, open its settings beside the device name on the Pixel and choose Forget. This removes that pairing, so follow the accessory maker's steps to put it back into pairing mode. Do not reset every saved connection as a first step.

## Stop and get help

- If the accessory is damaged, overheating, or has a swollen battery, stop using or charging it and contact its maker or an authorized service provider.
- If the Pixel cannot find any Bluetooth accessories after a restart, or one accessory also fails with other compatible devices, use official Google Pixel or accessory-maker support. Share the model names and Android version, but not account passwords or personal audio.
- For a work-managed Pixel, ask IT before forgetting managed accessories or changing profiles.

## Official references

- [Google Pixel Help: Connect through Bluetooth on your Pixel phone](https://support.google.com/pixelphone/answer/2819579)
- [Google Android Help: Fix Bluetooth problems](https://support.google.com/android/answer/9769184)
`,
  sources: [
    {
      label: 'Google Pixel Help: Connect through Bluetooth on your Pixel phone',
      url: 'https://support.google.com/pixelphone/answer/2819579',
    },
    {
      label: 'Google Android Help: Fix Bluetooth problems',
      url: 'https://support.google.com/android/answer/9769184',
    },
  ],
};
