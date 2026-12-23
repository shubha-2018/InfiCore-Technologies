import { getDb } from "./db";

export const fallbackProjects = [
  {
    slug: "citizen-portal",
    title: "State Citizen Service Portal",
    description:
      "Unified portal for 40+ citizen services with digital payments and application tracking.",
    categories: ["gov", "web"],
    badge: "E-Governance",
    image: "/portfolio/citizen-portal.svg",
    artClass: "art-1",
    tags: ["React", "Node.js", "PostgreSQL"],
  },
  {
    slug: "field-inspection",
    title: "Field Inspection App",
    description:
      "Offline-first mobile app for field officers with geo-tagged photo evidence and sync.",
    categories: ["gov", "mobile"],
    badge: "Mobile · GIS",
    image: "/portfolio/field-inspection.svg",
    artClass: "art-2",
    tags: ["Flutter", "Maps", "Offline Sync"],
  },
  {
    slug: "smart-city",
    title: "Smart City Command Centre",
    description:
      "Real-time monitoring of municipal services with role-based access and alerts.",
    categories: ["web", "gov"],
    badge: "Dashboards",
    image: "/portfolio/smart-city.svg",
    artClass: "art-3",
    tags: ["Next.js", "WebSockets", "D3"],
  },
  {
    slug: "procurement",
    title: "Procurement Management Suite",
    description:
      "End-to-end tendering, vendor onboarding and contract lifecycle management.",
    categories: ["web"],
    badge: "Enterprise",
    image: "/portfolio/procurement.svg",
    artClass: "art-4",
    tags: ["TypeScript", "NestJS", "Docker"],
  },
  {
    slug: "health-worker",
    title: "Public Health Worker App",
    description:
      "Household surveys, vaccination tracking and referral management for health workers.",
    categories: ["mobile"],
    badge: "Healthcare",
    image: "/portfolio/health-worker.svg",
    artClass: "art-5",
    tags: ["React Native", "SQLite", "Push"],
  },
  {
    slug: "university",
    title: "University Admission Platform",
    description:
      "Online admissions, document verification and merit-list generation for 80k+ applicants.",
    categories: ["gov", "web"],
    badge: "Education",
    image: "/portfolio/university.svg",
    artClass: "art-6",
    tags: ["Laravel", "MySQL", "Payment Gateway"],
  },
  {
    slug: "heritage-ar",
    title: "Heritage AR Tour App",
    description:
      "Location-aware augmented reality guide bringing monuments and museums to life.",
    categories: ["immersive", "mobile"],
    badge: "AR Experience",
    image: "/portfolio/heritage-ar.svg",
    artClass: "art-7",
    tags: ["Unity", "ARCore", "ARKit"],
  },
  {
    slug: "vr-training",
    title: "Industrial Safety VR Simulator",
    description:
      "Immersive VR training modules for factory safety drills with progress analytics.",
    categories: ["immersive"],
    badge: "VR Training",
    image: "/portfolio/vr-training.svg",
    artClass: "art-8",
    tags: ["Unity", "OpenXR", "3D"],
  },
];

function splitList(value) {
  return String(value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function getProjects() {
  try {
    const db = await getDb();
    const { rows } = await db.query(
      `SELECT slug, title, description, categories, badge, image, art_class, tags
       FROM projects
       ORDER BY sort_order ASC, id ASC`
    );
    if (!rows.length) return fallbackProjects;
    return rows.map((row) => ({
      slug: row.slug,
      title: row.title,
      description: row.description,
      categories: String(row.categories || "").split(/\s+/).filter(Boolean),
      badge: row.badge,
      image: row.image,
      artClass: row.art_class,
      tags: splitList(row.tags),
    }));
  } catch (err) {
    console.error("PostgreSQL unavailable — using fallback projects:", err.message);
    return fallbackProjects;
  }
}
