import { delCookie, fetchWithCache } from "@/utils/helpers";
import { generateTimetable, variantNames, variants } from "@/utils/timetable";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import HorizontalScroll from "./HorizontalScroll";
import Spinner from "./spinner";
import Button, { IconButton } from "./ui/Button";
import Sheet from "./ui/Sheet";

export default function DownloadTimetable({ timetable, section = "" }) {
  const icon = <Download size={20} />;
  const [temp, setTemp] = useState(icon);
  const [user, setUser] = useState({ section });
  const [showModal, setShowModal] = useState(false);
  const [position, setPosition] = useState(0);
  const [room, setRoom] = useState("");
  const handleClick = async () => {
    setTemp(<Spinner />);
    if (!user.section) {
      new Promise(async (resolve, reject) => {
        try {
          await fetchWithCache(
            "/api/user",
            {
              cache: "no-store",
              next: { revalidate: 1 },
            },
            "cache_user",
            { setState: setUser },
          );
        } catch (error) {
          if (error?.error == "Invalid cookie") {
            delCookie();
          }
        } finally {
          resolve(0);
        }
      });
    }
    setRoom(getMostCommonRoom(timetable));
    setTemp(icon);
    setShowModal(true);
    return;
  };
  return (
    <div>
      <IconButton
        label="Download timetable"
        tone="card"
        onClick={() => handleClick()}
      >
        {temp}
      </IconButton>
      <Sheet
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Download timetable"
        subtitle="Swipe or use the arrows to pick a style"
        wide
      >
        <div className="overflow-hidden rounded-control">
          <HorizontalScroll
            elements={variants.map((v, i) => (
              <CreateCanvas
                user={user}
                timetable={timetable}
                variant={v}
                room={room}
                key={i}
              />
            ))}
            position={position}
            setPercentage={() => {}}
            setPosition={setPosition}
            updatePosition={true}
          />
        </div>
        <div className="mt-4 flex items-center justify-between">
          <IconButton
            label="Previous style"
            disabled={position === 0}
            onClick={() => setPosition(position - 1)}
          >
            <ChevronLeft size={20} />
          </IconButton>
          <p aria-live="polite" className="text-center">
            <span className="block font-display text-heading">
              {variantNames[variants[position]]}
            </span>
            <span className="text-small text-fg-3">
              {position + 1} of {variants.length}
            </span>
          </p>
          <IconButton
            label="Next style"
            disabled={position === variants.length - 1}
            onClick={() => setPosition(position + 1)}
          >
            <ChevronRight size={20} />
          </IconButton>
        </div>
        <Button
          className="mt-4 w-full"
          onClick={() => {
            generateTimetable(
              timetable,
              user.section,
              variants[position],
              true,
              room,
            );
          }}
        >
          <Download size={20} aria-hidden />
          Download image
        </Button>
      </Sheet>
    </div>
  );
}
function CreateCanvas({ user, timetable, variant, room }) {
  const canvasRef = useRef(null);
  const [isRendered, setIsRendered] = useState(false);
  useEffect(() => {
    const canvas = generateTimetable(
      timetable,
      user.section,
      variant,
      false,
      room,
    );
    canvas.className = "w-full object-contain";
    canvasRef.current.replaceChildren(canvas);
    setIsRendered(true);
  }, [room, timetable, user, variant]);
  return (
    <div
      ref={canvasRef}
      className="flex flex-col items-center justify-center"
    ></div>
  );
}
function getMostCommonRoom(data) {
  const roomCounts = {};

  Object.values(data).forEach((day) => {
    Object.values(day).forEach((slot) => {
      const room = slot.room;
      if (!room) return;
      roomCounts[room] = (roomCounts[room] || 0) + 1;
    });
  });

  let mostCommonRoom;
  let maxCount = 0;
  Object.entries(roomCounts).forEach(([room, count]: [string, number]) => {
    if (count > maxCount) {
      mostCommonRoom = room;
      maxCount = count;
    }
  });

  return mostCommonRoom;
}
