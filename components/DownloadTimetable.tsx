import { delCookie, fetchWithCache } from "@/utils/helpers";
import { generateTimetable, variants } from "@/utils/timetable";
import { Download } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import HorizontalScroll from "./HorizontalScroll";
import CustomModal from "./Modal";
import Spinner from "./spinner";
import Button, { IconButton } from "./ui/Button";

export default function DownloadTimetable({ timetable, section = "" }) {
  const icon = <Download size={22} />;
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
            { setState: setUser }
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
      <IconButton label="Download timetable" onClick={() => handleClick()}>
        {temp}
      </IconButton>
      {user && timetable && (
        <CustomModal
          isOpen={showModal}
          onRequestClose={() => setShowModal(false)}
          label="Download timetable"
        >
          {showModal && (
            <div className="flex w-[calc(100vw-2rem)] max-w-3xl flex-col items-center gap-4 rounded-panel bg-raised p-4 text-ink">
              <div className="w-full">
                <h2 className="text-heading">Download timetable</h2>
                <p className="text-small text-ink-2">
                  Swipe to pick a style. {position + 1} of {variants.length}
                </p>
              </div>
              <HorizontalScroll
                elements={variants.map((v, i) => {
                  return (
                    <CreateCanvas
                      user={user}
                      timetable={timetable}
                      variant={v}
                      room={room}
                      key={i}
                    />
                  );
                })}
                position={position}
                setPercentage={() => {}}
                setPosition={setPosition}
                updatePosition={true}
              />
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowModal(false);
                  }}
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    generateTimetable(
                      timetable,
                      user.section,
                      variants[position],
                      true,
                      room
                    );
                  }}
                >
                  Download
                </Button>
              </div>
            </div>
          )}
        </CustomModal>
      )}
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
      room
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
