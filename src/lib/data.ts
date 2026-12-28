export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: "GRC" | "Offensive Security" | "Defensive Security" | "Forensics" | "Development";
  description: string;
  highlights: string[];
  stack: string[];
  featured: boolean;
  period?: string;
  company?: string;
  short: string;
}

export interface SkillGroup {
  category: string;
  summary: string;
  skills: string[];
  practice: string[];
  appliedIn: string[];
  /** Identifiants des missions et projets où la compétence a servi */
  evidence: string[];
}

export interface Experience {
  id: string;
  role: string;
  project?: string;
  company: string;
  location: string;
  period: string;
  contract: string;
  current: boolean;
  featured?: boolean;
  summary: string;
  details: string[];
  outcomes?: string[];
  note?: string;
  stack: string[];
  short: string;
  /** Position sur la trajectoire : étendue du périmètre, de 1 à 5 */
  scope: number;
  phase: string;
}

export interface Education {
  id: string;
  title: string;
  specialty: string;
  school: string;
  period: string;
  status: "Obtenu" | "En cours";
  /** Lien public de vérification du certificat */
  verifyUrl?: string;
}

export interface Pillar {
  id: string;
  /** Le problème de départ, côté organisation */
  risk: string;
  /** Besoin de l'organisation, formulé sans jargon */
  need: string;
  /** Ce que j'ai concrètement fait pour y répondre */
  proof: string;
  /** Mission ou projet qui en apporte la preuve */
  target: string;
  /** Trois étapes de la méthode, qui s'allument avec le dessin. */
  steps: { name: string; text: string }[];
}

/* Hero : ce que j'apporte à une organisation, chaque point justifié par une mission réelle. */
export const pillars: Pillar[] = [
  { id: "risques", risk: "Des risques que personne ne voit", need: "Savoir où sont vos risques",            proof: "Analyse de risques EBIOS RM, cartographie des menaces et plan de traitement.",              target: "audit-ssi-iso27001",
    steps: [
      { name: "Identifier", text: "Les actifs critiques : bases de données, API, serveurs." },
      { name: "Évaluer", text: "Les scénarios de menace et les chemins d'attaque, avec EBIOS RM." },
      { name: "Traiter", text: "Un plan d'amélioration construit à partir des écarts." },
    ] },
  { id: "conformite", risk: "Des écarts aux normes ISO 27001 et DNSSI", need: "Être conforme à l'ISO 27001 et à la DNSSI", proof: "Audits de conformité et plateforme ZeroGap couvrant 114 contrôles ISO 27001 et 104 règles DNSSI.", target: "zerogap",
    steps: [
      { name: "Évaluer", text: "114 contrôles ISO 27001 et 104 règles DNSSI, avec la plateforme ZeroGap." },
      { name: "Corriger", text: "Des plans d'action soumis, puis validés ou rejetés." },
      { name: "Suivre", text: "Le radar de maturité et la conformité de chaque domaine." },
    ] },
  { id: "detection", risk: "Des incidents détectés trop tard", need: "Détecter les incidents à temps",        proof: "Déploiement d'un SIEM Wazuh, règles de détection et mise en quarantaine automatique.",     target: "soc-blue-team",
    steps: [
      { name: "Centraliser", text: "Tous les logs réunis dans un SIEM Wazuh." },
      { name: "Détecter", text: "Des règles de détection et une analyse de chaque alerte." },
      { name: "Isoler", text: "Une quarantaine automatique des systèmes compromis." },
    ] },
  { id: "acces", risk: "Des accès trop ouverts", need: "Protéger les accès au système d'information", proof: "Architecture Zero Trust : impact d'une intrusion confiné à un seul service.",            target: "zero-trust",
    steps: [
      { name: "Cloisonner", text: "14 services répartis dans 6 réseaux isolés." },
      { name: "Contrôler", text: "Une architecture Zero Trust avec Nginx, Authelia et lldap." },
      { name: "Tester", text: "Trois campagnes d'intrusion : un seul service touché." },
    ] },
  { id: "pilotage", risk: "Des projets sécurité qui dérivent", need: "Piloter les projets de sécurité",       proof: "Coordination d'une équipe Agile, suivi des risques et des livrables.",                       target: "flairie",
    steps: [
      { name: "Planifier", text: "Le backlog, les priorités et les sprints." },
      { name: "Coordonner", text: "Les développeurs frontend, backend et les profils fonctionnels." },
      { name: "Débloquer", text: "Les risques du projet repérés tôt, les blocages résolus." },
    ] },
];

export const profile = {
  name: "Joelison Joanna Voninjohary",
  headline: "Consultante GRC Junior",
  tagline: "Sécurité de l'information · Conformité SI · Audit & référentiels normatifs",
  pitch:
    "Ingénieure d'État en cybersécurité, j'accompagne les organisations dans la gouvernance, la gestion des risques et la mise en conformité de leurs systèmes d'information, avec un socle technique acquis en SOC, en architecture Zero Trust et en développement.",
  currentRole: "Consultante sécurité SI Junior — DATAPROTECT",
  frameworks: "ISO 27001 · DNSSI · EBIOS RM",
  degree: "Ingénieure d'État — Cybersécurité & Cloud Computing",
  location: "Casablanca, Maroc",
};

export const experiences: Experience[] = [
  {
    id: "dataprotect-consultant",
    short: "DATAPROTECT, consultante",
    scope: 5,
    phase: "GRC",
    role: "Consultante Sécurité SI Junior",
    company: "DATAPROTECT",
    location: "Casablanca (sur site)",
    period: "Sept. 2026 — Aujourd'hui",
    contract: "Temps plein",
    current: true,
    summary:
      "Consultante au sein du pôle Gouvernance, Risque & Conformité de DATAPROTECT, à la suite de mon projet de fin d'études. Missions de sécurité de l'information et de conformité SI pour des clients du cabinet.",
    details: [
      "Missions d'audit de sécurité de l'information et d'évaluation de la conformité des SI",
      "Accompagnement des clients sur les référentiels normatifs (ISO 27001, DNSSI)",
      "Analyse des écarts et contribution aux plans d'action de mise en conformité",
    ],
    stack: ["GRC", "ISO 27001", "DNSSI", "Audit SSI", "Conformité SI", "Gestion des risques"],
  },
  {
    id: "zerogap",
    short: "ZeroGap (PFE)",
    scope: 4,
    phase: "PFE GRC",
    role: "Stagiaire PFE — Gouvernance, Risque & Conformité",
    project: "ZeroGap",
    company: "DATAPROTECT",
    location: "Casablanca (hybride)",
    period: "Mars 2026 — Août 2026",
    contract: "Stage de fin d'études",
    current: false,
    featured: true,
    summary:
      "Conception et développement, en autonomie, de ZeroGap : une plateforme web GRC opérationnelle qui digitalise les audits de conformité ISO 27001 et DNSSI, de l'analyse des besoins métier jusqu'à la documentation de l'API.",
    details: [
      "Traduction des référentiels ISO 27001 (114 contrôles) et DNSSI (104 règles) en fonctionnalités applicatives",
      "Moteur d'évaluation automatique du niveau de maturité et de conformité des SI audités",
      "Workflow de validation des audits et des plans d'action correctifs (soumettre → valider / rejeter)",
      "Architecture multi-rôles sécurisée : contrôle d'accès RBAC et authentification JWT",
      "Tableaux de bord décisionnels : radar de maturité, conformité par domaine, indicateurs SSI",
      "Reformulation des constats d'audit assistée par IA (API Groq), avec gestion des erreurs et mécanisme de repli",
      "Notifications in-app en temps réel pour la coordination entre auditeurs",
      "Documentation complète de l'API REST — 31 endpoints couverts via Swagger UI",
    ],
    note: "114 contrôles ISO 27001 et 104 règles DNSSI couverts par la plateforme.",
    outcomes: [
      "Plateforme couvrant les 114 contrôles ISO 27001 et les 104 règles DNSSI",
      "Rapports d'audit au langage homogène et professionnel grâce à la reformulation assistée",
      "Suivi de bout en bout : de l'évaluation au plan d'action correctif validé",
    ],
    stack: ["ISO 27001", "DNSSI", "GRC", "React", "Node.js", "PostgreSQL", "Docker", "JWT", "RBAC", "Swagger", "API Groq"],
  },
  {
    id: "zero-trust",
    short: "Lab Zero Trust",
    scope: 3.5,
    phase: "Architecture",
    role: "Architecte Sécurité — Mission freelance",
    project: "Zero Trust & micro-segmentation",
    company: "Mission indépendante",
    location: "À distance",
    period: "Avr. 2026 — Mai 2026",
    contract: "Freelance",
    current: false,
    summary:
      "Étude comparative entre une architecture périmétrique classique et une architecture Zero Trust déployée en laboratoire (Docker Compose, 14 services, 6 réseaux isolés), validée par trois campagnes de tests d'intrusion.",
    details: [
      "Modèle PDP/PEP avec Nginx, Authelia et lldap, conforme au NIST SP 800-207",
      "Segmentation en 6 réseaux isolés (DMZ, LAN, supervision, authentification, services, test)",
      "Supervision Wazuh avec règles de corrélation alignées sur MITRE ATT&CK",
      "Trois campagnes de pentest (Nmap, Hydra, ffuf, Nikto) sur les deux architectures",
    ],
    note: "Sans Zero Trust : compromission en moins de 2 minutes. Avec : impact confiné à un seul service.",
    outcomes: [
      "Architecture périmétrique compromise en moins de 2 minutes, propagation latérale documentée",
      "Architecture Zero Trust : impact confiné à un seul service, alertes SIEM en moins de 30 secondes",
      "Rapport technique avec recommandations NIST SP 800-207 et matrice de risques comparée",
    ],
    stack: ["Zero Trust", "NIST SP 800-207", "Docker Compose", "Nginx", "Authelia", "lldap", "Wazuh", "MITRE ATT&CK"],
  },
  {
    id: "flairie",
    short: "Flairie",
    scope: 3,
    phase: "Pilotage",
    role: "Project Lead — Gestion de projet Agile",
    project: "Flairie",
    company: "Neerelab Technology",
    location: "À distance",
    period: "Déc. 2025 — Juil. 2026",
    contract: "Mission",
    current: false,
    summary:
      "Pilotage d'une équipe projet multidisciplinaire (développeurs frontend, backend et profils fonctionnels) dans un cadre Agile / Scrum, avec participation aux décisions techniques et de sécurité applicative.",
    details: [
      "Planification et animation des sprints : backlog, priorisation, suivi des livrables et des délais",
      "Décisions techniques : architecture applicative, sécurité applicative et qualité du code",
      "Définition des rôles utilisateurs, des permissions et de la logique métier",
      "Coordination frontend / backend pour l'intégration cohérente des API REST",
      "Identification des risques projet et résolution proactive des blocages",
    ],
    stack: ["Agile / Scrum", "Gestion de projet", "Gestion des risques", "Sécurité applicative", "API REST"],
  },
  {
    id: "soc-blue-team",
    short: "SOC Neerelab",
    scope: 2,
    phase: "SOC",
    role: "Stagiaire SOC / Blue Team — Monitoring & Détection",
    company: "Neerelab Technology",
    location: "Rabat",
    period: "Mai 2025 — Nov. 2025",
    contract: "Stage",
    current: false,
    summary:
      "Mise en place d'une infrastructure de supervision et de détection des incidents de sécurité pour protéger le parc informatique de l'entreprise.",
    details: [
      "Déploiement du SIEM/HIDS Wazuh : centralisation des logs, règles de détection, analyse des alertes",
      "Supervision des hôtes, services et performances via NetXMS",
      "Investigation, classification et escalade des incidents de sécurité",
      "Automatisation de la mise en quarantaine des systèmes compromis",
      "Durcissement réseau par le déploiement et la configuration d'un pare-feu",
      "Participation à la gestion de crise et au traitement des incidents",
    ],
    stack: ["Wazuh", "NetXMS", "SIEM", "SOC", "Analyse de logs", "Pare-feu", "Réponse à incident"],
  },
  {
    id: "univers-plancher",
    short: "Univers Plancher",
    scope: 1,
    phase: "Développement",
    role: "Stagiaire Développement Web — Plateforme de gestion d'API",
    company: "Univers Plancher",
    location: "Rabat (hybride)",
    period: "Juin 2024 — Juil. 2024",
    contract: "Stage",
    current: false,
    summary:
      "Conception d'une plateforme full-stack pour centraliser, documenter et tester les API internes de l'entreprise.",
    details: [
      "Analyse des besoins et conception de la plateforme",
      "Application Angular + Spring Boot facilitant l'accès aux API REST pour les développeurs",
      "Interface d'administration : gestion des utilisateurs, des accès et des demandes d'API",
      "Intégration frontend / backend et tests fonctionnels",
    ],
    stack: ["Angular", "Spring Boot", "Java", "API REST"],
  },
];

export const projects: Project[] = [
  {
    id: "audit-ssi-iso27001",
    short: "Audit ISO 27001",
    title: "Audit SSI — ISO 27001 & EBIOS RM",
    subtitle: "Gouvernance, risques et conformité SMSI",
    category: "GRC",
    description:
      "Audit de sécurité des systèmes d'information selon la norme ISO 27001 et la méthode EBIOS Risk Manager : analyse de la gouvernance SSI, identification des actifs critiques, matrice de risques, scénarios de menace et Déclaration d'Applicabilité (SoA).",
    highlights: [
      "Analyse de la gouvernance SSI et identification des actifs critiques (BDD, API, serveurs)",
      "Matrice de risques — menaces, vulnérabilités, impacts",
      "EBIOS RM : modélisation des scénarios de menace et des chemins d'attaque",
      "Déclaration d'Applicabilité et plan d'amélioration basé sur les écarts",
    ],
    stack: ["ISO 27001", "EBIOS RM", "DNSSI", "SoA", "SMSI", "Matrice de risques"],
    featured: true,
    period: "Nov. 2025 — Janv. 2026",
  },
  {
    id: "siem-monitoring",
    short: "SIEM & supervision",
    title: "SIEM & supervision du parc",
    subtitle: "Wazuh · NetXMS · Pare-feu · Quarantaine",
    category: "Defensive Security",
    description:
      "Déploiement de Wazuh pour la détection d'incidents et la centralisation des logs, supervision du parc via NetXMS, gestion des alertes critiques avec mises en quarantaine automatisées et durcissement réseau par pare-feu.",
    highlights: [
      "Wazuh SIEM — détection d'incidents et centralisation des logs",
      "NetXMS — supervision des hôtes, services et de la disponibilité",
      "Mises en quarantaine automatisées sur alertes critiques",
      "Durcissement réseau — déploiement et configuration du pare-feu",
    ],
    stack: ["Wazuh", "NetXMS", "Snort", "Suricata", "Linux", "Pare-feu"],
    featured: false,
    period: "Mai 2025 — Nov. 2025",
    company: "Neerelab Technology",
  },
  {
    id: "forensics-dfir",
    short: "DFIR",
    title: "DFIR & analyse de malware",
    subtitle: "Forensique mémoire · AsyncRAT · Cobalt Strike · Ghidra",
    category: "Forensics",
    description:
      "Analyse mémoire d'un système Windows infecté avec Volatility2 (AsyncRAT, Cobalt Strike, MasonRAT), identification de processus injectés et de connexions C2, puis analyse statique et dynamique avec Ghidra pour extraire des IoC et cartographier les techniques MITRE ATT&CK.",
    highlights: [
      "Analyse mémoire Volatility2 — processus injectés et connexions C2",
      "Extraction d'IoC : PID, empreintes, adresses C2, modules injectés",
      "Rétro-ingénierie Ghidra — analyse statique et dynamique",
      "Cartographie MITRE ATT&CK et rapport d'investigation",
    ],
    stack: ["Volatility2", "Ghidra", "MITRE ATT&CK", "FTK Imager", "Kali Linux"],
    featured: true,
    period: "Nov. 2025 — Janv. 2026",
  },
  {
    id: "pentest-ms17-010",
    short: "Pentest MS17-010",
    title: "Test d'intrusion Windows — MS17-010",
    subtitle: "Exploitation EternalBlue et rapport de remédiation",
    category: "Offensive Security",
    description:
      "Détection et exploitation de la vulnérabilité SMB MS17-010 (EternalBlue) jusqu'à l'obtention des privilèges NT AUTHORITY\\SYSTEM, post-exploitation, puis rédaction d'un rapport avec scoring CVSS, recommandations techniques et mesures correctives.",
    highlights: [
      "Exploitation SMB MS17-010 — exécution de code à distance",
      "Élévation de privilèges jusqu'à NT AUTHORITY\\SYSTEM",
      "Post-exploitation : collecte d'informations et surfaces d'attaque",
      "Rapport avec scoring CVSS et plan de remédiation",
    ],
    stack: ["Metasploit", "Nmap", "Kali Linux", "Windows Server", "CVSS"],
    featured: false,
    period: "Nov. 2025 — Janv. 2026",
  },
  {
    id: "ids-system",
    short: "IDS Snort / Suricata",
    title: "Système de détection d'intrusion",
    subtitle: "Snort · Suricata · Surveillance réseau",
    category: "Defensive Security",
    description:
      "Conception et déploiement d'un IDS pour surveiller l'activité réseau en temps réel, combinant Snort et Suricata pour une détection par signatures et par anomalies, avec écriture et réglage des règles de détection.",
    highlights: [
      "Surveillance de l'activité réseau en temps réel",
      "Détection par signatures et par anomalies (Snort, Suricata)",
      "Écriture et réglage des règles de détection",
      "Analyse et corrélation des alertes",
    ],
    stack: ["Snort", "Suricata", "Linux", "IDS", "Sécurité réseau"],
    featured: false,
    period: "Mars 2025 — Mai 2025",
  },
];

export const skillGroups: SkillGroup[] = [
  {
    category: "Gouvernance, Risque & Conformité",
    evidence: ["dataprotect-consultant", "zerogap", "audit-ssi-iso27001"],
    summary: "Le cœur de mon métier : évaluer, structurer et piloter la sécurité de l'information.",
    skills: ["ISO 27001", "DNSSI", "EBIOS RM", "SMSI", "SoA", "Gestion des risques SI", "Plans d'action", "PCA / PRA"],
    practice: [
      "ISO 27001 — traduction des 114 contrôles en exigences évaluables",
      "DNSSI — couverture des 104 règles du référentiel marocain",
      "EBIOS RM — matrice de risques et scénarios de menace",
      "Plans d'action correctifs — suivi et validation des écarts",
    ],
    appliedIn: ["DATAPROTECT", "ZeroGap", "Audit SSI"],
  },
  {
    category: "Pilotage de projet",
    evidence: ["flairie", "zerogap"],
    summary: "Coordonner des équipes et des livrables dans un cadre structuré.",
    skills: ["Agile / Scrum", "Gestion de backlog", "Analyse des besoins", "Gestion des risques projet", "Documentation"],
    practice: [
      "Animation des sprints, priorisation et suivi des livrables",
      "Analyse des besoins métier et rédaction des spécifications",
      "Coordination d'équipes frontend, backend et fonctionnelles",
    ],
    appliedIn: ["Flairie", "ZeroGap"],
  },
  {
    category: "SOC & sécurité défensive",
    evidence: ["soc-blue-team", "siem-monitoring", "ids-system", "zero-trust"],
    summary: "Détecter, analyser et répondre aux incidents de sécurité.",
    skills: ["Wazuh", "NetXMS", "Snort", "Suricata", "TheHive5", "MISP", "Cortex", "Réponse à incident"],
    practice: [
      "Wazuh — règles de détection et corrélation d'événements",
      "Snort / Suricata — détection d'intrusions réseau",
      "TheHive5 + MISP + Cortex — gestion des incidents et partage d'IoC",
      "Quarantaine automatisée et escalade des incidents",
    ],
    appliedIn: ["Neerelab Technology", "Lab Zero Trust"],
  },
  {
    category: "Architecture & infrastructure",
    evidence: ["zero-trust", "soc-blue-team"],
    summary: "Concevoir des environnements cloisonnés et résilients.",
    skills: ["Zero Trust", "NIST SP 800-207", "Docker", "AWS", "Linux", "Windows Server", "VMware", "VLAN", "SSL / TLS"],
    practice: [
      "Architecture Zero Trust PDP/PEP selon le NIST SP 800-207",
      "Segmentation réseau et cloisonnement des services",
      "Conteneurisation et isolation avec Docker",
      "Administration et durcissement Linux / Windows Server",
    ],
    appliedIn: ["Lab Zero Trust", "Neerelab Technology"],
  },
  {
    category: "Tests d'intrusion",
    evidence: ["zero-trust", "pentest-ms17-010"],
    summary: "Éprouver les défenses pour mieux recommander.",
    skills: ["Pentest", "Metasploit", "Nmap", "Hydra", "ffuf", "Nikto", "CVSS"],
    practice: [
      "Tests d'intrusion réseau et applicatifs",
      "Analyse de vulnérabilités et scoring CVSS",
      "Rapports de remédiation à destination des équipes techniques",
    ],
    appliedIn: ["Lab Zero Trust", "Pentest MS17-010"],
  },
  {
    category: "Forensique",
    evidence: ["forensics-dfir"],
    summary: "Comprendre une compromission après coup.",
    skills: ["Volatility2", "Ghidra", "FTK Imager", "Extraction d'IoC", "MITRE ATT&CK"],
    practice: [
      "Analyse de mémoire vive avec Volatility2",
      "Rétro-ingénierie de binaires avec Ghidra",
      "Cartographie MITRE ATT&CK des techniques observées",
    ],
    appliedIn: ["DFIR & analyse de malware"],
  },
  {
    category: "Développement sécurisé",
    evidence: ["zerogap", "univers-plancher"],
    summary: "Construire des outils métier fiables, sécurisés dès la conception.",
    skills: ["React", "Node.js", "PostgreSQL", "Angular", "Spring Boot", "Java", "Python", "JWT / RBAC", "Swagger"],
    practice: [
      "Applications web full-stack React / Node.js / PostgreSQL",
      "Contrôle d'accès RBAC et authentification JWT",
      "Documentation d'API REST avec Swagger",
    ],
    appliedIn: ["ZeroGap", "Univers Plancher"],
  },
];

export const education: Education[] = [
  {
    id: "ismagi",
    title: "Diplôme d'Ingénieur d'État",
    specialty: "Cybersécurité & Cloud Computing",
    school: "ISMAGI — Rabat",
    period: "2026",
    status: "Obtenu",
  },
  {
    id: "compliance-frameworks",
    title: "Cybersecurity Compliance Framework, Standards & Regulations",
    specialty: "Cadres, normes et réglementations de conformité",
    school: "IBM, via Coursera",
    period: "Décembre 2026",
    status: "Obtenu",
    verifyUrl: "https://coursera.org/verify/39VPH1SRMPFP",
  },
  {
    id: "grc-foundations",
    title: "Foundations of Governance, Risk, and Compliance",
    specialty: "Fondamentaux de la gouvernance, des risques et de la conformité",
    school: "Coursera",
    period: "2026",
    status: "En cours",
  },
  {
    id: "is-auditing",
    title: "Information Systems Auditing, Controls and Assurance",
    specialty: "Audit, contrôles et assurance des systèmes d'information",
    school: "Coursera",
    period: "2026",
    status: "En cours",
  },
];

export const languages: [string, string][] = [
  ["Français", "B1/B2"],
  ["Anglais", "Courant"],
  ["Allemand", "A1/A2/B1"],
];

export const contact = {
  email: "joannajoelison.pro@gmail.com",
  linkedin: "https://linkedin.com/in/joanna-joelison",
  github: "https://github.com/Joelijoa",
  location: "Casablanca, Maroc",
};
