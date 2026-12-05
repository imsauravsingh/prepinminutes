import { Binary, Boxes, Cloud, Coffee, Cpu, Database, FileCode, Gauge, HardDrive, Hexagon, Layers, Layout, Server, Smartphone, Users, type LucideIcon } from "lucide-react";

/** One icon per curriculum area (All Topics cards, My Plan → By Domain). */
export const AREA_ICONS: Record<string, LucideIcon> = {
  "system-design": Layers,
  "ai-system-design": Cpu,
  "low-level-design": Boxes,
  dsa: Binary,
  "backend-engineering": Server,
  "frontend-engineering": Layout,
  "cloud-devops": Cloud,
  "behavioral-leadership": Users,
  "data-engineering": Database,
  "mobile-engineering": Smartphone,
  databases: HardDrive,
  nodejs: Hexagon,
  java: Coffee,
  python: FileCode,
  go: Gauge,
};
