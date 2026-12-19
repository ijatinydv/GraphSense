"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "../app/home.module.css";

const HomeModelViewer = dynamic(() => import("./HomeModelViewer"), {
  ssr: false,
  loading: () => <p role="status">Loading interactive model…</p>,
});

export default function HomeModel() {
  const [active, setActive] = useState(false);
  const poster = useRef<HTMLButtonElement>(null);
  const interacted = useRef(false);
  useEffect(() => {
    if (!active && interacted.current)
      poster.current?.focus({ preventScroll: true });
  }, [active]);
  return (
    <div className={styles.modelFrame}>
      {active ? (
        <div className={styles.modelInteractive}>
          <HomeModelViewer />
          <button
            className={styles.modelClose}
            onClick={() => setActive(false)}
          >
            Close interactive model
          </button>
        </div>
      ) : (
        <button
          ref={poster}
          className={styles.modelPoster}
          aria-label="Rotate sample model"
          onClick={() => {
            interacted.current = true;
            setActive(true);
          }}
        >
          <Image
            src="/examples/tank-preview.png"
            width={360}
            height={280}
            unoptimized
            alt="3D render of the generated tank model"
          />
          <span>
            Rotate sample model <span aria-hidden="true">↗</span>
          </span>
        </button>
      )}
    </div>
  );
}
