# Shieldora

**Browse freely. Stay protected.**

Shieldora is a Chromium browser protection extension. The first release focuses on user-controlled protection against unwanted cross-domain redirects, with room to expand into broader browsing privacy and security features.

## Current feature

- Protect a website's top-level navigation from moving to another domain.
- Add the current website directly from the extension popup.
- Maintain a list of protected websites.
- Add allowed destination domains for legitimate external destinations.
- Pause or resume redirect protection.

This is an early redirect-protection prototype. It is **not** currently a comprehensive ad blocker, tracker blocker, or malicious-URL detector. Those are potential future features, not implemented functionality.

## Install from source

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome or `edge://extensions` in Microsoft Edge.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Select the folder containing `manifest.json`.

## Use

1. Open a website you want to protect.
2. Open the Shieldora toolbar popup.
3. Select **Protect this website**, or enter a domain manually.
4. Add external destination domains that should remain accessible to the **Allowed destination domains** list.
5. Use the checkbox to pause or resume protection.

Enter domains such as `example.com`, not full page URLs.

## Important limitations

- Protection applies to top-level navigations initiated by protected websites.
- This may block legitimate external links, including sign-in or payment flows, unless their destination domains are allowed.
- It does not inspect page content or block ordinary in-page advertisements.
- It does not provide reputation-based malware or phishing detection.
- Browser-internal pages and some special navigation flows cannot be protected.

## Roadmap

Possible future work includes more complete ad and pop-up filtering, tracker protection, malicious URL checks, cookie and site-permission controls, and custom filter lists. These features will be documented as implemented when they are available.

## License

MIT. See [LICENSE](LICENSE).
