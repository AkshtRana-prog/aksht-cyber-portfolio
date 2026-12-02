// Typed project data — derived from repository files (README.md, src/data/projects.js, src/data/blogs.js).
// Only verified project details and URLs are included.

export interface Project {
  id: string;
  title: string;
  category: string;
  status: "COMPLETED" | "ACTIVE" | "ONLINE" | "ARCHIVED";
  description: string;
  features: string[];
  technologies: string[];
  problem: string;
  solution: string;
  learned: string;
  github?: string;
  demo?: string;
  labObject: "specimen" | "monitor" | "machine" | "terminal";
}

export const projects: Project[] = [
  {
    id: "phishing-detector",
    title: "Phishing Detector",
    category: "Multi-Modal Threat Detection",
    status: "COMPLETED",
    description:
      "A defensive cybersecurity platform that evolved from a terminal-based rule-based URL checker into a multi-modal threat investigation system supporting URL, email/.eml, log, PCAP, and synthetic media analysis.",
    features: [
      "URL inspection: suspicious keywords, domain anomalies & risk scoring",
      "Email & .eml header/content phishing investigation",
      "System log inspection & network PCAP traffic analysis",
      "Audio & video deepfake detection using hybrid ML + rule fallbacks",
      "Interactive visual security dashboard built atop a Python backend",
    ],
    technologies: ["Python", "URL & Email Analysis", "PCAP & Log Inspection", "ML + Rule Engine", "Security Dashboard"],
    problem:
      "Phishing attacks arrive across multiple vectors—URLs, emails, logs, network captures, and manipulated media—and users or junior analysts need an explainable investigation workflow.",
    solution:
      "Started with deterministic rule-based URL validation in the terminal, added a structured frontend interface, and expanded iteratively across email/.eml, system logs, PCAP captures, and audio/video deepfake detection with deterministic fallback checks.",
    learned:
      "Iterative engineering from CLI prototype to complete product, combining deterministic heuristics with ML classification and presenting risk findings clearly to investigators.",
    github: "https://github.com/AkshtRana-prog",
    labObject: "monitor",
  },
  {
    id: "wazuh-home-lab",
    title: "Wazuh Home Lab",
    category: "SIEM / SOC Operations",
    status: "ACTIVE",
    description:
      "Personal SIEM security monitoring environment built with Wazuh and Linux endpoints to practice SOC alert triage, log investigation, and defensive monitoring workflows.",
    features: [
      "Centralized Wazuh SIEM manager & Linux agent log collection",
      "Real-time security alert generation and rule tuning",
      "Endpoint integrity visibility and event correlation",
      "Hands-on incident triage and investigation practice",
    ],
    technologies: ["Wazuh", "Linux", "SIEM", "Log Analysis", "Endpoint Monitoring"],
    problem:
      "Practical SOC analyst skills require live experience inspecting logs, configuring agents, and triaging realistic security alerts.",
    solution:
      "Deployed and configured a contained Wazuh home lab connecting Linux virtual endpoints to practice log collection, detection rule inspection, and event analysis.",
    learned:
      "Alert investigation workflows, log source integration, false-positive analysis, and how SIEM telemetry supports rapid incident response.",
    github: "https://github.com/AkshtRana-prog",
    labObject: "machine",
  },
  {
    id: "aksht-portfolio",
    title: "Aksht Security Portfolio",
    category: "Interactive 3D & Cyber Interface",
    status: "ONLINE",
    description:
      "Cybersecurity portfolio combining an interactive 2D terminal/SOC interface with an explorable 3D third-person world built completely with procedural geometry, shaders, and Web Audio.",
    features: [
      "Explorable 3D swamp and 5-room mansion with zero external textures",
      "Interactive NPCs (Caretaker, Scientist, Messenger Owl) & proximity prompts",
      "Procedural Web Audio soundscapes & Speech Synthesis dialogue",
      "Accessible 2D portfolio panels & classic cyber terminal fallback",
    ],
    technologies: ["React", "TypeScript", "Three.js", "React Three Fiber", "Tailwind CSS", "Web Audio API"],
    problem:
      "Static resume pages rarely communicate curiosity, systems thinking, and technical craft as memorably as an interactive world.",
    solution:
      "Created a dual-layer experience pairing a procedural Three.js exploration game with structured, keyboard- and mobile-accessible React portfolio panels.",
    learned:
      "3D spatial lighting, custom GLSL water/sky shaders, procedural canvas textures, AABB collision handling, and performance budgeting for desktop and mobile WebGL.",
    github: "https://github.com/AkshtRana-prog",
    labObject: "terminal",
  },
];

/*
 * Editable configuration template for additional projects (e.g. ORION_SOC):
 * Add verified project data here once repository details & links are ready.
 */
