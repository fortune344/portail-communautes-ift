export const DEMO_COMMUNITIES = [
  {
    slug: "lome-dev-circle",
    name: "Lomé Dev Circle",
    status: "active" as const,
    themes: ["Développement web", "Inclusion"],
    description:
      "Cercle de pratique du développement web à Lomé. Ateliers du soir, revues de code et entraide entre personnes qui débutent et personnes plus confirmées.",
    website: "https://exemple.tg/lome-dev-circle",
    linkedin: "https://www.linkedin.com/company/exemple-lome-dev",
    facebook: "",
    referents: [
      { name: "Kofi Agbeko", roleTitle: "Coordinateur", email: "kofi.agbeko@exemple.tg", phone: "+228 90 00 00 01" },
      { name: "Ama Sosso", roleTitle: "Référente ateliers", email: "ama.sosso@exemple.tg", phone: "" },
    ],
  },
  {
    slug: "women-in-data-togo",
    name: "Women in Data Togo",
    status: "active" as const,
    themes: ["Data", "Inclusion"],
    description:
      "Réseau de femmes et d'alliées qui apprennent et transmettent l'analyse de données, SQL et la visualisation, avec une attention particulière aux parcours juniors.",
    website: "https://exemple.tg/women-in-data",
    linkedin: "https://www.linkedin.com/company/exemple-women-in-data",
    facebook: "",
    referents: [
      { name: "Afi Dossou", roleTitle: "Coordinatrice", email: "afi.dossou@exemple.tg", phone: "+228 90 00 00 02" },
    ],
  },
  {
    slug: "campus-code-lome",
    name: "Campus Code Lomé",
    status: "active" as const,
    themes: ["Développement web", "Entrepreneuriat"],
    description:
      "Collectif étudiant lié à l'Université de Lomé : algorithmique, portfolios et premiers déploiements, dans un format court et accompagné.",
    website: "",
    linkedin: "",
    facebook: "https://facebook.com/exemple.campuscode",
    referents: [
      { name: "Selom Kpeglo", roleTitle: "Référent campus", email: "selom.kpeglo@exemple.tg", phone: "+228 90 00 00 03" },
    ],
  },
  {
    slug: "togo-cyber-club",
    name: "Togo Cyber Club",
    status: "active" as const,
    themes: ["Cybersécurité"],
    description:
      "Club de sensibilisation et de pratique défensive : hygiène numérique, hameçonnage et gestes essentiels pour les associations et les campus.",
    website: "https://exemple.tg/togo-cyber",
    linkedin: "",
    facebook: "",
    referents: [
      { name: "Komla Batana", roleTitle: "Référent", email: "komla.batana@exemple.tg", phone: "+228 90 00 00 04" },
    ],
  },
  {
    slug: "agritech-sahel-lab",
    name: "AgriTech Sahel Lab",
    status: "veille" as const,
    themes: ["AgriTech", "Data"],
    description:
      "Expérimentations autour des données agricoles et des capteurs à bas coût. La communauté est en pause, le temps de retrouver un cycle de partenaires.",
    website: "",
    linkedin: "",
    facebook: "",
    referents: [
      { name: "Yawa Tossou", roleTitle: "Référente", email: "yawa.tossou@exemple.tg", phone: "" },
    ],
  },
  {
    slug: "lome-js",
    name: "Lomé JS",
    status: "active" as const,
    themes: ["Développement web"],
    description:
      "Meetup mensuel autour de JavaScript et TypeScript. Courts exposés, retours d'expérience et exercices guidés, ouverts aux curieux.",
    website: "https://exemple.tg/lome-js",
    linkedin: "https://www.linkedin.com/company/exemple-lome-js",
    facebook: "",
    referents: [
      { name: "Edem Lawson", roleTitle: "Organisateur", email: "edem.lawson@exemple.tg", phone: "+228 90 00 00 06" },
    ],
  },
  {
    slug: "design-produit-tg",
    name: "Design & Produit TG",
    status: "active" as const,
    themes: ["Design", "Inclusion"],
    description:
      "Praticiens du design de service et de l'interface. Recherche utilisateur, accessibilité et collaboration avec les équipes techniques.",
    website: "",
    linkedin: "https://www.linkedin.com/company/exemple-design-tg",
    facebook: "",
    referents: [
      { name: "Akossiwa Gaba", roleTitle: "Référente", email: "akossiwa.gaba@exemple.tg", phone: "+228 90 00 00 07" },
    ],
  },
  {
    slug: "robotique-junior-lome",
    name: "Robotique Junior Lomé",
    status: "active" as const,
    themes: ["Robotique", "Intelligence artificielle"],
    description:
      "Ateliers du samedi pour les 15-24 ans : Arduino, robots suiveurs et initiation encadrée, sans collecte de données au-delà de la présence.",
    website: "",
    linkedin: "",
    facebook: "https://facebook.com/exemple.robotiquejunior",
    referents: [
      { name: "Mawuli Akakpo", roleTitle: "Animateur", email: "mawuli.akakpo@exemple.tg", phone: "+228 90 00 00 08" },
      { name: "Esi Adjovi", roleTitle: "Animatrice", email: "esi.adjovi@exemple.tg", phone: "" },
    ],
  },
];

export type DemoEvent = {
  community: string;
  title: string;
  dayOffset: number;
  hour: number;
  type: "atelier" | "meetup" | "formation" | "hackathon" | "conference" | "autre";
  location: string;
  summary: string;
  cancel?: boolean;
  report?: boolean;
  photos?: boolean;
};

export const DEMO_EVENTS: DemoEvent[] = [
  { community: "lome-dev-circle", title: "Initiation à Git et GitHub", dayOffset: -320, hour: 18, type: "atelier", location: "IFT – Salle Lomé", summary: "Premiers pas : dépôts, commits et travail à plusieurs, à partir d'exemples concrets.", report: true },
  { community: "lome-dev-circle", title: "Soirée retours de stage", dayOffset: -250, hour: 18, type: "meetup", location: "IFT – Auditorium", summary: "Trois retours d'expérience courts, puis un temps d'échanges sur la recherche de stage.", report: true },
  { community: "lome-dev-circle", title: "Formation express Next.js", dayOffset: -180, hour: 9, type: "formation", location: "IFT – Salle Kara", summary: "Une journée pour comprendre le routage, les formulaires et le déploiement d'une petite application.", report: true, photos: true },
  { community: "lome-dev-circle", title: "Hackathon services de proximité", dayOffset: -120, hour: 9, type: "hackathon", location: "IFT – Auditorium", summary: "Week-end d'équipes mixtes autour de services utiles à un quartier de Lomé.", report: true, photos: true },
  { community: "lome-dev-circle", title: "Atelier accessibilité web", dayOffset: -40, hour: 16, type: "atelier", location: "IFT – Médiathèque", summary: "Contrastes, formulaires et lecteurs d'écran, sur des pages apportées par les participantes et participants.", report: false },
  { community: "lome-dev-circle", title: "Clinique de code ouverte", dayOffset: 0, hour: 9, type: "atelier", location: "IFT – Salle Lomé", summary: "Séance du jour : chacune et chacun vient avec un blocage, le groupe aide à le débloquer.", photos: true },
  { community: "lome-dev-circle", title: "Meetup de fin d'année", dayOffset: 12, hour: 18, type: "meetup", location: "IFT – Auditorium", summary: "Bilan collectif de l'année et choix des thèmes du prochain trimestre." },
  { community: "women-in-data-togo", title: "Petit-déjeuner data et égalité", dayOffset: -340, hour: 8, type: "meetup", location: "IFT – Médiathèque", summary: "Échanges sur les parcours en data et les freins concrets rencontrés à Lomé.", report: true },
  { community: "women-in-data-togo", title: "Formation SQL pour l'analyse", dayOffset: -210, hour: 9, type: "formation", location: "IFT – Salle Kara", summary: "Requêtes, jointures et premières agrégations, à partir d'un jeu de données fictif.", report: true, photos: true },
  { community: "women-in-data-togo", title: "Atelier tableaux de bord", dayOffset: -95, hour: 14, type: "atelier", location: "IFT – Salle Lomé", summary: "Construire un tableau lisible : choisir trois indicateurs, pas trente.", report: true },
  { community: "women-in-data-togo", title: "Meetup carrières data", dayOffset: -22, hour: 18, type: "meetup", location: "Université de Lomé", summary: "Témoignages de juniors en poste et questions sur les premiers mois.", report: false },
  { community: "women-in-data-togo", title: "Atelier Python pour les statistiques", dayOffset: 6, hour: 9, type: "atelier", location: "IFT – Salle Kara", summary: "Manipulation de tableaux et graphiques simples, sans prérequis lourd." },
  { community: "campus-code-lome", title: "Formation algorithmique, semestre 1", dayOffset: -360, hour: 14, type: "formation", location: "Université de Lomé", summary: "Structures de base et exercices corrigés, pour préparer les projets de fin d'études.", report: true },
  { community: "campus-code-lome", title: "Atelier portfolio étudiant", dayOffset: -150, hour: 10, type: "atelier", location: "IFT – Médiathèque", summary: "Mettre en ligne un portfolio sobre : une page, trois projets, un texte clair.", report: true },
  { community: "campus-code-lome", title: "Hackathon campus 48 h", dayOffset: -70, hour: 9, type: "hackathon", location: "IFT – Auditorium", summary: "Équipes étudiantes, sujet annoncé le matin, démonstration le dimanche.", report: true, photos: true },
  { community: "campus-code-lome", title: "Meetup projets de fin d'études", dayOffset: -11, hour: 16, type: "meetup", location: "Université de Lomé", summary: "Présentations courtes et retours bienveillants sur le cadrage des sujets.", report: false },
  { community: "campus-code-lome", title: "Atelier premier déploiement", dayOffset: 9, hour: 14, type: "atelier", location: "IFT – Salle Lomé", summary: "Mettre une application en ligne, du dépôt jusqu'à l'adresse publique." },
  { community: "togo-cyber-club", title: "Sensibilisation à l'hygiène numérique", dayOffset: -300, hour: 10, type: "atelier", location: "IFT – Salle Lomé", summary: "Mots de passe, mises à jour et réflexes face à un message suspect.", report: true },
  { community: "togo-cyber-club", title: "Atelier hameçonnage", dayOffset: -110, hour: 16, type: "atelier", location: "IFT – Salle Kara", summary: "Lire un courriel piégé fictif et décider, ensemble, quoi faire.", report: true },
  { community: "togo-cyber-club", title: "Table ronde réponse à incident", dayOffset: -35, hour: 18, type: "meetup", location: "IFT – Auditorium", summary: "Que fait une petite association le jour où un compte est compromis ?", report: false },
  { community: "togo-cyber-club", title: "Conférence sécurité des associations", dayOffset: -200, hour: 17, type: "conference", location: "IFT – Auditorium", summary: "Conférence annulée : l'intervenant n'a pas pu se déplacer.", cancel: true },
  { community: "togo-cyber-club", title: "Introduction à la cryptographie", dayOffset: 16, hour: 9, type: "formation", location: "IFT – Salle Kara", summary: "Notions utiles, sans entrer dans le détail mathématique." },
  { community: "agritech-sahel-lab", title: "Atelier capteurs à bas coût", dayOffset: -400, hour: 9, type: "atelier", location: "IFT – Salle Kara", summary: "Montage simple et limites d'un capteur d'humidité, sur la table.", report: true, photos: true },
  { community: "agritech-sahel-lab", title: "Meetup données météo", dayOffset: -260, hour: 16, type: "meetup", location: "En ligne", summary: "Séance annulée faute de connexion stable ce jour-là.", cancel: true },
  { community: "agritech-sahel-lab", title: "Formation cartographie des parcelles", dayOffset: -170, hour: 9, type: "formation", location: "IFT – Médiathèque", summary: "Lire une carte, tracer une parcelle fictive, comprendre ce qu'on ne doit pas publier.", report: true },
  { community: "lome-js", title: "Meetup JavaScript de janvier", dayOffset: -330, hour: 18, type: "meetup", location: "IFT – Salle Lomé", summary: "Deux exposés de vingt minutes et un exercice collectif.", report: true },
  { community: "lome-js", title: "Atelier TypeScript pragmatique", dayOffset: -140, hour: 18, type: "atelier", location: "IFT – Salle Lomé", summary: "Typer un petit module existant, sans réécrire toute l'application.", report: true },
  { community: "lome-js", title: "Formation tests côté navigateur", dayOffset: -75, hour: 9, type: "formation", location: "IFT – Salle Kara", summary: "Écrire trois tests utiles plutôt qu'une couverture décorative.", report: true, photos: true },
  { community: "lome-js", title: "Meetup : ce qu'on a livré", dayOffset: -8, hour: 18, type: "meetup", location: "IFT – Auditorium", summary: "Retours sur des livraisons récentes, sans diaporama interminable.", report: false },
  { community: "lome-js", title: "Atelier files d'attente avec Node.js", dayOffset: 4, hour: 18, type: "atelier", location: "IFT – Salle Lomé", summary: "Pourquoi une tâche lente ne doit pas bloquer la réponse à l'utilisateur." },
  { community: "design-produit-tg", title: "Atelier recherche utilisateur", dayOffset: -230, hour: 10, type: "atelier", location: "IFT – Médiathèque", summary: "Préparer cinq questions, mener un entretien, noter sans interpréter trop vite.", report: true },
  { community: "design-produit-tg", title: "Meetup critiques de maquettes", dayOffset: -125, hour: 17, type: "meetup", location: "IFT – Salle Lomé", summary: "Séance annulée, reportée pour laisser le temps de préparer les maquettes.", cancel: true },
  { community: "design-produit-tg", title: "Formation Figma pour les devs", dayOffset: -55, hour: 9, type: "formation", location: "IFT – Salle Kara", summary: "Lire un fichier, commenter, et savoir ce qui est prêt à développer.", report: true },
  { community: "design-produit-tg", title: "Atelier formulaire public", dayOffset: -16, hour: 14, type: "atelier", location: "IFT – Médiathèque", summary: "Alléger un formulaire : chaque champ doit justifier sa présence.", report: false },
  { community: "design-produit-tg", title: "Conférence accessibilité inclusive", dayOffset: 8, hour: 17, type: "conference", location: "IFT – Auditorium", summary: "Conférence ouverte sur les formulaires, le langage et le contraste." },
  { community: "robotique-junior-lome", title: "Découverte Arduino", dayOffset: -190, hour: 9, type: "atelier", location: "IFT – Salle Kara", summary: "Brancher une LED, comprendre une broche, ranger le matériel.", report: true, photos: true },
  { community: "robotique-junior-lome", title: "Club du samedi : robots suiveurs", dayOffset: -85, hour: 9, type: "atelier", location: "IFT – Salle Kara", summary: "Régler un robot suiveur de ligne et expliquer son choix au groupe.", report: true, photos: true },
  { community: "robotique-junior-lome", title: "Hackathon junior énergie", dayOffset: -48, hour: 9, type: "hackathon", location: "IFT – Auditorium", summary: "Une journée pour imaginer un petit dispositif utile, avec un jury bienveillant.", report: true, photos: true },
  { community: "robotique-junior-lome", title: "Formation sécurité en atelier", dayOffset: -14, hour: 9, type: "formation", location: "IFT – Salle Kara", summary: "Règles de l'atelier, outils et ce qu'on ne branche pas tout seul.", report: false },
  { community: "robotique-junior-lome", title: "Démonstration de fin d'année", dayOffset: 3, hour: 10, type: "autre", location: "IFT – Auditorium", summary: "Les groupes montrent ce qu'ils ont construit depuis septembre." },
];

export const DEMO_CONVENTIONS = [
  {
    community: "lome-dev-circle",
    object: "Accompagnement des ateliers web et mise à disposition de salles",
    signedOffset: -240,
    expiresOffset: 18,
    pdf: true,
  },
  {
    community: "lome-dev-circle",
    object: "Cycle de cliniques de code ouvertes au public",
    signedOffset: -30,
    expiresOffset: 220,
    pdf: false,
  },
  {
    community: "women-in-data-togo",
    object: "Partenariat formations data et égalité des chances",
    signedOffset: -300,
    expiresOffset: 160,
    pdf: true,
  },
  {
    community: "togo-cyber-club",
    object: "Sensibilisation à l'hygiène numérique auprès des associations",
    signedOffset: -420,
    expiresOffset: -45,
    pdf: true,
  },
  {
    community: "campus-code-lome",
    object: "Accueil des ateliers étudiants sur le site de l'Institut",
    signedOffset: -120,
    expiresOffset: 300,
    pdf: false,
  },
  {
    community: "lome-js",
    object: "Meetup mensuel JavaScript et TypeScript",
    signedOffset: -90,
    expiresOffset: 400,
    pdf: true,
  },
];

export const FIRST_NAMES_F = ["Akossiwa", "Afi", "Ama", "Esi", "Yawa", "Ablavi", "Akofa", "Kafui", "Essi", "Abla", "Akpe", "Enyonam", "Kokoe", "Sefako", "Akouvi", "Edinam", "Aku", "Mawussi", "Ayaba", "Dede"];
export const FIRST_NAMES_M = ["Koffi", "Kokou", "Komla", "Mawuli", "Kossi", "Yao", "Kodjo", "Mensah", "Selom", "Kokouvi", "Elom", "Komi", "Mawuko", "Koku", "Edem", "Kpatcha", "Agbeko", "Kwame", "Komlan", "Yaovi"];
export const LAST_NAMES = ["Lawson", "Amegbo", "Agbodjan", "Attiogbe", "Dossou", "Akakpo", "Tchakondo", "Adjovi", "Houngbo", "Tossou", "Kpodar", "Olympio", "Gaba", "Amevor", "Sokpoh", "Batana", "Kpeglo", "Agbossou", "Tchalla", "Dosseh"];
export const DEMO_COMMUNES = ["Agoè-Nyivé", "Bè", "Tokoin", "Adidogomé", "Hédzranawoé", "Baguida", "Kégué", "Nyékonakpoè", "Djidjolé", "Kodjoviakopé", "Cacaveli", "Tsévié"];
