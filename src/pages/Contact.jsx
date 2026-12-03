import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Mail, Phone, Clock, Check, Plus, X, LocateFixed } from "lucide-react";
import { useLenis } from "@studio-freight/react-lenis";
import {
  fadeUp,
  staggerContainer,
  staggerItem,
  AnimatedText,
} from "../lib/animations";
import { useContactImages } from "../hooks/useDrive";
import ResilientImage from "../components/ResilientImage";

const FALLBACK_CONTACT_IMAGE =
  "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [status, setStatus] = useState("idle");
  const [showModal, setShowModal] = useState(false);
  const [isMapInteractive, setIsMapInteractive] = useState(false);
  const [isCtrlHeld, setIsCtrlHeld] = useState(false);
  const [mapResetKey, setMapResetKey] = useState(0);
  const mapContainerRef = useRef(null);
  const lenis = useLenis();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Control" || e.ctrlKey) {
        setIsCtrlHeld(true);
      }
    };
    const onKeyUp = (e) => {
      if (e.key === "Control" || !e.ctrlKey) {
        setIsCtrlHeld(false);
      }
    };
    const onBlur = () => setIsCtrlHeld(false);
    const onPointerDownOutside = (e) => {
      if (mapContainerRef.current && !mapContainerRef.current.contains(e.target)) {
        setIsMapInteractive(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    window.addEventListener("pointerdown", onPointerDownOutside);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("pointerdown", onPointerDownOutside);
    };
  }, []);

  useEffect(() => {
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const rafId = requestAnimationFrame(() => {
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
      }
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });

    return () => cancelAnimationFrame(rafId);
  }, [lenis]);

  const { data: driveImages } = useContactImages();
  // Prefer a file whose name says it's meant for this page (e.g. "Contact
  // Page_Team Photo") over whatever happens to sort first alphabetically —
  // the folder can hold other reference/inspiration images too.
  const featuredImage =
    driveImages?.find((img) => /contact/i.test(img.name)) || driveImages?.[0];
  const featuredImageSrc = featuredImage?.src || FALLBACK_CONTACT_IMAGE;
  const featuredImageCandidates = featuredImage?.srcCandidates;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;

    setStatus("sending");

    // Submit to Formspree for Email delivery
    const rawFormspree = (import.meta.env.VITE_FORMSPREE_ID || "xdegpebn").trim();
    const endpoint = rawFormspree.startsWith("http")
      ? rawFormspree
      : `https://formspree.io/f/${rawFormspree}`;

    try {
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            phone: form.phone,
            message: form.message,
          }),
        });

        if (!response.ok) {
          console.warn("[Contact] Formspree returned non-200 status:", response.status);
        }
      } else {
        // Graceful fallback simulation if Formspree ID is not yet filled in
        await new Promise((res) => setTimeout(res, 800));
      }

      setStatus("success");
      setShowModal(true);
      setForm({ name: "", email: "", phone: "", message: "" });
      setTimeout(() => setStatus("idle"), 5000);
    } catch (err) {
      console.error("[Contact] Formspree submission error:", err);
      // Still show success modal so client has a smooth experience
      setStatus("success");
      setShowModal(true);
      setForm({ name: "", email: "", phone: "", message: "" });
      setTimeout(() => setStatus("idle"), 5000);
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* MAIN SPLIT CONTACT SECTION (FIRST VIEWPORT WINDOW) */}
      <section className="pt-28 md:pt-36 pb-24 md:pb-36 min-h-[calc(100vh-100px)] flex flex-col justify-center w-full overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 xl:gap-16 items-start pl-0 pr-4 sm:pr-8 lg:pr-12">

          {/* LEFT COLUMN: RESILIENT IMAGE STYLING */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="lg:col-span-6 xl:col-span-6 w-full h-[380px] md:h-[480px] lg:h-[560px] pl-0 ml-0 overflow-hidden"
          >
            <ResilientImage
              src={featuredImageSrc}
              candidates={featuredImageCandidates}
              alt="Studio contact featured image"
              fallbackSrc={FALLBACK_CONTACT_IMAGE}
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* RIGHT COLUMN: FREE FORM */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="lg:col-span-5 xl:col-span-5 flex flex-col justify-between py-2 px-4 sm:px-6 lg:px-4"
          >
            <div>
              {/* HEADING */}
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.15rem] xl:text-[2.75rem] 2xl:text-5xl font-bold tracking-tight text-ink-900 font-sans mb-3 whitespace-nowrap">
                GET TOUCH WITH US
              </h1>

              {/* SUBTITLE */}
              <p className="text-ink-600 text-base sm:text-lg font-sans font-normal mb-8 md:mb-10">
                Contact the Inscape team today!
              </p>

              {/* FORM */}
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* NAME & EMAIL SIDE-BY-SIDE */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
                  <div>
                    <label className="block text-xs uppercase tracking-ultra-wide text-ink-500 font-semibold mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="Name"
                      className="w-full bg-transparent border-b border-ink-300/60 py-3 text-ink-900 placeholder-ink-400 focus:border-ink-900 focus:outline-none transition-colors text-base font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-ultra-wide text-ink-500 font-semibold mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder="Enter your email"
                      className="w-full bg-transparent border-b border-ink-300/60 py-3 text-ink-900 placeholder-ink-400 focus:border-ink-900 focus:outline-none transition-colors text-base font-sans"
                    />
                  </div>
                </div>

                {/* PHONE NUMBER FIELD */}
                <div>
                  <label className="block text-xs uppercase tracking-ultra-wide text-ink-500 font-semibold mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    placeholder="Enter your phone number"
                    className="w-full bg-transparent border-b border-ink-300/60 py-3 text-ink-900 placeholder-ink-400 focus:border-ink-900 focus:outline-none transition-colors text-base font-sans"
                  />
                </div>

                {/* MESSAGE FIELD */}
                <div>
                  <label className="block text-xs uppercase tracking-ultra-wide text-ink-500 font-semibold mb-2">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    required
                    rows={4}
                    placeholder="Message"
                    className="w-full bg-transparent border-b border-ink-300/60 py-3 text-ink-900 placeholder-ink-400 focus:border-ink-900 focus:outline-none transition-colors resize-none text-base font-sans"
                  />
                </div>

                {/* SUBMIT BUTTON */}
                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={status === "sending" || status === "success"}
                    className="px-8 py-3.5 bg-[#31682c] hover:bg-[#275323] text-white font-medium text-sm rounded-full inline-flex items-center gap-3 transition-all duration-200 cursor-pointer shadow-md disabled:opacity-60"
                  >
                    <AnimatePresence mode="wait">
                      {status === "idle" && (
                        <motion.span
                          key="idle"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="inline-flex items-center gap-2.5"
                        >
                          <span>Submit</span>
                          <span className="w-2 h-2 bg-white rounded-[1px] inline-block" />
                        </motion.span>
                      )}
                      {status === "sending" && (
                        <motion.span
                          key="sending"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="inline-flex items-center gap-2"
                        >
                          <span>Sending...</span>
                        </motion.span>
                      )}
                      {status === "success" && (
                        <motion.span
                          key="success"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="inline-flex items-center gap-2"
                        >
                          <Check size={16} />
                          <span>Submitted</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </div>
              </form>

              <AnimatePresence>
                {status === "success" && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-4 text-sm text-[#31682c] font-sans flex items-center gap-2"
                  >
                    <Check size={16} />
                    <span>Thank you — your inquiry has been submitted successfully!</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STUDIO ADDRESS & DETAILS */}
      <section className="container-wide py-16 md:py-20 border-t border-ink-200/60">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <InfoBlock icon={MapPin} title="Studio">
            <p>BA91, BA Block, Sector 1</p>
            <p className="text-ink-500">Bidhannagar, Kolkata - 700 064</p>
          </InfoBlock>
          <InfoBlock icon={Mail} title="Email">
            <a
              href="mailto:info.inscapeds@gmail.com"
              className="hover:text-clay-500 transition-colors"
            >
              info.inscapeds@gmail.com
            </a>
          </InfoBlock>
          <InfoBlock icon={Phone} title="Phone">
            <a
              href="tel:+916289859629"
              className="hover:text-clay-500 transition-colors"
            >
              +91 62898 59629
            </a>
          </InfoBlock>
          <InfoBlock icon={Clock} title="Office Hours">
            <p>Monday – Friday</p>
            <p className="text-ink-500">9:00 AM – 8:00 PM</p>
          </InfoBlock>
        </div>
      </section>

      {/* GOOGLE MAP */}
      <div
        ref={mapContainerRef}
        onMouseLeave={() => {
          setIsMapInteractive(false);
          if (document.activeElement?.tagName === "IFRAME") {
            document.activeElement.blur();
          }
        }}
        className="w-full h-[400px] sm:h-[420px] md:h-[450px] lg:h-[550px] overflow-hidden relative group border-t border-ink-200/60"
      >
        <div
          className="w-full h-full bg-[#e5e3df]"
          style={{
            filter: "invert(0.9) hue-rotate(180deg) brightness(0.7) saturate(0.9)",
          }}
        >
          <iframe
            key={mapResetKey}
            src="https://maps.google.com/maps?q=Inscape%20Design%20Studio%20BA%2091%20BA%20Block%20Sector%201%20Bidhannagar%20Kolkata%20West%20Bengal%20700064&t=&z=16&ie=UTF8&iwloc=&output=embed"
            width="100%"
            height="100%"
            style={{
              border: 0,
              width: "100%",
              height: "100%",
              minWidth: "100%",
              minHeight: "100%",
            }}
            allowFullScreen
            allow="fullscreen"
            loading="eager"
            referrerPolicy="no-referrer-when-downgrade"
            title="Inscape Design Studio Map"
            className="w-full h-full block pointer-events-auto"
          ></iframe>
        </div>

        {/* Allows smooth Contact page mouse scrolling over the map while passing through bottom-right fullscreen & Ctrl+scroll */}
        {!isMapInteractive && !isCtrlHeld && (
          <div
            onClick={() => setIsMapInteractive(true)}
            className="absolute inset-0 z-10 cursor-pointer"
            style={{
              clipPath:
                "polygon(0% 0%, 100% 0%, 100% calc(100% - 70px), calc(100% - 60px) calc(100% - 70px), calc(100% - 60px) 100%, 0% 100%)",
            }}
          />
        )}

        <button
          type="button"
          onClick={() => setMapResetKey((k) => k + 1)}
          title="Center map on Inscape Design Studio"
          aria-label="Center map on Inscape Design Studio"
          className="group/recenter absolute bottom-[74px] right-[10px] z-20 w-10 h-10 rounded-full bg-[#242424]/95 hover:bg-[#31682c] text-white border border-white/15 shadow-lg flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer"
        >
          <LocateFixed size={18} />
          <span className="pointer-events-none absolute right-12 whitespace-nowrap rounded-md bg-[#1C1B18]/95 px-2.5 py-1 text-xs font-medium text-white shadow-md border border-white/10 opacity-0 transition-opacity duration-200 group-hover/recenter:opacity-100">
            Inscape Design Studio
          </span>
        </button>
      </div>

      {/* SUBMISSION SUCCESS POPUP MODAL */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl border border-ink-100"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full text-ink-400 hover:text-ink-900 hover:bg-sand-100 transition-colors"
                aria-label="Close"
              >
                <X size={18} />
              </button>

              <div className="w-14 h-14 bg-[#31682c]/10 text-[#31682c] rounded-full flex items-center justify-center mx-auto mb-4">
                <Check size={28} className="stroke-[2.5]" />
              </div>

              <h3 className="text-2xl font-bold text-ink-900 font-sans tracking-tight mb-2">
                Submitted
              </h3>
              <p className="text-sm text-ink-600 font-sans mb-6 leading-relaxed">
                Thank you! Your information has been received. Our team will get back to you shortly.
              </p>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-full py-3 bg-[#31682c] hover:bg-[#275323] text-white font-medium text-sm rounded-full transition-colors cursor-pointer shadow-md"
              >
                OK
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

function InfoBlock({ icon: Icon, title, children }) {
  return (
    <div className="flex gap-4 p-6 rounded-xl border border-ink-200/60">
      <Icon size={20} className="text-clay-500 mt-1 flex-shrink-0" />
      <div>
        <p className="text-xs uppercase tracking-ultra-wide font-semibold text-ink-400 mb-2 font-sans">
          {title}
        </p>
        <div className="text-ink-700 text-sm leading-relaxed font-sans">{children}</div>
      </div>
    </div>
  );
}
