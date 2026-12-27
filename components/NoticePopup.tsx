/* eslint-disable @next/next/no-img-element */
"use client";
import { ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { buttonClass } from "./ui/Button";
import Sheet from "./ui/Sheet";

// Simple cookie utility (remains unchanged)
const setCookie = (name, value, days) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
};

const getCookie = (name) => {
  const nameEQ = name + "=";
  const ca = document.cookie.split(";");
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === " ") c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
};

export const NoticePopup = ({
  noticeId,
  title,
  description,
  image,
  imageAlt = "",
  link,
  linkAlt = "Learn more",
  autoShow = true,
  expiryDays = 365,
  onLinkClick,
}) => {
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    if (!autoShow || !noticeId) return;

    const lastSeenNotice = getCookie(`notice_${noticeId}`);
    if (!lastSeenNotice) {
      setShowNotice(true);
    }
  }, [noticeId, autoShow]);

  const handleClose = () => {
    setShowNotice(false);
    if (noticeId) {
      setCookie(`notice_${noticeId}`, "seen", expiryDays);
    }
  };

  return (
    <Sheet open={showNotice} onClose={handleClose} title={title}>
      {image && (
        /* The image is a link that opens full size in a new tab */
        <a
          href={image}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-4 block overflow-hidden rounded-control bg-well"
          title="Click to view full image"
        >
          <img
            src={image}
            alt={imageAlt}
            className="max-h-96 w-full object-contain"
          />
        </a>
      )}

      {description && (
        <p className="mb-6 whitespace-pre-line text-fg-2">
          {description.trim()}
        </p>
      )}

      {link && (
        <a
          href={link}
          className={`${buttonClass("primary")} w-full`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onLinkClick?.()}
        >
          {linkAlt}
          <ExternalLink aria-hidden size={18} />
        </a>
      )}
    </Sheet>
  );
};
