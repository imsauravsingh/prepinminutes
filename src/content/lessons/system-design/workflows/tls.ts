import type { TlsWaitSpec } from "@/components/workflow/netRules";

/*
 * TLS 1.3, live: the handshake step by step, on a website, a database, email and two services (mTLS).
 */
export const tlsScene: TlsWaitSpec = {
  kind: "tls-wait",
  title: "TLS: the handshake, step by step",
  heading: "TLS 1.3",
  choice: "Where TLS is used",
  steps: { hello: "Hello", keys: "Key agreement", cert: "Certificate", data: "Locked data" },
  idle: { title: "Press Connect", text: "Before any data, the two sides agree on a secret and check who is there." },
  say: {
    hello: { title: "Hello", text: "The client lists the ciphers it knows and sends its half of a key." },
    keys: {
      title: "Both work out the same keys",
      text: "The server sent its half. Each side combines the two. The secret itself is never sent.",
    },
    mine: {
      title: "Now the client proves itself",
      text: "The server asked for it. The client sends its certificate and signs with its private key.",
    },
  },
  listener: { plain: "Plain text, before TLS", hello: "The hello and the site name", data: "Only sizes and timing" },
  uses: {
    web: {
      name: "Website",
      client: { name: "Browser", does: "Opens https://shop.com" },
      server: { name: "Web server", does: "Nginx, holds the private key" },
      port: "port 443",
      cert: { name: "shop.com", signer: "a public CA" },
      data: { send: "GET /cart", back: "Your cart" },
      certSaid: {
        title: "Check the certificate",
        text: "It came already locked. Trusted signer, right name, in date, and the server holds its private key.",
      },
      dataSaid: { title: "HTTP flows, locked", text: "GET /cart goes inside TLS. That is HTTPS." },
      about: { title: "On a website", text: "Only the server shows a certificate. You prove who you are later, with a login." },
      done: [
        {
          title: "One round trip, then private",
          lines: [
            "TLS 1.3 needs one round trip on a new connection.",
            "The certificate proves the server, the keys lock the data, a tag on each piece catches changes.",
          ],
        },
        { title: "Say in the interview", lines: ["TLS usually ends at the load balancer or CDN."] },
      ],
    },
    db: {
      name: "Database",
      client: { name: "Order service", does: "Uses sslmode=verify-full" },
      server: { name: "PostgreSQL", does: "Database server" },
      port: "port 5432",
      upgrade: {
        ask: "TLS?",
        answer: "yes",
        said: {
          title: "Ask for TLS first",
          text: "PostgreSQL uses one port. The client asks for TLS, the server says yes, then the handshake starts.",
        },
      },
      cert: { name: "db.internal", signer: "your company CA" },
      data: { send: "SELECT", back: "The rows" },
      certSaid: {
        title: "Check the certificate",
        text: "verify-full checks the signer and the server name. Without it, a fake database could sit between.",
      },
      dataSaid: { title: "Password and query, locked", text: "The database password and your SQL travel inside TLS." },
      about: { title: "On a database", text: "Encryption alone is not enough. The client must also check the certificate." },
      done: [
        {
          title: "The query was private",
          lines: [
            "Nobody on the network could read the password or the rows.",
            "TLS protects data while it travels. Data on disk needs its own encryption.",
          ],
        },
        { title: "Say in the interview", lines: ["Turn on TLS and verify the server certificate."] },
      ],
    },
    mail: {
      name: "Email",
      client: { name: "Mail app", does: "Sends your email" },
      server: { name: "Mail server", does: "SMTP, passes mail on" },
      port: "port 587",
      upgrade: {
        ask: "STARTTLS",
        answer: "220 ok",
        said: {
          title: "STARTTLS",
          text: "The connection starts as plain text. This command upgrades it to TLS. Port 465 starts with TLS at once.",
        },
      },
      cert: { name: "smtp.mail.com", signer: "a public CA" },
      data: { send: "email", back: "Accepted" },
      certSaid: { title: "Check the certificate", text: "Your app checks the signer, the server name and the date." },
      dataSaid: { title: "Password and mail, locked", text: "Your email password and message now travel inside TLS." },
      about: { title: "On email", text: "TLS locks one hop: your app to your mail server." },
      done: [
        {
          title: "This hop was private",
          lines: [
            "Nobody on the way to your mail server could read it.",
            "The mail server can read it. The next hop needs its own TLS.",
            "For only the reader to see it, use end-to-end encryption.",
          ],
        },
        { title: "Say in the interview", lines: ["TLS is hop by hop, not end to end."] },
      ],
    },
    mtls: {
      name: "mTLS",
      client: { name: "Order service", does: "Has its own certificate" },
      server: { name: "Payment service", does: "Lets in known services only" },
      port: "inside your network",
      cert: { name: "payment.internal", signer: "your company CA" },
      data: { send: "POST /charge", back: "Payment done" },
      certSaid: {
        title: "Check the server",
        text: "The Order service checks the signer, name and date. The server also asked for the client’s certificate.",
      },
      dataSaid: { title: "The call flows, locked", text: "POST /charge travels inside TLS, between two proven services." },
      about: { title: "Mutual TLS", text: "Both sides show certificates, so each knows who is calling." },
      done: [
        {
          title: "Both sides are proven",
          lines: [
            "A stranger inside the network has no certificate, so Payment refuses the call.",
            "mTLS says which service is calling. It does not say which user.",
            "No extra round trip: the client’s proof travels just before its data.",
          ],
        },
        { title: "Say in the interview", lines: ["A service mesh such as Istio or Linkerd can do mTLS for you."] },
      ],
    },
  },
  tools: [
    "Use TLS 1.3 or 1.2. Older versions are outdated.",
    "openssl s_client shows a handshake and the certificate.",
    "An expired certificate stops all connections: renew automatically.",
  ],
};
