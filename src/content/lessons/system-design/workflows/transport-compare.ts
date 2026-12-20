import type { RaceWaitSpec } from "@/components/workflow/mapTypes";

/*
 * TCP and UDP side by side: the same packets 1, 2, 3 sent both ways, and packet 2 is lost. Four moments, the same columns in
 * both lanes. All timings are illustrative.
 */
export const transportCompareScene: RaceWaitSpec = {
  kind: "race-wait",
  title: "Send 1, 2, 3. Packet 2 gets lost.",
  manual: true,
  lanes: [
    { name: "TCP", what: "Checks that everything arrives" },
    { name: "UDP", what: "Just sends" },
  ],
  steps: [
    {
      name: "Connect",
      bubble: { title: "Handshake or no handshake", parts: [{ label: "TCP", text: "First asks “can we talk?” and waits for “yes”. Only then does data move." }, { label: "UDP", text: "No handshake. It just starts sending." }] },
      lanes: [
        {
          lines: [
            { text: "SYN: can we talk?", way: "go" },
            { text: "SYN-ACK: yes", way: "back" },
            { text: "ACK: good", way: "go" },
          ],
          say: "Handshake first. No data yet.",
        },
        { none: "No handshake", lines: [], say: "Nothing to set up. It can send at once." },
      ],
    },
    {
      name: "Send",
      bubble: { title: "Sending 1, 2, 3", parts: [{ label: "TCP", text: "Sends 1, 2, 3, then waits to hear that they arrived." }, { label: "UDP", text: "Sends 1, 2, 3 and waits for no reply." }] },
      lanes: [
        {
          lines: [
            { text: "packet 1", way: "go" },
            { text: "packet 2", way: "go" },
            { text: "packet 3", way: "go" },
          ],
          say: "Sends 1, 2, 3. Waits to hear they arrived.",
        },
        {
          lines: [
            { text: "packet 1", way: "go" },
            { text: "packet 2", way: "go" },
            { text: "packet 3", way: "go" },
          ],
          say: "Sends 1, 2, 3. Waits for no reply.",
        },
      ],
    },
    {
      name: "Packet 2 is lost",
      bubble: { title: "When packet 2 is lost", parts: [{ label: "TCP", text: "The receiver says “I have only 1”, so TCP sends 2 again." }, { label: "UDP", text: "Nobody tells the sender, so 2 is gone for good." }] },
      differs: "They differ here",
      lanes: [
        {
          lines: [
            { text: "packet 2", way: "go", lost: true },
            { text: "ACK: I have only 1", way: "back" },
            { text: "packet 2 again", way: "go" },
            { text: "ACK: I have 1, 2, 3", way: "back" },
          ],
          say: "Sends 2 again. Packet 3 waits for it.",
        },
        {
          lines: [{ text: "packet 2", way: "go", lost: true }],
          none: "No reply. No resend.",
          say: "The sender never knows. 2 is gone.",
        },
      ],
    },
    {
      name: "What the app gets",
      bubble: { title: "What the app ends up with", parts: [{ label: "TCP", text: "1, 2, 3 in order, but a little later." }, { label: "UDP", text: "Sooner, but 2 is missing." }] },
      lanes: [
        { lines: [], gets: ["1", "2", "3"], time: { share: 1, word: "Later" }, say: "All three, in order. But later." },
        { lines: [], gets: ["1", "", "3"], time: { share: 0.5, word: "Sooner" }, say: "Sooner. But 2 is missing." },
      ],
    },
  ],
  sections: [
    {
      title: "TCP",
      lines: ["Connects first, numbers the data, confirms it and resends what is lost.", "Real example: downloading a file."],
    },
    {
      title: "UDP",
      lines: [
        "Sends each packet at once. No connection, no confirmation, no resend.",
        "Real example: the sound and video of a live call.",
      ],
    },
    {
      title: "How they differ",
      lines: [
        "Start: TCP does a handshake. UDP just sends.",
        "Loss: TCP resends. UDP does not.",
        "Order: TCP delivers in order. UDP may not.",
        "Use: TCP when every byte matters, UDP when late data is useless.",
      ],
    },
  ],
};
