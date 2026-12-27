"use client";

import { useEffect } from "react";
import { startEntrance } from "./entrance-engine";

// The overlay and skip button for the intro; the replay buttons live in the page footer. The engine fills in the words and drives every frame.
export default function Entrance({ words }: { words: string[] }) {
  useEffect(() => startEntrance(words), [words]);

  return (
    <>
      <div id="stage" aria-hidden="true" hidden>
        <div className="layer" id="layerA" />
        <div id="dot" />
        <div className="layer" id="layerB" />
      </div>
      <svg id="fx" width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" />
      <div className="controls">
        <button id="skip" type="button" hidden>
          Skip intro
        </button>
      </div>
    </>
  );
}
