// Central source of truth for Aksht Rana's profile.
// Update this file to reflect any personal or professional changes.
// All 3D world panels and 2D fallback panels read from here.

export const profile = {
  name: "Aksht Rana",
  role: "Cybersecurity Developer / Blue Team & SOC",
  tagline: "Building practical defensive-security skills and developing useful technical tools.",
  education: "B.Tech, Computer Science and Engineering",
  location: "India",
  introduction: `I'm a cybersecurity developer focused on blue-team operations, SOC workflows, threat detection, and building practical security tools. I enjoy turning complex threat scenarios into understandable, actionable systems — from multi-modal phishing analysis to SIEM monitoring labs.`,
  competencies: [
    "Hands-on SIEM monitoring and endpoint log analysis (Wazuh)",
    "Multi-modal phishing, URL, email, log & PCAP inspection tooling",
    "Defensive security scripting & Python automation",
    "Linux system administration & network security fundamentals",
  ],
  focusAreas: ["Threat Detection", "SOC Operations", "Wazuh SIEM", "Security Automation", "Blue Team"],
  email: "align.akshtrana@gmail.com",
  phone: "7876661822",
  linkedin: "https://www.linkedin.com/in/aksht-rana-009515373/",
  github: "https://github.com/AkshtRana-prog",
};

export type Profile = typeof profile;
