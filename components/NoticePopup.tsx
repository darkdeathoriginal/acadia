/* eslint-disable @next/next/no-img-element */
"use client";
import { ExternalLink, X } from "lucide-react";
import { useEffect, useState } from "react";
import { buttonClass, IconButton } from "./ui/Button";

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

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  if (!showNotice) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
      onClick={handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-full w-full max-w-md overflow-y-auto rounded-panel bg-raised p-5"
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <h2 className="font-condensed text-title">{title}</h2>
          <IconButton
            label="Close"
            className="-mr-2 -mt-2"
            onClick={handleClose}
          >
            <X size={22} />
          </IconButton>
        </div>

        {image && (
          /* The image is a link that opens full size in a new tab */
          <a
            href={image}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-4 block rounded-control bg-sunken"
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
          <p className="mb-5 whitespace-pre-line text-ink-2">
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
      </div>
    </div>
  );
};
