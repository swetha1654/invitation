import { useCallback, useEffect, useMemo, useState } from "react";
import type { WeddingEvent } from "./data/events";
import { GUEST_TOKENS, getEventsForTier } from "./data/events";
import FallingLeaves from "./components/FallingLeaves";
import GateOverlay from "./components/gate/GateOverlay";
import ScrollHint from "./components/ScrollHint";
import Hero from "./components/hero/Hero";
import EventTimeline from "./components/events/EventTimeline";
import InfoModal from "./components/events/InfoModal";
import Countdown from "./components/Countdown";
import Location from "./components/Location";
import Footer from "./components/Footer";
import Lightbox from "./components/lightbox/Lightbox";
import NotInvited from "./components/NotInvited";
import { WEDDING } from "./data/config";

const WEDDING_DAY_EVENT_IDS = new Set(["muhurtham", "reception"]);
const DECEMBER_3_EVENT_IDS = new Set(["devarasamaradhane", "mehendi"]);

export default function App() {
  const events = useMemo(() => {
    const token = window.location.hash.replace("#", "");
    const tier = GUEST_TOKENS[token];
    return tier ? getEventsForTier(tier) : null;
  }, []);

  const [revealed, setRevealed] = useState(false);
  const [gateVisible, setGateVisible] = useState(true);
  const [lightboxEvent, setLightboxEvent] = useState<WeddingEvent | null>(null);
  const [infoEvent, setInfoEvent] = useState<WeddingEvent | null>(null);
  const [revealedCards, setRevealedCards] = useState<Set<string>>(new Set());

  // Sync body classes for CSS rules in index.css
  useEffect(() => {
    document.body.classList.toggle("locked", !revealed);
    document.body.classList.toggle("revealed", revealed);
  }, [revealed]);

  useEffect(() => {
    document.body.classList.toggle(
      "lb-open",
      lightboxEvent !== null || infoEvent !== null,
    );
  }, [lightboxEvent, infoEvent]);

  const handleRevealCard = useCallback((id: string) => {
    setRevealedCards((prev) => new Set([...prev, id]));
  }, []);

  const handleClose = useCallback(() => setLightboxEvent(null), []);
  const handleInfoClose = useCallback(() => setInfoEvent(null), []);

  // All hooks must run before this — early return happens after
  if (!events) return <NotInvited />;

  const includesDecember3Events = events.some((e) =>
    DECEMBER_3_EVENT_IDS.has(e.id),
  );
  const includesHaldi = events.some((e) => e.id === "haldi");
  const dateLabel = includesDecember3Events
    ? includesHaldi
      ? "29th November, 3rd, 5th & 6th December 2026"
      : "3rd, 5th & 6th December 2026"
    : includesHaldi
      ? "29th November, 5th & 6th December 2026"
      : events.every((e) => WEDDING_DAY_EVENT_IDS.has(e.id))
        ? WEDDING.weddingDayLabel
        : WEDDING.dateLabel;
  const venueLabel = includesDecember3Events
    ? "Multiple venues"
    : includesHaldi
      ? "Farmhouse Collective & Sindhoor Convention Hall, JP Nagar, Bengaluru"
      : WEDDING.venue;

  return (
    <>
      <FallingLeaves active={revealed} />

      {gateVisible && (
        <GateOverlay
          onOpen={() => setRevealed(true)}
          onClosed={() => setGateVisible(false)}
        />
      )}

      {revealed && (
        <main id="invitation">
          <Hero dateLabel={dateLabel} venueLabel={venueLabel} />
          <EventTimeline
            events={events}
            onCardOpen={setLightboxEvent}
            onInfoOpen={setInfoEvent}
            revealedCards={revealedCards}
          />
          <Location events={events} />
          <Countdown />
          <Footer />
        </main>
      )}

      {revealed && <ScrollHint />}

      <Lightbox
        event={lightboxEvent}
        onClose={handleClose}
        onReveal={handleRevealCard}
        revealedCards={revealedCards}
      />

      <InfoModal event={infoEvent} onClose={handleInfoClose} />
    </>
  );
}
