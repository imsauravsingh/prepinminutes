import type { Lesson } from "@/components/lessons/types";
import { introSystemDesignLesson } from "./system-design/intro-system-design";
import { loadBalancersLesson } from "./system-design/load-balancers-traffic";
import { requirementsLesson } from "./system-design/requirements-engineering";
import { estimationLesson } from "./system-design/back-of-envelope-estimation";
import { clientServerLesson } from "./system-design/client-server-request-lifecycle";
import { dnsLesson } from "./system-design/dns-domain-resolution";
import { tcpUdpLesson } from "./system-design/networking-protocols";
import { httpLesson } from "./system-design/http-https-tls";
import { urlShortenerLesson } from "./system-design/url-shortener";
import { syncAsyncLesson } from "./system-design/sync-vs-async-communication";
import { scalingLesson } from "./system-design/horizontal-vs-vertical-scaling";
import { consistentHashingLesson } from "./system-design/consistent-hashing";

/** Lessons keyed by curriculum topic slug. */
const LESSONS: Record<string, Lesson> = {
  [introSystemDesignLesson.slug]: introSystemDesignLesson,
  [loadBalancersLesson.slug]: loadBalancersLesson,
  [requirementsLesson.slug]: requirementsLesson,
  [estimationLesson.slug]: estimationLesson,
  [clientServerLesson.slug]: clientServerLesson,
  [dnsLesson.slug]: dnsLesson,
  [tcpUdpLesson.slug]: tcpUdpLesson,
  [httpLesson.slug]: httpLesson,
  [urlShortenerLesson.slug]: urlShortenerLesson,
  [syncAsyncLesson.slug]: syncAsyncLesson,
  [scalingLesson.slug]: scalingLesson,
  [consistentHashingLesson.slug]: consistentHashingLesson,
};

export function getLesson(topicSlug: string | null | undefined): Lesson | null {
  return (topicSlug && LESSONS[topicSlug]) || null;
}
