import type { WebWaitSpec } from "@/components/workflow/netRules";

/*
 * Plain HTTP, live: one login crosses café Wi-Fi as readable text. The learner chooses who is on the path.
 */
export const httpScene: WebWaitSpec = {
  kind: "web-wait",
  title: "HTTP: send a login and see who can read it",
  heading: "HTTP",
  secure: false,
  actors: ["Browser", "Café Wi-Fi router", "shop.com web server"],
  url: "http://shop.com/login",
  user: "asha@mail.com",
  request: ["POST /login", "user=asha@mail.com", "password=chai123"],
  locked: [],
  choices: { path: { none: "Nobody", snoop: "Wi-Fi snooper", change: "Someone who changes it" } },
  about: {
    none: { title: "Nobody is attacking", text: "The login works. But the text is still open to every router on the way." },
    snoop: { title: "A snooper only listens", text: "Someone on the same open Wi-Fi records what passes by." },
    change: { title: "Someone in the middle", text: "They sit on the path and can rewrite what passes through them." },
  },
  idle: { title: "Press Log in", text: "You are on café Wi-Fi. The address starts with http, not https." },
  say: {
    send: { title: "The browser writes plain text", text: "POST /login, then headers, then your name and password." },
    passes: { title: "The Wi-Fi passes it on", text: "Nobody is looking today. Still, the router could read every word." },
    stolen: { title: "The snooper reads it", text: "Your name and password are copied, exactly as you typed them." },
    readable: { title: "The attacker reads it", text: "They let the login pass, and wait for the answer." },
    server: { title: "The server reads the login", text: "It cannot know who else has read it on the way." },
    reply: { title: "The answer comes back", text: "200 OK, as plain text. Nothing checks it on the way." },
    swap: { title: "The page is rewritten", text: "The attacker adds a fake box: “Enter your card to continue”." },
  },
  outcomes: {
    open: {
      screen: "Welcome, Asha",
      attacker: "No attacker here",
      server: "Your login",
      title: "It worked, but nothing was private",
      why: [
        "No one attacked this time. You were only lucky.",
        "HTTP has no lock, no change check and no proof of who answered.",
        "The login cookie in the answer also travels as plain text.",
      ],
      next: "Put a Wi-Fi snooper on the path.",
    },
    stolen: {
      screen: "Welcome, Asha",
      attacker: "Your password: chai123",
      server: "Your login",
      title: "You notice nothing",
      why: [
        "The page looks normal, but the snooper has your password.",
        "Listening changes nothing, so neither you nor the server can tell.",
        "A copied cookie would let them act as you.",
      ],
      next: "Now let someone change the page.",
    },
    changed: {
      screen: "Fake box: “Enter your card”",
      attacker: "Your password, and edits the page",
      server: "Your login",
      title: "You see a page shop.com never sent",
      why: [
        "The address bar still says shop.com, but the page was rewritten.",
        "HTTP has no check, so the browser cannot spot the change.",
        "HTTPS fixes reading and changing together.",
      ],
      next: "Open the HTTPS part and try the same attacks.",
    },
  },
  tools: [
    "HTTP uses port 80.",
    "Sites send http visitors to https, and use HSTS so browsers stop trying http.",
    "Wireshark shows plain HTTP as readable text.",
  ],
};
