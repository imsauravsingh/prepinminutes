import type { WebWaitSpec } from "@/components/workflow/netRules";

/*
 * HTTPS, live: the same login inside TLS 1.3. The learner chooses who is on the path and what certificate the server shows.
 */
export const httpsScene: WebWaitSpec = {
  kind: "web-wait",
  title: "HTTPS: the same login, locked",
  heading: "HTTPS",
  secure: true,
  actors: ["Browser", "Café Wi-Fi router", "shop.com web server"],
  url: "https://shop.com/login",
  user: "asha@mail.com",
  request: ["POST /login", "user=asha@mail.com", "password=chai123"],
  locked: ["17 03 03 00 5a", "9f a2 c1 7e 04 d8", "b3 51 e6 0a 2c …"],
  choices: {
    path: { none: "Nobody", snoop: "Wi-Fi snooper", change: "Someone who changes it" },
    cert: { valid: "Valid", expired: "Expired", fake: "Fake" },
  },
  about: {
    none: { title: "What TLS adds", text: "Secrecy, a change check, and proof that the server is shop.com." },
    snoop: { title: "What a snooper can still see", text: "The server address, usually the site name, sizes and timing." },
    change: { title: "Every piece has a check tag", text: "Change one byte and the tag no longer matches." },
    expired: { title: "Certificates have an end date", text: "After that date browsers stop trusting it. Renew automatically." },
    fake: { title: "Who signed it matters", text: "Anyone can make a certificate that says shop.com. Only a trusted CA counts." },
  },
  idle: { title: "Press Log in", text: "Same café Wi-Fi. This time the address starts with https." },
  say: {
    hello: {
      title: "First, say hello",
      text: "TCP is connected. The browser asks for a TLS connection to shop.com. No password yet.",
    },
    certificate: { title: "The server shows its certificate", text: "It also proves that it holds the matching private key." },
    checked: {
      title: "The browser checks the certificate",
      text: "Trusted signer, right name, not expired. All good. Both sides now share secret keys.",
    },
    expired: {
      title: "The certificate is out of date",
      text: "The browser stops here and shows a warning. The password is not sent.",
    },
    fakeServer: {
      title: "No trusted signer",
      text: "The certificate says shop.com, but no authority your browser trusts signed it.",
    },
    fakeMiddle: {
      title: "Someone pretends to be shop.com",
      text: "The one on the path answered with their own certificate. No trusted authority signed it.",
    },
    locked: { title: "The login is locked, then sent", text: "It is the same HTTP request, encrypted before it leaves." },
    junk: { title: "The Wi-Fi sees scrambled bytes", text: "No path, no headers, no password." },
    unlocked: { title: "Only shop.com can unlock it", text: "Inside is the normal HTTP request." },
    lockedReply: { title: "The answer is locked too", text: "200 OK comes back encrypted, with its own check tag." },
    tamper: { title: "Bytes are changed on the way", text: "The attacker cannot read the answer, but flips some bytes." },
  },
  outcomes: {
    safe: {
      screen: "Welcome, Asha",
      attacker: "No attacker here",
      server: "Your login",
      title: "Private and checked",
      why: [
        "You are logged in. Routers on the way saw only scrambled bytes.",
        "TLS 1.3 added one round trip before the request.",
        "Methods, headers and status codes stay the same as HTTP.",
      ],
      next: "Put a Wi-Fi snooper on the path.",
    },
    unread: {
      screen: "Welcome, Asha",
      attacker: "Only shop.com, sizes and timing",
      server: "Your login",
      title: "The snooper gets nothing useful",
      why: [
        "They saw you visit shop.com, but not your password or the page.",
        "They watched the whole handshake and still cannot work out the keys.",
        "HTTPS does not hide which site you visit, unless extra tools are used.",
      ],
      next: "Now let someone change the bytes.",
    },
    caught: {
      screen: "Connection error, try again",
      attacker: "Only scrambled bytes",
      server: "Your login",
      title: "The change is caught",
      why: [
        "The check tag does not match, so the browser throws the data away and closes the connection.",
        "The changed page is never shown to you.",
        "An attacker can still block or break the connection. They cannot fake it.",
      ],
      next: "Try an expired or a fake certificate.",
    },
    expired: {
      screen: "Your connection is not private: NET::ERR_CERT_DATE_INVALID",
      attacker: "Only shop.com. No password",
      server: "No login",
      title: "A warning, and nothing is sent",
      why: [
        "The browser stopped before sending your login.",
        "Often the site simply forgot to renew. You still cannot be sure.",
        "If you click past the warning, you give up that protection. With HSTS there is no such button.",
      ],
      next: "Try a fake certificate.",
    },
    fake: {
      screen: "Your connection is not private: NET::ERR_CERT_AUTHORITY_INVALID",
      attacker: "No password: you stopped",
      server: "No login",
      title: "The fake is refused",
      why: [
        "The browser stopped before sending your login.",
        "The certificate is the proof of identity. Without a trusted signer it proves nothing.",
        "If you click past the warning, a fake server can read everything you type.",
      ],
      next: "Set the certificate back to Valid.",
    },
  },
  tools: [
    "HTTPS uses port 443.",
    "Let’s Encrypt gives free certificates that renew automatically.",
    "A load balancer or CDN often ends TLS, so it can read the request.",
  ],
};
