"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import CursorFX from "./CursorFX";

const SERVICE_TABS = [
  {
    id: "mobile",
    label: "Mobile App Development",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="7" y="2.5" width="10" height="19" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M11 18.5h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
    title: "Native, cross-platform & immersive mobile experiences",
    description:
      "We design and engineer high-performance apps for iOS, Android and emerging platforms — from consumer marketplaces to field apps used by government teams every day.",
    features: [
      "User-centric UX with offline-first capabilities",
      "Secure payments, e-KYC and push notifications",
      "App Store & Play Store submission support",
    ],
    tags: [
      "iPhone App Development",
      "Android App Development",
      "Flutter App Development",
      "Cross-Platform Apps",
      "AR App Development",
      "VR App Development",
    ],
  },
  {
    id: "web",
    label: "Web Development",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M4 5h16v11H4zM2 19h20M9 16v3M15 16v3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
    title: "Fast, secure and scalable web platforms",
    description:
      "Whether it is a citizen service portal, a SaaS dashboard or a content-driven website, we build responsive web products that perform under real-world traffic.",
    features: [
      "Accessible interfaces following WCAG 2.1 guidelines",
      "API-first architecture ready for integrations",
      "Hosting, monitoring and performance optimisation",
    ],
    tags: [
      "PHP Web Development",
      "WordPress Development",
      "CodeIgniter Development",
      "Laravel Development",
      "Angular Development",
      "Node.js Development",
    ],
  },
  {
    id: "game",
    label: "Game Development",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6 8h12a4 4 0 014 4v2a4 4 0 01-7.2 2.4L14 15h-4l-.8 1.4A4 4 0 012 14v-2a4 4 0 014-4z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M8 11v4M6 13h4M15.5 12h.01M17.5 14h.01"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
    title: "Immersive 2D, 3D, AR & VR game development",
    description:
      "Our game studio turns ideas into engaging interactive experiences for mobile, desktop and headset platforms, including training simulations for institutions.",
    features: [
      "Unity-powered 2D/3D games with polished art direction",
      "AR/VR learning and simulation modules",
      "Cross-device performance tuning and analytics",
    ],
    tags: [
      "iOS Game Development",
      "Android Game Development",
      "2D / 3D Game Development",
      "AR Game Development",
      "VR Game Development",
      "Windows & Mac Games",
    ],
  },
  {
    id: "enterprise",
    label: "Enterprise Solutions",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-5h2v5M13 21v-5h2v5M9 11h2M13 11h2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
    title: "Digital systems that streamline how organisations work",
    description:
      "We help startups validate ideas quickly and help established organisations modernise operations with tailored platforms and clean, maintainable code.",
    features: [
      "MVP builds ready for investor demos and early users",
      "ERP, CRM and CMS platforms tailored to your workflow",
      "Conversion-focused e-commerce and design systems",
    ],
    tags: [
      "Startup MVP Development",
      "ERP Solutions",
      "CRM Solutions",
      "CMS Solutions",
      "E-commerce Solutions",
      "UI/UX Design",
    ],
  },
];

const TECH_TABS = [
  {
    id: "t-mobile",
    label: "Mobile",
    items: ["Swift", "Objective-C", "Kotlin", "Java", "Flutter", "React Native", "ARKit", "ARCore", "Unity", "Oculus VR", "Mixed Reality"],
  },
  {
    id: "t-web",
    label: "Web",
    items: ["PHP", "WordPress", "CodeIgniter", "Laravel", "Node.js", "Angular", "React", "Next.js", "TypeScript", "HTML5", "CSS3", "jQuery", "Bootstrap"],
  },
  {
    id: "t-cloud",
    label: "Cloud & DevOps",
    items: ["AWS", "Azure", "Google Cloud", "Firebase", "Docker", "Kubernetes", "Terraform", "CI/CD", "Nginx", "Linode", "iCloud"],
  },
  {
    id: "t-data",
    label: "Database",
    items: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "SQLite", "Elasticsearch", "Prisma", "GraphQL", "REST APIs"],
  },
  {
    id: "t-design",
    label: "Design",
    items: ["Figma", "Adobe XD", "Illustrator", "Photoshop", "After Effects", "Sketch", "InVision", "Prototyping"],
  },
  {
    id: "t-collab",
    label: "Collaboration",
    items: ["Jira", "Trello", "Slack", "Asana", "Basecamp", "Bitbucket", "GitHub", "Google Meet", "Teams"],
  },
];

const SOLUTIONS = [
  {
    title: "On-Demand Solutions",
    iconClass: "icon-pink",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M5 17h14l-1.5-5.5a4 4 0 00-3.9-3H10.4a4 4 0 00-3.9 3L5 17zM7 17v2M17 17v2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="8.5" cy="14" r="1" fill="currentColor" />
        <circle cx="15.5" cy="14" r="1" fill="currentColor" />
      </svg>
    ),
    description: "Real-time booking, dispatch and tracking platforms for service businesses.",
    items: ["Taxi & ride booking", "Food delivery", "Car wash & home services", "Service provider marketplaces"],
  },
  {
    title: "Industry Solutions",
    iconClass: "icon-violet",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 21V9l8-5 8 5v12M9 21v-6h6v6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9 11h2M13 11h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
    description: "Compliance-aware platforms designed for regulated sectors and large organisations.",
    items: ["Real estate & property portals", "Banking & finance", "Travel & tourism", "Health & fitness"],
  },
  {
    title: "Social & Communication",
    iconClass: "icon-cyan",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M21 12a8 8 0 01-11.6 7.1L4 20l1.2-4.9A8 8 0 1121 12z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M9 11h6M9 14h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
    description: "Engaging community products with feeds, messaging and moderation tools.",
    items: ["Social media platforms", "Dating & matchmaking apps", "Instant messaging", "Media & entertainment"],
  },
  {
    title: "Other Solutions",
    iconClass: "icon-emerald",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 2l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9L12 3z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    ),
    description: "Specialised products for engagement, automation and customer support.",
    items: ["Fantasy sports platforms", "AI chatbots & assistants", "E-commerce marketplaces", "Logistics & fleet tracking"],
  },
];

const GOV_PROJECTS = [
  {
    title: "Citizen Service Portals",
    text: "Single-window access to certificates, applications, grievances and status tracking with SMS/email notifications.",
    width: "92%",
    note: "92% citizen adoption after rollout",
  },
  {
    title: "Land Records & Revenue Systems",
    text: "Digitised land records, mutation workflows, GIS mapping and secure public search with audit history.",
    width: "88%",
    note: "88% faster record resolution",
  },
  {
    title: "Tender & Procurement Platforms",
    text: "Transparent e-tendering with bidder onboarding, digital signatures, evaluation workflows and MIS reports.",
    width: "95%",
    note: "95% process transparency score",
  },
  {
    title: "Public Health & Welfare Delivery",
    text: "Beneficiary management, scheme enrolment, hospital information systems and real-time stock monitoring.",
    width: "90%",
    note: "90% reduction in manual paperwork",
  },
  {
    title: "Municipal & Smart City Dashboards",
    text: "Integrated command centres for water, waste, traffic, grievances and project progress tracking.",
    width: "87%",
    note: "87% faster issue response time",
  },
  {
    title: "Education & Institutional Portals",
    text: "Admissions, scholarships, attendance, examinations and parent communication for schools and universities.",
    width: "91%",
    note: "91% user satisfaction rating",
  },
];

const PROCESS_STEPS = [
  {
    phase: "Phase 01",
    title: "Research & Strategy",
    text: "We start by understanding your users, compliance needs and business goals.",
    points: [
      "Stakeholder interviews & product planning",
      "Feature list development & prioritisation",
      "User flow definition and roadmap",
    ],
  },
  {
    phase: "Phase 02",
    title: "Product Design",
    text: "Accessible, brand-consistent interfaces validated with real users before a line of code.",
    points: ["Brand & visual language", "UX/UI design and design system", "Interactive clickable prototype"],
  },
  {
    phase: "Phase 03",
    title: "Engineering",
    text: "Agile sprints with secure coding, continuous testing and integration with existing systems.",
    points: ["Backend & API development", "Mobile app and web platform build", "QA testing, security review & analytics"],
  },
  {
    phase: "Phase 04",
    title: "Launch & Growth",
    text: "Deployment, staff training and continuous improvement backed by clear SLAs.",
    points: [
      "App Store / Play Store setup & approvals",
      "Ongoing measurement & prioritisation",
      "Agile planning & release management",
    ],
  },
];

const PRICING = [
  {
    tag: "Flexible",
    title: "Part-Time Hiring",
    text: "Hire a dedicated developer or designer for a fixed part-time schedule — ideal for ongoing improvements.",
    features: [
      "4 productive hours per day",
      "Dedicated point of contact",
      "Monthly progress reporting",
      "Ideal for maintenance & enhancement",
    ],
    featured: false,
    cta: "Enquire Now",
  },
  {
    tag: "Most popular",
    title: "Full-Time Hiring",
    text: "Get a full-time, dedicated product team that works exclusively on your project every working day.",
    features: [
      "8 productive hours per day",
      "Dedicated project manager",
      "Daily stand-ups & weekly demos",
      "Ideal for end-to-end product builds",
    ],
    featured: true,
    cta: "Discuss Requirement",
  },
  {
    tag: "Pay as you go",
    title: "Hourly Hiring",
    text: "Engage our specialists by the hour for audits, bug fixes, consultations or short feature sprints.",
    features: [
      "Flexible monthly hour blocks",
      "Transparent time tracking",
      "Quick ramp-up and ramp-down",
      "Ideal for small tasks & consulting",
    ],
    featured: false,
    cta: "Book a Call",
  },
];

const FILTERS = [
  { id: "all", label: "All" },
  { id: "gov", label: "Government" },
  { id: "web", label: "Web" },
  { id: "mobile", label: "Mobile" },
  { id: "immersive", label: "AR/VR & Games" },
];

const TESTIMONIALS = [
  {
    quote:
      "InfiCore delivered our citizen portal ahead of schedule. Adoption crossed 90% within three months and support has been outstanding.",
    name: "Program Director",
    org: "State e-Governance Mission",
  },
  {
    quote:
      "Their team understood our compliance requirements from day one. The tendering platform is transparent, fast and easy to audit.",
    name: "Chief Procurement Officer",
    org: "Public Works Department",
  },
  {
    quote:
      "From UX research to cloud deployment, the execution was seamless. Our field teams now complete inspections in half the time.",
    name: "Municipal Commissioner",
    org: "Smart City Corporation",
  },
  {
    quote:
      "InfiCore took our MVP from idea to launch in ten weeks. The Flutter app is smooth, and the team felt like an extension of ours.",
    name: "Founder",
    org: "Health-tech Startup",
  },
];

const TYPE_PHRASES = ["mobile & web", "startups & enterprises", "government & citizens", "AR/VR & games"];

const SEARCH_ITEMS = [
  {
    title: "Admin Login / Admin Dashboard",
    description: "Register with email + mobile, verify OTP and manage contact enquiries.",
    href: "/admin",
    tag: "Admin",
    keywords:
      "admin administrator login register signin sign in dashboard backend otp panel manage enquiries contact inbox",
  },
  {
    title: "Services",
    description: "Mobile app, web, game, AR/VR and enterprise development.",
    href: "#services",
    tag: "Section",
    keywords:
      "services mobile app web development game ar vr enterprise flutter react next node",
  },
  {
    title: "Industry Solutions",
    description: "Software for healthcare, education, retail, logistics and government.",
    href: "#solutions",
    tag: "Section",
    keywords: "solutions industries healthcare education retail logistics fintech",
  },
  {
    title: "Government & E-Governance",
    description: "Citizen-first portals with security and audit trails.",
    href: "#government",
    tag: "Section",
    keywords: "government e-governance egovernance public sector citizen portal tender",
  },
  {
    title: "Delivery Process",
    description: "From discovery to launch and continuous support.",
    href: "#process",
    tag: "Section",
    keywords: "process timeline delivery discovery design develop launch support",
  },
  {
    title: "Technologies",
    description: "Our stack: React, Next.js, Node.js, PostgreSQL and more.",
    href: "#tech",
    tag: "Section",
    keywords: "technologies tech stack react next.js node.js postgresql flutter aws",
  },
  {
    title: "Engagement Models",
    description: "Hire our team part-time, full-time or hourly.",
    href: "#engagement",
    tag: "Section",
    keywords: "engagement models pricing hire hourly part time full time dedicated",
  },
  {
    title: "Portfolio",
    description: "Selected projects delivered for government and enterprise clients.",
    href: "#portfolio",
    tag: "Section",
    keywords: "portfolio projects work case studies government mobile web",
  },
  {
    title: "About InfiCore",
    description: "Who we are and why teams choose us.",
    href: "#about",
    tag: "Section",
    keywords: "about company team why choose us testimonials reviews",
  },
  {
    title: "Contact Us",
    description: "Get a free quote — add your contact number and project details.",
    href: "#contact",
    tag: "Section",
    keywords: "contact quote enquiry email phone number message support talk",
  },
];

const EMPTY_FORM = { name: "", email: "", phone: "", service: "", budget: "", message: "" };

export default function HomeClient({ projects }) {
  const [navOpen, setNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [backVisible, setBackVisible] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [activeService, setActiveService] = useState(SERVICE_TABS[0].id);
  const [serviceAuto, setServiceAuto] = useState(true);
  const [servicePaused, setServicePaused] = useState(false);
  const [activeTech, setActiveTech] = useState(TECH_TABS[0].id);
  const [filter, setFilter] = useState("all");
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [testimonialPaused, setTestimonialPaused] = useState(false);
  const [typed, setTyped] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);
  const [newsEmail, setNewsEmail] = useState("");
  const [newsMsg, setNewsMsg] = useState({ type: "", text: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [year] = useState(new Date().getFullYear());

  const scrollBarRef = useRef(null);
  const canvasRef = useRef(null);
  const heroRef = useRef(null);
  const heroGlowRef = useRef(null);
  const timelineRef = useRef(null);
  const searchWrapRef = useRef(null);

  /* ---------- Header scroll state, progress bar, active nav, back-to-top ---------- */
  useEffect(() => {
    const ids = ["services", "solutions", "process", "portfolio", "contact"];
    const onScroll = () => {
      const y = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docH > 0 ? Math.min(100, (y / docH) * 100) : 0;
      if (scrollBarRef.current) scrollBarRef.current.style.width = progress + "%";
      setScrolled(y > 24);
      setBackVisible(y > 600);

      let current = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      setActiveSection(current);

      // Scroll-driven process timeline: fill line + light up steps
      const tl = timelineRef.current;
      if (tl) {
        const rect = tl.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (window.innerHeight * 0.62 - rect.top) / rect.height));
        tl.style.setProperty("--progress", p.toFixed(4));
        const items = tl.querySelectorAll(".timeline-item");
        for (const item of items) {
          const r = item.getBoundingClientRect();
          item.classList.toggle("lit", r.top + 34 < window.innerHeight * 0.62);
        }
      }

      // Gentle parallax on the hero glow as you scroll away
      if (heroGlowRef.current && y < window.innerHeight * 1.5) {
        heroGlowRef.current.style.translate = `0 ${Math.min(y * 0.18, 220).toFixed(1)}px`;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  /* ---------- Auto-rotate service tabs (until the user interacts) ---------- */
  useEffect(() => {
    if (!serviceAuto || servicePaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setActiveService((cur) => {
        const idx = SERVICE_TABS.findIndex((t) => t.id === cur);
        return SERVICE_TABS[(idx + 1) % SERVICE_TABS.length].id;
      });
    }, 6500);
    return () => clearInterval(timer);
  }, [serviceAuto, servicePaused]);

  /* ---------- Scroll reveal ---------- */
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(".reveal"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    els.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;
      const siblings = Array.from(parent.querySelectorAll(":scope > .reveal"));
      if (siblings.length > 1) {
        const pos = siblings.indexOf(el);
        el.style.setProperty("--delay", Math.min(pos, 5) * 85 + "ms");
      }
    });

    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }

    const obs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  /* ---------- Counters & progress bars ---------- */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const animateCounter = (el) => {
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const suffix = el.dataset.suffix || "";
      if (Number.isNaN(target)) return;
      const format = (v) =>
        v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
      if (reduce) {
        el.textContent = format(target);
        return;
      }
      const start = performance.now();
      const duration = 1600;
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        el.textContent = format(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const counters = Array.from(document.querySelectorAll("[data-count]"));
    const bars = Array.from(document.querySelectorAll(".meter span, .bar span"));

    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCounter);
      bars.forEach((b) => b.classList.add("animate"));
      return;
    }

    const counterObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.45 }
    );
    counters.forEach((el) => counterObs.observe(el));

    const barObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    bars.forEach((b) => barObs.observe(b));

    return () => {
      counterObs.disconnect();
      barObs.disconnect();
    };
  }, []);

  /* ---------- Typewriter ---------- */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(TYPE_PHRASES[0]);
      return;
    }
    let phraseIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timer = null;

    const loop = () => {
      const phrase = TYPE_PHRASES[phraseIdx];
      if (!deleting) {
        charIdx++;
        setTyped(phrase.slice(0, charIdx));
        if (charIdx === phrase.length) {
          deleting = true;
          timer = setTimeout(loop, 1900);
          return;
        }
        timer = setTimeout(loop, 65 + Math.random() * 45);
      } else {
        charIdx--;
        setTyped(phrase.slice(0, charIdx));
        if (charIdx === 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % TYPE_PHRASES.length;
          timer = setTimeout(loop, 350);
          return;
        }
        timer = setTimeout(loop, 32);
      }
    };
    timer = setTimeout(loop, 700);
    return () => clearTimeout(timer);
  }, []);

  /* ---------- Hero particle network canvas ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !canvas.getContext) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    const pointer = { x: -9999, y: -9999 };
    const COLORS = ["#f472b6", "#a78bfa", "#22d3ee"];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const density = Math.min(90, Math.max(28, Math.floor((width * height) / 17000)));
      particles = Array.from({ length: density }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.7 + 0.7,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const linkDist = Math.min(150, Math.max(95, width / 9));
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        const dxp = p.x - pointer.x;
        const dyp = p.y - pointer.y;
        const distP = Math.hypot(dxp, dyp);
        if (distP < 110 && distP > 0.01) {
          p.x += (dxp / distP) * 0.8;
          p.y += (dyp / distP) * 0.8;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.85;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = "#8b7cf6";
            ctx.globalAlpha = (1 - dist / linkDist) * 0.28;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };

    const start = () => {
      if (rafId == null) draw();
    };
    const stop = () => {
      if (rafId != null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    resize();
    start();

    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    };
    const onPointerMove = (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    window.addEventListener("resize", onResize);
    if (hero) {
      hero.addEventListener("pointermove", onPointerMove);
      hero.addEventListener("pointerleave", onPointerLeave);
    }
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      if (hero) {
        hero.removeEventListener("pointermove", onPointerMove);
        hero.removeEventListener("pointerleave", onPointerLeave);
      }
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  /* ---------- Testimonials auto-rotate ---------- */
  useEffect(() => {
    if (testimonialPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setActiveTestimonial((i) => (i + 1) % TESTIMONIALS.length);
    }, 5600);
    return () => clearInterval(timer);
  }, [testimonialPaused]);

  /* ---------- Escape closes mobile nav ---------- */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setNavOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 760) setNavOpen(false);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  /* ---------- Site search ---------- */
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const terms = q.split(/\s+/).filter(Boolean);
    return SEARCH_ITEMS.map((item) => {
      const title = item.title.toLowerCase();
      const keywords = item.keywords.toLowerCase();
      const haystack = `${title} ${item.description.toLowerCase()} ${keywords}`;
      let score = 0;
      for (const term of terms) {
        if (!haystack.includes(term)) return { item, score: -1 };
        if (title.includes(term)) score += 3;
        if (keywords.includes(term)) score += 1;
        score += 1;
      }
      if (item.href === "/admin" && q.includes("admin")) score += 12;
      return { item, score };
    })
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }, [searchQuery]);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    const onSearchKey = (e) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onSearchKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onSearchKey);
    };
  }, []);

  const openSearchResult = (item) => {
    if (!item) return;
    setSearchOpen(false);
    setSearchQuery("");
    setNavOpen(false);
    if (item.href === "/admin") {
      window.location.href = "/admin";
      return;
    }
    const target = document.getElementById(item.href.replace("#", ""));
    if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
  };

  const handleSiteSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      setSearchOpen(false);
      return;
    }
    // Typing "admin" (or any query containing "admin") opens the admin login / dashboard.
    if (q.includes("admin")) {
      openSearchResult(SEARCH_ITEMS[0]);
      return;
    }
    const first = searchResults[0];
    if (first) openSearchResult(first);
  };

  /* ---------- Form handlers ---------- */
  const onFieldChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setStatus({ type: "", text: "" });
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          service: form.service,
          budget: form.budget,
          message: form.message,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ type: "error", text: data.error || "Please check your details and try again." });
        return;
      }
      setStatus({
        type: "success",
        text: "Thank you! Your enquiry has been received — we'll reply within one business day.",
      });
      setForm(EMPTY_FORM);
    } catch {
      setStatus({ type: "error", text: "Network error — please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setNewsMsg({ type: "", text: "" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newsEmail }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNewsMsg({ type: "error", text: data.error || "Subscription failed." });
        return;
      }
      setNewsMsg({ type: "success", text: "Subscribed! Watch your inbox for updates." });
      setNewsEmail("");
    } catch {
      setNewsMsg({ type: "error", text: "Network error — please try again." });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const currentService = SERVICE_TABS.find((t) => t.id === activeService) || SERVICE_TABS[0];
  const currentTech = TECH_TABS.find((t) => t.id === activeTech) || TECH_TABS[0];

  return (
    <>
      <CursorFX />
      <div className="bg-aurora" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
      </div>

      {/* Scroll progress */}
      <div className="scroll-progress" aria-hidden="true">
        <span ref={scrollBarRef} />
      </div>

      {/* Header */}
      <header className={`site-header${scrolled ? " scrolled" : ""}`} id="header">
        <div className="container nav-wrap">
          <a href="#home" className="brand" aria-label="InfiCore Technologies home">
            <img src="/icon.svg" alt="" width="40" height="40" />
            <span className="brand-text">
              InfiCore<small>Technologies</small>
            </span>
          </a>

          <nav className={`nav${navOpen ? " open" : ""}`} id="primaryNav" aria-label="Primary">
            <a href="#services" className={activeSection === "services" ? "active" : undefined} onClick={() => setNavOpen(false)}>Services</a>
            <a href="#solutions" className={activeSection === "solutions" ? "active" : undefined} onClick={() => setNavOpen(false)}>Solutions</a>
            <a href="#process" className={activeSection === "process" ? "active" : undefined} onClick={() => setNavOpen(false)}>Process</a>
            <a href="#portfolio" className={activeSection === "portfolio" ? "active" : undefined} onClick={() => setNavOpen(false)}>Portfolio</a>
            <a href="#contact" className={activeSection === "contact" ? "active" : undefined} onClick={() => setNavOpen(false)}>Contact</a>
            <form className="site-search" role="search" onSubmit={handleSiteSearch} ref={searchWrapRef}>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="M16 16l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                placeholder="Search… (admin)"
                aria-label="Search website"
                autoComplete="off"
                enterKeyHint="search"
              />
              <button type="submit" aria-label="Search">
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {searchOpen && searchQuery.trim() ? (
                <div className="search-results" role="listbox" aria-label="Search results">
                  {searchResults.length ? (
                    searchResults.slice(0, 5).map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        role="option"
                        aria-selected="false"
                        className="search-result"
                        onClick={(e) => {
                          e.preventDefault();
                          openSearchResult(item);
                        }}
                      >
                        <span>
                          <strong>{item.title}</strong>
                          <small>{item.description}</small>
                        </span>
                        <span className="search-tag">{item.tag}</span>
                      </a>
                    ))
                  ) : (
                    <p className="search-empty">
                      No matches. Try “admin”, “services” or “contact”.
                    </p>
                  )}
                </div>
              ) : null}
            </form>
            <a href="/admin" className="nav-admin" onClick={() => setNavOpen(false)}>
              <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                <rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="12" cy="15.5" r="1.4" fill="currentColor" />
              </svg>
              Admin Login
            </a>
            <a href="#contact" className="nav-cta" onClick={() => setNavOpen(false)}>Get a Quote</a>
          </nav>

          <button
            className={`nav-toggle${navOpen ? " open" : ""}`}
            id="navToggle"
            aria-label="Toggle navigation"
            aria-expanded={navOpen}
            aria-controls="primaryNav"
            onClick={() => setNavOpen((o) => !o)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="hero" id="home" ref={heroRef}>
          <canvas id="networkCanvas" ref={canvasRef} aria-hidden="true"></canvas>
          <div className="hero-glow" ref={heroGlowRef} aria-hidden="true"></div>

          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="pill reveal">
                <span className="pulse-dot"></span> Full-stack product studio · India
              </span>
              <h1 className="reveal">
                We build digital products for
                <span className="type-line">
                  <span className="gradient-text" id="typewriter" aria-live="polite">
                    {typed}
                  </span>
                  <span className="type-caret" aria-hidden="true"></span>
                </span>
              </h1>
              <p className="lead reveal">
                InfiCore Technologies is a web, mobile app, game and enterprise software development
                company helping government departments, startups and established brands design, launch
                and scale products people love to use.
              </p>
              <div className="hero-actions reveal">
                <a href="#contact" className="btn btn-primary">
                  Request a Free Quote
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
                <a href="#services" className="btn btn-ghost">Explore Our Services</a>
              </div>

              <ul className="hero-points reveal">
                <li>80+ projects delivered</li>
                <li>4.8/5 client rating</li>
                <li>Government-ready security</li>
              </ul>
            </div>

            <div className="hero-visual reveal" aria-hidden="true">
              <div className="orb orb-1"></div>
              <div className="orb orb-2"></div>

              <div className="code-card float-slow">
                <div className="code-dots"><i></i><i></i><i></i></div>
                <pre><code><span className="c-kw">const</span> product = <span className="c-fn">launch</span>({`{`}
  channels: [<span className="c-str">&quot;web&quot;</span>, <span className="c-str">&quot;iOS&quot;</span>, <span className="c-str">&quot;Android&quot;</span>],
  stack: [<span className="c-str">&quot;Flutter&quot;</span>, <span className="c-str">&quot;Node.js&quot;</span>, <span className="c-str">&quot;AWS&quot;</span>],
  users: <span className="c-num">2_500_000</span>,
  uptime: <span className="c-num">99.98</span>%
{`}`});</code></pre>
              </div>

              <div className="metric-card float-fast">
                <span className="metric-label">Citizen requests served</span>
                <strong className="metric-value" data-count="1250000" data-suffix="+">0</strong>
                <div className="meter"><span style={{ "--w": "86%" }}></span></div>
              </div>

              <div className="badge-card float-mid">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path d="M12 2l7 3v6c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V5l7-3z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M8.5 12l2.4 2.4 4.6-4.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div><strong>Gov-Ready Security</strong><small>Data localisation &amp; audit trails</small></div>
              </div>
            </div>
          </div>

          <div className="scroll-hint" aria-hidden="true"><span></span>Scroll to explore</div>
        </section>

        {/* Trust strip */}
        <section className="trusted" aria-label="Sectors we serve">
          <div className="container trusted-inner reveal">
            <span className="trusted-label">Trusted across sectors</span>
            <ul className="trusted-list">
              <li>Government Departments</li>
              <li>Municipal Corporations</li>
              <li>Police &amp; Public Safety</li>
              <li>Educational Institutions</li>
              <li>Public Sector Units</li>
              <li>Startups &amp; Enterprises</li>
            </ul>
          </div>
        </section>

        {/* Services */}
        <section className="section" id="services">
          <div className="container">
            <div className="section-head reveal">
              <span className="eyebrow">What we do</span>
              <h2>Services built to grow your business</h2>
              <p>
                From a single MVP to a statewide e-governance platform, our team covers strategy,
                design, engineering, launch and long-term growth under one roof.
              </p>
            </div>

            <div
              className="tabs reveal"
              id="serviceTabs"
              onMouseEnter={() => setServicePaused(true)}
              onMouseLeave={() => setServicePaused(false)}
            >
              <div className="tab-list" role="tablist" aria-label="Service categories">
                {SERVICE_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    className={`tab-btn${activeService === tab.id ? " active" : ""}`}
                    role="tab"
                    aria-selected={activeService === tab.id}
                    onClick={() => {
                      setActiveService(tab.id);
                      setServiceAuto(false);
                    }}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="tab-panels">
                <div className="tab-panel active" key={currentService.id} role="tabpanel">
                  <div className="panel-copy">
                    <h3>{currentService.title}</h3>
                    <p>{currentService.description}</p>
                    <ul className="feature-list">
                      {currentService.features.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="panel-tags" aria-label="Service offerings">
                    {currentService.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="services-grid service-cards">
              <article className="service-card reveal tilt" data-tilt tabIndex={0}>
                <div className="icon-wrap icon-pink">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H4zM2 19h20M9 16v3M15 16v3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
                <h3>Web &amp; E-Governance Portals</h3>
                <p>Citizen service portals, departmental dashboards and secure web applications for public agencies.</p>
                <ul className="tag-list"><li>React</li><li>Next.js</li><li>Node.js</li></ul>
                <span className="card-glow" aria-hidden="true"></span>
              </article>

              <article className="service-card reveal tilt" data-tilt tabIndex={0}>
                <div className="icon-wrap icon-violet">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M11 18.5h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                </div>
                <h3>Mobile &amp; Flutter Apps</h3>
                <p>Native and cross-platform apps for citizens, field workers and consumers with offline support.</p>
                <ul className="tag-list"><li>Flutter</li><li>React Native</li><li>Kotlin</li></ul>
                <span className="card-glow" aria-hidden="true"></span>
              </article>

              <article className="service-card reveal tilt" data-tilt tabIndex={0}>
                <div className="icon-wrap icon-cyan">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                </div>
                <h3>AR / VR &amp; Game Development</h3>
                <p>Interactive 2D/3D games, AR experiences and VR training simulations built with Unity.</p>
                <ul className="tag-list"><li>Unity</li><li>ARKit</li><li>VR</li></ul>
                <span className="card-glow" aria-hidden="true"></span>
              </article>

              <article className="service-card reveal tilt" data-tilt tabIndex={0}>
                <div className="icon-wrap icon-amber">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l9 5v10l-9 5-9-5V7l9-5zM3 7l9 5 9-5M12 12v10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                </div>
                <h3>Cloud &amp; DevOps</h3>
                <p>Secure hosting, CI/CD pipelines, containerisation and 24/7 monitoring on trusted clouds.</p>
                <ul className="tag-list"><li>AWS</li><li>Azure</li><li>Kubernetes</li></ul>
                <span className="card-glow" aria-hidden="true"></span>
              </article>

              <article className="service-card reveal tilt" data-tilt tabIndex={0}>
                <div className="icon-wrap icon-emerald">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><circle cx="10" cy="5" r="1.6" fill="currentColor" /><circle cx="16" cy="12" r="1.6" fill="currentColor" /></svg>
                </div>
                <h3>Data &amp; Analytics</h3>
                <p>MIS dashboards, ETL pipelines and GIS reporting that turn operational data into decisions.</p>
                <ul className="tag-list"><li>BI Dashboards</li><li>ETL</li><li>GIS</li></ul>
                <span className="card-glow" aria-hidden="true"></span>
              </article>

              <article className="service-card reveal tilt" data-tilt tabIndex={0}>
                <div className="icon-wrap icon-rose">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9L12 3z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                </div>
                <h3>UI/UX, SEO &amp; Digital Growth</h3>
                <p>Research-led design systems, accessibility audits and digital marketing that drives adoption.</p>
                <ul className="tag-list"><li>Design Systems</li><li>WCAG 2.1</li><li>SEO</li></ul>
                <span className="card-glow" aria-hidden="true"></span>
              </article>
            </div>
          </div>
        </section>

        {/* Solutions by industry */}
        <section className="section section-alt" id="solutions">
          <div className="container">
            <div className="section-head reveal">
              <span className="eyebrow">Industry solutions</span>
              <h2>Ready-to-adapt solutions for every business model</h2>
              <p>
                Start from proven blueprints for on-demand services, regulated industries, social
                platforms and niche marketplaces — then customise to fit your vision.
              </p>
            </div>

            <div className="solutions-grid">
              {SOLUTIONS.map((s) => (
                <article className="solution-card reveal tilt" data-tilt key={s.title}>
                  <div className="solution-head">
                    <div className={`icon-wrap ${s.iconClass}`}>{s.icon}</div>
                    <h3>{s.title}</h3>
                  </div>
                  <p>{s.description}</p>
                  <ul className="solution-list">
                    {s.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Government solutions */}
        <section className="section" id="government">
          <div className="container">
            <div className="section-head reveal">
              <span className="eyebrow">Government &amp; public sector</span>
              <h2>Purpose-built platforms for every type of government project</h2>
              <p>
                From district-level offices to statewide departments, we deliver compliant, scalable and
                citizen-friendly digital systems.
              </p>
            </div>

            <div className="gov-grid">
              {GOV_PROJECTS.map((g, i) => (
                <article className="gov-card reveal tilt" data-tilt key={g.title}>
                  <span className="gov-index">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{g.title}</h3>
                  <p>{g.text}</p>
                  <div className="bar"><span style={{ "--w": g.width }}></span></div>
                  <small>{g.note}</small>
                </article>
              ))}
            </div>

            <div className="compliance reveal">
              <span>Built for compliance with</span>
              <ul>
                <li>GIGW Guidelines</li>
                <li>WCAG 2.1 AA</li>
                <li>ISO 27001 Practices</li>
                <li>MeitY / State IT Standards</li>
                <li>Data Localisation</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Process */}
        <section className="section section-alt" id="process">
          <div className="container">
            <div className="section-head reveal">
              <span className="eyebrow">How we work</span>
              <h2>Elegant solutions built on proven methodologies</h2>
              <p>
                A transparent four-phase workflow keeps every stakeholder aligned — with weekly demos and
                documented handovers.
              </p>
            </div>

            <ol className="timeline" ref={timelineRef}>
              <li className="timeline-progress" aria-hidden="true"></li>
              {PROCESS_STEPS.map((step) => (
                <li className="timeline-item reveal" key={step.phase}>
                  <div className="timeline-dot"></div>
                  <div className="timeline-card">
                    <span>{step.phase}</span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                    <ul className="phase-points">
                      {step.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Tech stack */}
        <section className="section" id="tech">
          <div className="container">
            <div className="section-head reveal">
              <span className="eyebrow">Technologies we use</span>
              <h2>Modern stack, chosen for your product — not our convenience</h2>
              <p>We pick battle-tested tools that keep your platform fast, maintainable and easy to scale.</p>
            </div>

            <div className="tabs tech-tabs reveal" id="techTabs">
              <div className="tab-list" role="tablist" aria-label="Technology categories">
                {TECH_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    className={`tab-btn${activeTech === tab.id ? " active" : ""}`}
                    role="tab"
                    aria-selected={activeTech === tab.id}
                    onClick={() => setActiveTech(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="tab-panels">
                <div className="tab-panel active" key={currentTech.id} role="tabpanel">
                  <div className="chip-cloud">
                    {currentTech.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Engagement models */}
        <section className="section section-alt" id="engagement">
          <div className="container">
            <div className="section-head reveal">
              <span className="eyebrow">Engagement models</span>
              <h2>Choose what suits your project best</h2>
              <p>
                Three flexible ways to work with our developers and designers — pick the one that matches
                your scope, timeline and budget.
              </p>
            </div>

            <div className="pricing-grid">
              {PRICING.map((p) => (
                <article className={`pricing-card reveal tilt${p.featured ? " featured" : ""}`} data-tilt key={p.title}>
                  <span className="pricing-tag">{p.tag}</span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                  <ul className="price-features">
                    {p.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  <a href="#contact" className={`btn ${p.featured ? "btn-primary" : "btn-ghost"} btn-block`}>
                    {p.cta}
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Portfolio */}
        <section className="section" id="portfolio">
          <div className="container">
            <div className="section-head reveal">
              <span className="eyebrow">Selected work</span>
              <h2>Projects we have delivered</h2>
              <p>
                Explore a snapshot of platforms built across public sector, mobile, web and immersive
                experiences.
              </p>
            </div>

            <div className="filter-bar reveal" role="tablist" aria-label="Project filters">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  className={`filter-btn${filter === f.id ? " active" : ""}`}
                  data-filter={f.id}
                  role="tab"
                  aria-selected={filter === f.id}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="portfolio-grid" id="portfolioGrid">
              {projects.map((p) => {
                const hidden = filter !== "all" && !p.categories.includes(filter);
                return (
                  <article
                    className={`project-card reveal tilt${hidden ? " hidden" : ""}`}
                    data-cat={p.categories.join(" ")}
                    data-tilt
                    data-cursor="view"
                    key={p.slug}
                  >
                    <div className={`project-art ${p.artClass}`}>
                      <img
                        src={p.image}
                        alt={`${p.title} illustration`}
                        loading="lazy"
                        width="800"
                        height="480"
                      />
                      <span className="art-badge">{p.badge}</span>
                    </div>
                    <div className="project-body">
                      <h3>{p.title}</h3>
                      <p>{p.description}</p>
                      <ul className="tag-list">
                        {p.tags.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Tech marquee */}
        <section className="marquee-section" aria-label="Technologies we use">
          <div className="marquee">
            <div className="marquee-track">
              {[
                "React", "Next.js", "Node.js", "TypeScript", "Flutter", "Laravel", "Unity", "Python",
                "PostgreSQL", "AWS", "Azure", "Kubernetes", "Docker", "Figma",
              ].map((tech) => (
                <span key={tech}>{tech}</span>
              ))}
              {[
                "React", "Next.js", "Node.js", "TypeScript", "Flutter", "Laravel", "Unity", "Python",
                "PostgreSQL", "AWS", "Azure", "Kubernetes", "Docker", "Figma",
              ].map((tech) => (
                <span key={`dup-${tech}`} aria-hidden="true">{tech}</span>
              ))}
            </div>
          </div>
        </section>

        {/* Why us + testimonials */}
        <section className="section" id="about">
          <div className="container why-grid">
            <div className="why-copy reveal">
              <span className="eyebrow">Why InfiCore</span>
              <h2>A product partner invested in your success</h2>
              <p>
                We combine public-sector domain knowledge with modern product engineering. Every solution
                is secure, accessible, documented and built to evolve with your organisation — whether
                you are a startup validating an idea or a department serving millions of citizens.
              </p>
              <ul className="check-list">
                <li>Dedicated project manager &amp; transparent reporting</li>
                <li>Security-first architecture and regular audits</li>
                <li>Accessible, multilingual interfaces for all citizens</li>
                <li>Post-launch maintenance with defined SLAs</li>
                <li>Flexible hiring models to match your budget</li>
              </ul>
            </div>

            <div
              className="testimonial-wrap reveal"
              onMouseEnter={() => setTestimonialPaused(true)}
              onMouseLeave={() => setTestimonialPaused(false)}
            >
              <div className="testimonial-slider" id="testimonialSlider">
                {TESTIMONIALS.map((t, i) => (
                  <blockquote
                    className={`testimonial${i === activeTestimonial ? " active" : ""}`}
                    key={t.name}
                  >
                    <p>“{t.quote}”</p>
                    <footer>
                      <strong>{t.name}</strong>
                      <span>{t.org}</span>
                    </footer>
                  </blockquote>
                ))}
              </div>
              <div className="slider-dots" id="sliderDots" aria-label="Testimonials navigation">
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={i === activeTestimonial ? "active" : undefined}
                    aria-label={`Show testimonial ${i + 1}`}
                    onClick={() => setActiveTestimonial(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA / Contact */}
        <section className="section section-alt" id="contact">
          <div className="container contact-grid">
            <div className="contact-copy reveal">
              <span className="eyebrow">Let&apos;s build together</span>
              <h2>Have a project in mind? Let&apos;s talk.</h2>
              <p>
                Share your requirements and our team will get back within one business day with a
                tailored approach, timeline and estimate.
              </p>

              <ul className="contact-info">
                <li>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <path d="M4 6h16v12H4zM4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                  </svg>
                  <span>hello@inficoretech.com</span>
                </li>
                <li>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                    <circle cx="12" cy="10" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                  <span>India · Serving clients across India &amp; globally</span>
                </li>
                <li>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M12 7v5l3 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>Mon – Sat · 10:00 AM – 7:00 PM IST</span>
                </li>
              </ul>
            </div>

            <form className="contact-form reveal" id="contactForm" onSubmit={handleContactSubmit} noValidate>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="name">Full name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Your name"
                    required
                    value={form.name}
                    onChange={onFieldChange}
                  />
                </div>
                <div className="field">
                  <label htmlFor="email">Work email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="you@organisation.com"
                    required
                    value={form.email}
                    onChange={onFieldChange}
                  />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="phone">Contact number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    placeholder="+91 98765 43210"
                    autoComplete="tel"
                    inputMode="tel"
                    required
                    value={form.phone}
                    onChange={onFieldChange}
                  />
                </div>
                <div className="field">
                  <label htmlFor="type">Service required</label>
                  <select id="type" name="service" required value={form.service} onChange={onFieldChange}>
                    <option value="">Select a service</option>
                    <option>Mobile App Development</option>
                    <option>Web Development</option>
                    <option>Game / AR / VR Development</option>
                    <option>Enterprise Solutions</option>
                    <option>Government / E-Governance Portal</option>
                    <option>UI/UX, SEO &amp; Digital Growth</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="budget">Estimated budget</label>
                <select id="budget" name="budget" value={form.budget} onChange={onFieldChange}>
                  <option value="">Select a range (optional)</option>
                  <option>Under ₹1 Lakh</option>
                  <option>₹1 – ₹5 Lakh</option>
                  <option>₹5 – ₹15 Lakh</option>
                  <option>₹15 – ₹50 Lakh</option>
                  <option>₹50 Lakh+</option>
                  <option>Not sure yet</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="message">Project details</label>
                <textarea
                  id="message"
                  name="message"
                  rows="4"
                  placeholder="Tell us about your goals, timeline and any existing systems"
                  required
                  value={form.message}
                  onChange={onFieldChange}
                ></textarea>
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting ? "Sending..." : "Send Enquiry"}
              </button>
              <p
                className={`form-status${status.type === "error" ? " error" : ""}`}
                id="formStatus"
                role="status"
                aria-live="polite"
                style={status.type === "error" ? { color: "#f87171" } : undefined}
              >
                {status.text}
              </p>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <a href="#home" className="brand">
              <img src="/icon.svg" alt="" width="36" height="36" />
              <span className="brand-text">
                InfiCore<small>Technologies</small>
              </span>
            </a>
            <p>
              Full-stack web, mobile, game and enterprise software company building secure digital
              products for government and growing brands.
            </p>
          </div>
          <div>
            <h4>Services</h4>
            <ul>
              <li><a href="#services">Mobile App Development</a></li>
              <li><a href="#services">Web Development</a></li>
              <li><a href="#services">Game &amp; AR/VR Development</a></li>
              <li><a href="#services">Enterprise Solutions</a></li>
              <li><a href="#engagement">Engagement Models</a></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="#solutions">Industry Solutions</a></li>
              <li><a href="#government">Government Projects</a></li>
              <li><a href="#process">Our Process</a></li>
              <li><a href="#tech">Technologies</a></li>
              <li><a href="#portfolio">Portfolio</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4>Stay updated</h4>
            <form className="newsletter" id="newsletterForm" onSubmit={handleNewsletterSubmit}>
              <label htmlFor="newsEmail" className="sr-only">Email address</label>
              <input
                type="email"
                id="newsEmail"
                placeholder="Your email"
                required
                value={newsEmail}
                onChange={(e) => setNewsEmail(e.target.value)}
              />
              <button type="submit" aria-label="Subscribe">→</button>
            </form>
            <p
              className="newsletter-msg"
              id="newsletterMsg"
              aria-live="polite"
              style={newsMsg.type === "error" ? { color: "#f87171" } : undefined}
            >
              {newsMsg.text}
            </p>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {year} InfiCore Technologies. All rights reserved.</span>
          <span className="footer-bottom-right">
            <span>Built with care for the public good.</span>
            <a href="/admin" className="footer-admin-link" aria-label="Admin login">
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                <rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="12" cy="15.5" r="1.4" fill="currentColor" />
              </svg>
              Admin Login
            </a>
          </span>
        </div>
      </footer>

      <button
        className={`back-to-top${backVisible ? " visible" : ""}`}
        id="backToTop"
        aria-label="Back to top"
        onClick={scrollToTop}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </>
  );
}

