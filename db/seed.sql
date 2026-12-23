-- InfiCore Technologies — seed portfolio projects
-- Safe to run repeatedly (upserts by slug).

INSERT INTO projects (slug, title, description, categories, badge, image, art_class, tags, sort_order) VALUES
('citizen-portal', 'State Citizen Service Portal', 'Unified portal for 40+ citizen services with digital payments and application tracking.', 'gov web', 'E-Governance', '/portfolio/citizen-portal.svg', 'art-1', 'React,Node.js,PostgreSQL', 1),
('field-inspection', 'Field Inspection App', 'Offline-first mobile app for field officers with geo-tagged photo evidence and sync.', 'gov mobile', 'Mobile · GIS', '/portfolio/field-inspection.svg', 'art-2', 'Flutter,Maps,Offline Sync', 2),
('smart-city', 'Smart City Command Centre', 'Real-time monitoring of municipal services with role-based access and alerts.', 'web gov', 'Dashboards', '/portfolio/smart-city.svg', 'art-3', 'Next.js,WebSockets,D3', 3),
('procurement', 'Procurement Management Suite', 'End-to-end tendering, vendor onboarding and contract lifecycle management.', 'web', 'Enterprise', '/portfolio/procurement.svg', 'art-4', 'TypeScript,NestJS,Docker', 4),
('health-worker', 'Public Health Worker App', 'Household surveys, vaccination tracking and referral management for health workers.', 'mobile', 'Healthcare', '/portfolio/health-worker.svg', 'art-5', 'React Native,SQLite,Push', 5),
('university', 'University Admission Platform', 'Online admissions, document verification and merit-list generation for 80k+ applicants.', 'gov web', 'Education', '/portfolio/university.svg', 'art-6', 'Laravel,MySQL,Payment Gateway', 6),
('heritage-ar', 'Heritage AR Tour App', 'Location-aware augmented reality guide bringing monuments and museums to life.', 'immersive mobile', 'AR Experience', '/portfolio/heritage-ar.svg', 'art-7', 'Unity,ARCore,ARKit', 7),
('vr-training', 'Industrial Safety VR Simulator', 'Immersive VR training modules for factory safety drills with progress analytics.', 'immersive', 'VR Training', '/portfolio/vr-training.svg', 'art-8', 'Unity,OpenXR,3D', 8)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  categories = EXCLUDED.categories,
  badge = EXCLUDED.badge,
  image = EXCLUDED.image,
  art_class = EXCLUDED.art_class,
  tags = EXCLUDED.tags,
  sort_order = EXCLUDED.sort_order;
