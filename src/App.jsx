import React, { useState, useReducer, useEffect, useRef } from "react";
import {
  Link,
  Routes,
  Route,
  useLocation,
  useNavigate,
  Navigate,
} from "react-router-dom";
import {
  clock,
  initializeTimes,
  updateTimes,
  validate,
  submitAPI,
} from "./api";

const photo = (key) =>
  window.previewImages?.[key] || "./images/" + key + ".jpg";
const dishes = [
  [
    "salad",
    "Market salad",
    "14",
    "Crisp greens, avocado, chickpeas and cherry tomatoes with a lemon dressing.",
  ],
  [
    "pasta",
    "Basil farfalle",
    "22",
    "Bow-tie pasta tossed with basil pesto, roasted peppers and shaved Parmesan.",
  ],
  [
    "cake",
    "Berry layer cake",
    "9",
    "Vanilla sponge, fresh raspberries and whipped mascarpone.",
  ],
];
function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Little Lemon home">
      <svg width="40" height="46" viewBox="0 0 40 46" aria-hidden="true">
        <path
          fill="#f4ce14"
          d="M6 14Q3 8 11 10C31 4 38 28 33 34Q38 43 28 39C10 44 0 28 6 14"
        />
        <path
          fill="currentColor"
          d="M9 10Q15 -5 35 4Q23 14 9 10M9 10Q0 10 1 1Z"
        />
      </svg>
      Little Lemon
    </Link>
  );
}
function Nav() {
  return (
    <header>
      <nav className="wrap" aria-label="Main">
        <Brand />
        <Link to="/">Home</Link>
        <Link to="/menu">Menu</Link>
        <Link to="/about">About</Link>
        <Link className="btn" to="/booking">
          Reserve a table
        </Link>
      </nav>
    </header>
  );
}
function Menu() {
  return (
    <section className="wrap block">
      <small>From our kitchen</small>
      <h2>This week’s specials</h2>
      <div className="grid">
        {dishes.map(([img, name, price, desc]) => (
          <article key={img}>
            <img src={photo(img)} alt={name} />
            <h3>
              {name} <span>${price}</span>
            </h3>
            <p>{desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
function About() {
  return (
    <section className="wrap split block">
      <div>
        <small>Our story</small>
        <h2>At Little Lemon</h2>
        <p>
          Brothers Mario and Adrian bring the flavors of their Italian childhood
          to Chicago. Mario makes the pasta, Adrian picks the produce, and the
          menu changes with the market.
        </p>
        <Link className="btn" to="/booking">
          Book a table
        </Link>
      </div>
      <img
        src={photo("dining")}
        alt="Dining room with wooden tables and pendant lights"
      />
    </section>
  );
}
function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap split">
          <div>
            <small>Chicago &nbsp; / &nbsp; Mediterranean kitchen</small>
            <h1>Little Lemon</h1>
            <p>
              Handmade pasta, seasonal vegetables and a squeeze of lemon. Join
              us for dinner in the heart of Chicago.
            </p>
            <Link className="btn" to="/booking">
              Reserve a table <span aria-hidden="true">→</span>
            </Link>
          </div>
          <img
            src={photo("pasta")}
            alt="Farfalle with basil pesto and red peppers"
          />
        </div>
      </section>
      <Menu />
      <About />
    </>
  );
}
const pretty = (d) =>
  new Date(d + "T12:00Z").toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
const timeLabel = (t) => Number(t.slice(0, 2)) - 12 + t.slice(2) + " PM";
export function BookingForm({ times, dispatch, initialDate, submitForm }) {
  const [v, set] = useState({
    date: initialDate,
    time: "",
    guests: "2",
    occasion: "Dinner",
    name: "",
    email: "",
  });
  const [seen, touch] = useState({});
  const [busy, loading] = useState(false);
  const [message, warn] = useState("");
  const errors = validate(v, times);
  const now = clock();
  function change(e) {
    const { name, value } = e.target;
    warn("");
    if (name === "date") {
      dispatch({ type: "DATE_CHANGED", date: value });
      set({ ...v, date: value, time: "" });
      touch({ ...seen, time: false });
    } else set({ ...v, [name]: value });
  }
  function field(id, label, tag = "input", attrs = {}, children) {
    const invalid = !!(seen[id] && errors[id]);
    return (
      <div className="field">
        <label htmlFor={id}>{label}</label>
        {React.createElement(
          tag,
          {
            id,
            name: id,
            value: v[id],
            required: true,
            onChange: change,
            onBlur: () => touch((old) => ({ ...old, [id]: true })),
            "aria-invalid": invalid,
            "aria-describedby": invalid ? id + "-error" : undefined,
            ...attrs,
          },
          children,
        )}
        {invalid && (
          <div className="error" id={id + "-error"} role="alert">
            {errors[id]}
          </div>
        )}
      </div>
    );
  }
  async function send(e) {
    e.preventDefault();
    if (busy) return;
    if (Object.keys(errors).length) {
      touch(Object.fromEntries(Object.keys(v).map((k) => [k, true])));
      e.currentTarget.elements.namedItem(Object.keys(errors)[0]).focus();
      return;
    }
    loading(true);
    try {
      if (!(await submitForm(v))) {
        dispatch({ type: "DATE_CHANGED", date: v.date });
        set({ ...v, time: "" });
        warn("This time is no longer available. Please choose another table.");
      }
    } catch {
      warn(
        "Could not save the reservation. Please enable browser storage and try again.",
      );
    } finally {
      loading(false);
    }
  }
  return (
    <form onSubmit={send} noValidate aria-label="Table reservation">
      <fieldset disabled={busy}>
        <legend>Reservation details</legend>
        {field("date", "Choose date", "input", {
          type: "date",
          min: now.date,
          max: now.max,
        })}
        {field("time", "Choose time", "select", {}, [
          <option key="empty" value="">
            Select a time
          </option>,
          ...times.map((t) => (
            <option key={t} value={t}>
              {timeLabel(t)}
            </option>
          )),
        ])}
        <div className="status" role="status">
          {times.length
            ? times.length + " times available · Chicago time"
            : "No times available. Choose another date."}
        </div>
        {field("guests", "Number of guests", "input", {
          type: "number",
          min: 1,
          max: 10,
          step: 1,
        })}
        {field(
          "occasion",
          "Occasion",
          "select",
          {},
          ["Dinner", "Birthday", "Anniversary", "Other"].map((x) => (
            <option key={x}>{x}</option>
          )),
        )}
        {field("name", "Full name", "input", {
          autoComplete: "name",
          maxLength: 80,
        })}
        {field("email", "Email address", "input", {
          type: "email",
          autoComplete: "email",
          maxLength: 254,
        })}
      </fieldset>
      {message && (
        <p className="error" role="alert">
          {message}
        </p>
      )}
      <button className="btn" type="submit" disabled={busy} aria-busy={busy}>
        {busy ? "Reserving…" : "Make your reservation"}
      </button>
    </form>
  );
}
export function BookingPage() {
  const navigate = useNavigate();
  const date = useRef(clock().tomorrow).current;
  const [times, dispatch] = useReducer(updateTimes, date, initializeTimes);
  async function submitForm(data) {
    const reference = await submitAPI(data);
    if (!reference) return false;
    const { date, time, guests, occasion } = data;
    navigate("/confirmed", {
      state: { date, time, guests, occasion, reference },
      replace: true,
    });
    return true;
  }
  return (
    <section className="wrap booking block">
      <div>
        <small>Little Lemon / Chicago</small>
        <h1>Reserve a table</h1>
        <p>
          Join us for dinner from 5 to 10 PM. Choose a table for up to ten
          guests, up to 90 days ahead.
        </p>
        <img alt="Little Lemon dining room" src={photo("dining")} />
        <p className="note">
          Demo only. Use sample contact details. No email will be sent.
        </p>
      </div>
      <BookingForm {...{ times, dispatch, initialDate: date, submitForm }} />
    </section>
  );
}
export function ConfirmedBooking() {
  const { state: s } = useLocation();
  if (!s) return <Navigate to="/booking" replace />;
  return (
    <section className="confirmation wrap block">
      <small>Little Lemon / Chicago</small>
      <h1>Booking confirmed!</h1>
      <p>
        {pretty(s.date)} · {timeLabel(s.time)} Chicago time
      </p>
      <p>
        {s.guests} {s.guests === "1" ? "guest" : "guests"} · {s.occasion}
      </p>
      <p>
        Reference <strong>{s.reference}</strong>
      </p>
      <p className="note">
        This is a practice booking saved only in this browser.
      </p>
      <Link className="btn" to="/">
        Back to home
      </Link>
    </section>
  );
}
export default function App() {
  const { pathname } = useLocation();
  const main = useRef(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    main.current.focus({ preventScroll: true });
    document.title =
      (main.current.querySelector("h1,h2")?.textContent || "Little Lemon") +
      " | Little Lemon Chicago";
  }, [pathname]);
  return (
    <>
      <Nav />
      <main ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/about" element={<About />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/confirmed" element={<ConfirmedBooking />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <span>Chicago · Dinner daily · 5–10 PM</span>
          <Link to="/booking">Reservations</Link>
        </div>
      </footer>
    </>
  );
}
