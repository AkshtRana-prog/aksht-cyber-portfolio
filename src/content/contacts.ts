// Contact information — single source of truth.
import { profile } from "./profile";

export const contacts = {
  email: profile.email,
  phone: profile.phone,
  linkedin: profile.linkedin,
  github: profile.github,
  emailSubject: "Hello Aksht — Let's Connect",
  emailBody: `Hi Aksht,\n\nI explored your portfolio and would like to connect with you about...\n\nRegards,`,
  get mailtoLink() {
    return `mailto:${this.email}?subject=${encodeURIComponent(this.emailSubject)}&body=${encodeURIComponent(this.emailBody)}`;
  },
  get telLink() {
    return `tel:${this.phone}`;
  },
};
