// Certificate data — verified credentials & real certificate artwork in /public.

export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  category: "Cybersecurity" | "Training" | "Virtual Experience" | "Networking" | "Other";
  date?: string;
  image: string;
  description: string;
  credentialUrl?: string;
}

export const certificates: Certificate[] = [
  {
    id: "ceh",
    name: "Certified Ethical Hacker (CEH)",
    issuer: "Cryptus Cyber Security",
    category: "Cybersecurity",
    image: "/CEH.png",
    description:
      "Covers ethical hacking methodologies, penetration testing concepts, and common attack vectors used by malicious actors.",
  },
  {
    id: "blue-teaming-intro",
    name: "Introduction to Blue Teaming",
    issuer: "LetsDefend",
    category: "Cybersecurity",
    image: "/Lets.jpeg",
    description:
      "Foundational blue-team concepts including threat detection, log analysis, incident response, and defensive monitoring.",
  },
  {
    id: "intro-cybersecurity-cisco",
    name: "Introduction to Cybersecurity",
    issuer: "Cisco Networking Academy",
    category: "Cybersecurity",
    image: "/intro.jpeg",
    description:
      "Overview of cybersecurity fundamentals including types of threats, attack methods, and security best practices.",
  },
  {
    id: "basic-networking-cisco",
    name: "Basic Networking",
    issuer: "Cisco Networking Academy",
    category: "Networking",
    image: "/networking.png",
    description:
      "Core networking concepts including network topology, protocols, IP addressing, and device configuration.",
  },
  {
    id: "deloitte-cyber-job-sim",
    name: "Cyber Job Simulation",
    issuer: "Deloitte — Forage",
    category: "Virtual Experience",
    image: "/deloitte.png",
    description:
      "Virtual work experience simulating real-world cybersecurity tasks at a professional consulting firm.",
  },
  {
    id: "thm-soc-l1",
    name: "SOC Level 1",
    issuer: "TryHackMe",
    category: "Training",
    image: "/THMSOCL1.png",
    description:
      "Hands-on SOC analyst training covering alert triage, threat hunting, log investigation, and security tool usage.",
  },
];
