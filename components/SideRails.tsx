"use client";

import type { ReactNode } from "react";
import {
  SiGithub,
  SiInstagram,
  SiFacebook,
  SiDiscord,
  SiHuggingface,
  SiKaggle,
  SiX,
} from "react-icons/si";
import { FaLinkedin } from "react-icons/fa";
import { personalInfo } from "@/data/portfolio";

interface SocialAccount {
  id: string;
  label: string;
  href: string;
  icon: ReactNode;
  external?: boolean;
}

const iconClass = "w-[17px] h-[17px] shrink-0";

function buildSocialAccounts(): SocialAccount[] {
  const candidates: Array<SocialAccount | null> = [
    personalInfo.github
      ? {
          id: "github",
          label: "GitHub",
          href: personalInfo.github,
          icon: <SiGithub className={iconClass} aria-hidden="true" />,
          external: true,
        }
      : null,
    personalInfo.linkedin
      ? {
          id: "linkedin",
          label: "LinkedIn",
          href: personalInfo.linkedin,
          icon: <FaLinkedin className={iconClass} aria-hidden="true" />,
          external: true,
        }
      : null,
    personalInfo.huggingface
      ? {
          id: "huggingface",
          label: "Hugging Face",
          href: personalInfo.huggingface,
          icon: <SiHuggingface className={iconClass} aria-hidden="true" />,
          external: true,
        }
      : null,
    personalInfo.kaggle
      ? {
          id: "kaggle",
          label: "Kaggle",
          href: personalInfo.kaggle,
          icon: <SiKaggle className={iconClass} aria-hidden="true" />,
          external: true,
        }
      : null,
    personalInfo.facebook
      ? {
          id: "facebook",
          label: "Facebook",
          href: personalInfo.facebook,
          icon: <SiFacebook className={iconClass} aria-hidden="true" />,
          external: true,
        }
      : null,
    personalInfo.instagram
      ? {
          id: "instagram",
          label: "Instagram",
          href: personalInfo.instagram,
          icon: <SiInstagram className={iconClass} aria-hidden="true" />,
          external: true,
        }
      : null,
    personalInfo.discord
      ? {
          id: "discord",
          label: "Discord",
          href: personalInfo.discord,
          icon: <SiDiscord className={iconClass} aria-hidden="true" />,
          external: true,
        }
      : null,
    personalInfo.x
      ? {
          id: "x",
          label: "X (Twitter)",
          href: personalInfo.x,
          icon: <SiX className={iconClass} aria-hidden="true" />,
          external: true,
        }
      : null,
    personalInfo.resumeLink
      ? {
          id: "resume",
          label: "Resume / CV",
          href: personalInfo.resumeLink,
          icon: (
            <svg
              className={iconClass}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="8" y1="13" x2="16" y2="13" />
              <line x1="8" y1="17" x2="13" y2="17" />
            </svg>
          ),
          external: true,
        }
      : null,
  ];

  return candidates.filter((item): item is SocialAccount => item !== null);
}

/**
 * Fixed viewport edge rails on wide screens:
 * - Left: vertical stack of profile/account links anchored by a hairline rule.
 * - Right: vertical rotated direct email link anchored clear above MAVIX.
 */
export default function SideRails() {
  const accounts = buildSocialAccounts();

  return (
    <>
      {/* Left Fixed Social Rail */}
      <aside
        aria-label="Social accounts"
        data-testid="left-social-rail"
        className="pointer-events-auto fixed bottom-0 left-5 xl:left-7 z-30 hidden min-[1320px]:flex flex-col items-center gap-5"
      >
        <ul className="flex flex-col items-center gap-5">
          {accounts.map((acc) => (
            <li key={acc.id}>
              <a
                href={acc.href}
                target={acc.external ? "_blank" : undefined}
                rel={acc.external ? "noopener noreferrer" : undefined}
                aria-label={acc.label}
                title={acc.label}
                className="flex items-center justify-center p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                {acc.icon}
              </a>
            </li>
          ))}
        </ul>
        <span
          aria-hidden="true"
          className="block w-px h-24 bg-[var(--border-color)]"
        />
      </aside>

      {/* Right Fixed Email Rail (positioned cleanly above MAVIX dock) */}
      <aside
        aria-label="Direct email"
        data-testid="right-email-rail"
        className="pointer-events-auto fixed bottom-[122px] right-5 xl:right-7 z-30 hidden min-[1320px]:flex flex-col items-center gap-4"
      >
        <a
          href={`mailto:${personalInfo.email}`}
          aria-label={`Email ${personalInfo.email}`}
          title={`Email ${personalInfo.email}`}
          className="group flex flex-col items-center gap-3 text-[var(--text-muted)] hover:text-[var(--accent)] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
          <span
            className="font-mono text-[11px] tracking-[0.22em] select-all"
            style={{ writingMode: "vertical-rl" }}
          >
            {personalInfo.email}
          </span>
        </a>
        <span
          aria-hidden="true"
          className="block w-px h-20 bg-[var(--border-color)]"
        />
      </aside>
    </>
  );
}
