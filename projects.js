const projects = [
  {
    "name": "GMAO en milieu nucléaire",
    "filter": ["maintenance"],
    "field": "Nucléaire · GMAO",
    "title": "Douze indicateurs, spécifiés champ par champ",
    "intro": "Sur un site nucléaire, les équipes traitaient environ 400 interventions par mois. Chacune calculait la disponibilité des équipements à sa façon.",
    "actions": [
      "Fiche par indicateur avec formule, périmètre, fréquence et champs source",
      "Dictionnaire de données et règles de gestion, versionnés",
      "Recette fonctionnelle avec les exploitants, cas limites inclus"
    ],
    "flow": [
      "Interventions",
      "≈ 400 / mois",
      "Champs source",
      "dans la GMAO",
      "Règle de calcul",
      "formule · périmètre",
      "Recalcul",
      "dans l’outil",
      "Décision",
      "signée par l’exploitant"
    ],
    "info": [
      "2021",
      "Spécification fonctionnelle",
      "6 semaines",
      "GMAO · SQL · Méthodes"
    ],
    "result": "12",
    "caption": "indicateurs de maintenance définis avec les exploitants",
    "proof": "Les douze indicateurs correspondent aux définitions examinées avec les exploitants. Quatre avaient des données source insuffisantes. Le nombre d’indicateurs finalement mis en service n’est pas publié.",
    "story": [
      "Le site voulait un tableau de bord. Avant de le construire, j’ai demandé aux exploitants de préciser, pour chacun des douze indicateurs, quelles interventions compter, à quelle fréquence et à partir de quels champs de la GMAO.",
      "En trois réunions, nous avons découvert que les données saisies ne permettaient pas de calculer quatre indicateurs. Nous avons corrigé la saisie ou abandonné l’indicateur, puis consigné, daté et signé chaque décision."
    ],
    "choices": [
      "Faire signer chaque définition par l’exploitant avant de paramétrer l’outil.",
      "Afficher « N/D » lorsque la donnée manque. Un zéro aurait faussé le calcul.",
      "Confier la recette aux exploitants, sur leurs propres cas limites."
    ]
  },
  {
    "name": "Maintenance prédictive",
    "filter": ["maintenance","dev"],
    "field": "Process · Prédictif",
    "title": "Anticiper l’arrêt d’une presse",
    "intro": "Les techniciens repéraient les défaillances au bruit. Sur cette presse de quarante ans, j’ai cherché quels signaux de l’automate pouvaient les prévenir plus tôt.",
    "actions": [
      "Acquisition OPC UA à 1 Hz, tampon local, reprise après coupure réseau",
      "Modèle de dérive par cycle entraîné sur dix-huit mois d’historique",
      "Seuil d’alerte réglable par chaque équipe"
    ],
    "flow": [
      "Presse",
      "40 ans",
      "Automate",
      "OPC UA 1 Hz",
      "Collecteur",
      "tampon 4 h",
      "Modèle de dérive",
      "par cycle",
      "Alerte",
      "seuil / équipe"
    ],
    "info": [
      "2022",
      "Data · ML · intégration",
      "4 mois",
      "Python · OPC UA · TimescaleDB · scikit-learn"
    ],
    "result": "36 h",
    "caption": "d’avance sur l’arrêt, en moyenne",
    "proof": "Les 36 h correspondent à l’avance moyenne annoncée pour cette presse. Les 18 mois désignent l’historique d’entraînement. Le nombre d’arrêts évalués, leur période et le taux de fausses alertes ne sont pas publiés. Les séries présentées dans les exercices sont fictives.",
    "story": [
      "Chaque seconde, je relève par OPC UA la pression du vérin, la température de l’huile et le temps de montée en pression. Ce sont les trois variables qui évoluent avant une panne. Le collecteur conserve quatre heures de données et les synchronise au retour du réseau.",
      "Une régression compare les indicateurs de chaque cycle à une référence propre à l’équipe. Le modèle donne une avance en heures. Les techniciens de maintenance règlent eux-mêmes les seuils, machine par machine."
    ],
    "choices": [
      "Un modèle simple qu’on peut expliquer à six heures du matin, en trois phrases.",
      "Laisser chaque équipe ajuster le seuil sans modifier le code.",
      "Exploiter la lenteur de la dérive. Une moyenne mobile fait déjà 80 % du travail."
    ]
  },
  {
    "name": "Assistant documentaire",
    "filter": ["maintenance","dev"],
    "field": "IA · Documentation",
    "title": "Retrouver une procédure parmi 12 000 pages",
    "intro": "Les notices étaient rédigées en trois langues. Trouver la bonne procédure prenait vingt minutes et nécessitait souvent l’aide d’un collègue expérimenté.",
    "actions": [
      "Ingestion (OCR, découpe, embeddings) et index vectoriel local",
      "Recherche augmentée avec citation de la page et du schéma d’origine",
      "Déploiement hors ligne sur le réseau du site"
    ],
    "flow": [
      "12 000 pages",
      "3 langues",
      "OCR · découpe",
      "par section",
      "Embeddings",
      "calcul local",
      "Index pgvector",
      "sur site",
      "Réponse citée",
      "page + schéma"
    ],
    "info": [
      "2024",
      "IA · RAG · déploiement",
      "10 semaines",
      "Python · RAG · pgvector · LLM local"
    ],
    "result": "20 s",
    "caption": "pour retrouver une procédure, sources à l’appui",
    "proof": "Les 20 min décrivent la recherche manuelle avant déploiement. Les 20 s correspondent au délai annoncé avec l’assistant. Le nombre de recherches et la durée de la vérification humaine ne sont pas publiés.",
    "story": [
      "Couper une procédure en deux peut produire une réponse fausse très convaincante. J’ai donc découpé les manuels par section et par schéma. Les représentations vectorielles et l’index restent dans pgvector sur le site. Le modèle tourne sur le réseau technique.",
      "Chaque réponse indique la page, le numéro de section et le schéma d’origine. Un technicien peut les vérifier en deux secondes. Quand le score est trop faible, l’outil répond qu’il ne sait pas. C’est ce qui a convaincu les équipes de l’adopter."
    ],
    "choices": [
      "Exiger une citation pour chaque réponse.",
      "Suivre la structure des manuels lors de l’indexation.",
      "Prévoir explicitement le cas où l’outil ne trouve aucune réponse fiable."
    ]
  },
  {
    "name": "Vision industrielle",
    "filter": ["auto","dev"],
    "field": "IA · Qualité",
    "title": "Contrôler cent pièces par heure, à la caméra",
    "intro": "Le contrôle final couvrait deux pièces sur dix. Les huit autres partaient directement chez le client.",
    "actions": [
      "Éclairage et cadrage calibrés, acquisition à trente images par seconde",
      "Détection légère exécutée sur l’edge, sans GPU centralisé",
      "Boucle de validation humaine qui réentraîne le modèle sur les cas douteux"
    ],
    "flow": [
      "Caméra",
      "30 i/s",
      "Boîtier edge",
      "sans GPU central",
      "Détection",
      "modèle léger",
      "OK / NG",
      "2 seuils",
      "Relecture",
      "réentraînement"
    ],
    "info": [
      "2025",
      "Vision · edge · MLOps",
      "5 mois",
      "Python · OpenCV · YOLO · Edge"
    ],
    "result": "100 %",
    "caption": "des pièces contrôlées, au lieu de 20 %",
    "proof": "Le résultat mesure la couverture du contrôle sur la ligne. Les taux de défauts manqués et de fausses alertes ne sont pas publiés.",
    "story": [
      "J’ai commencé par l’optique. Dans une chambre claire, sur fond mat, une lumière rasante fait ressortir les rayures. Un boîtier à côté de la ligne exécute ensuite le modèle de détection.",
      "Quand le score se situe entre deux seuils, un opérateur examine la pièce. Ses corrections viennent enrichir le jeu d’entraînement du mois suivant."
    ],
    "choices": [
      "Consacrer deux semaines au réglage de la lumière avant d’entraîner le réseau de neurones.",
      "Traiter les images au pied de la ligne pour garder la vidéo dans l’atelier.",
      "Suivre les faux positifs chaque semaine. Un opérateur qui perd confiance dans l’outil finit par l’éteindre."
    ]
  },
  {
    "name": "Lecture des rapports d’intervention",
    "filter": ["maintenance","auto"],
    "field": "IA · Documents",
    "title": "Du rapport papier à la GMAO",
    "intro": "Chaque vendredi après-midi, l’équipe recopiait dans la GMAO les informations des rapports d’intervention scannés.",
    "actions": [
      "OCR et extraction structurée (compteurs, pièces, temps) avec score de confiance",
      "File de relecture humaine pour tout ce qui passe sous le seuil",
      "Export idempotent vers la GMAO, avec journal des rejets"
    ],
    "flow": [
      "PDF scanné",
      "1 200 / an",
      "OCR",
      "zones de texte",
      "Extraction",
      "schéma strict",
      "Score",
      "confiance",
      "GMAO",
      "export idempotent"
    ],
    "info": [
      "2025",
      "IA · pipeline documentaire",
      "8 semaines",
      "Python · OCR · LLM · API GMAO"
    ],
    "result": "1 200",
    "caption": "rapports structurés par an, sans ressaisie complète",
    "proof": "La part des rapports envoyés en relecture est passée de 30 % à 6 % sur douze mois. Les champs douteux restent à valider avant export dans la GMAO.",
    "story": [
      "J’ai défini les champs attendus pour le compteur, les pièces, le temps passé et la signature. L’OCR repère le texte, puis le modèle remplit les champs. Il attribue un score de confiance à chacun et au rapport entier.",
      "Sous le seuil, le document part en relecture avec les zones douteuses surlignées. Réexporter le même rapport ne crée aucun doublon. En douze mois, la part des documents à relire est passée de 30 % à 6 %."
    ],
    "choices": [
      "Imposer un format de sortie que la GMAO peut lire directement.",
      "Montrer aux relecteurs les zones qui demandent leur attention.",
      "Dès le premier export, empêcher l’enregistrement d’un même rapport deux fois."
    ]
  },
  {
    "name": "Traçabilité des lots",
    "filter": ["dev"],
    "field": "Atelier · Traçabilité",
    "title": "Suivre les lots sur quatre lignes",
    "intro": "Chaque ligne avait son carnet papier. Le soir, l’équipe devait ressaisir les numéros de lot, avec un risque d’erreur à chaque copie.",
    "actions": [
      "API d’enregistrement des scans dans PostgreSQL avec contrôle des doublons",
      "Étiquettes ZPL au format de chaque ligne",
      "Écran opérateur qui survit à une coupure Wi-Fi et resynchronise"
    ],
    "flow": [
      "Scan",
      "1 geste",
      "API",
      "idempotente",
      "Postgres",
      "lot · bobine",
      "Étiquettes ZPL",
      "format ligne",
      "Hors ligne",
      "sync différée"
    ],
    "info": [
      "2023",
      "Automatisation · produit",
      "6 semaines",
      "Node · Postgres · ZPL · PWA"
    ],
    "result": "100 %",
    "caption": "des lots traçables, de la matière au client",
    "proof": "Le périmètre annoncé couvre les quatre lignes équipées. La période de suivi et le nombre de lots audités ne sont pas publiés.",
    "story": [
      "Je voulais garder un seul geste pour l’opérateur. Un scan suffit. L’API reconnaît les scans déjà traités, l’imprimante produit une étiquette au format de la ligne et l’écran conserve les scans quand le Wi-Fi tombe.",
      "La synchronisation est différée et résout les conflits par horodatage local. En cas de rappel produit, on remonte d’un lot à la bobine puis au client en une requête."
    ],
    "choices": [
      "Reprendre le format d’étiquette de chaque ligne.",
      "Conserver les scans localement pour absorber les coupures réseau.",
      "Réutiliser les données déjà saisies à chaque étape."
    ]
  },
  {
    "name": "Rapports GMAO automatisés",
    "filter": ["maintenance","auto"],
    "field": "Qualité · Reporting",
    "title": "Le rapport de 7 h se fabrique à 6 h",
    "intro": "Trois sources, deux formats, quarante minutes par jour à copier-coller des chiffres.",
    "actions": [
      "Extraction GMAO, ERP et CSV, contrôle d’écarts avant publication",
      "PDF et Excel générés, envoyés, archivés, avec journal d’exécution",
      "Alerte si une source manque, plutôt qu’un rapport silencieusement faux"
    ],
    "flow": [
      "3 sources",
      "GMAO · ERP · CSV",
      "Extraction",
      "6 h",
      "Contrôle écarts",
      "seuils",
      "PDF · Excel",
      "archivés",
      "Envoi",
      "journalisé"
    ],
    "info": [
      "2020",
      "Automatisation",
      "3 semaines",
      "Python · pandas · Playwright · Cron"
    ],
    "result": "≈ 240 h",
    "caption": "de saisie évitées par an selon l’estimation du projet",
    "proof": "L’estimation du projet repose sur un gain annoncé d’environ 40 min par jour. À ce rythme, 240 h correspondent à 360 jours de reporting. Cette fréquence reste à confirmer. Le calculateur part de 220 jours pour une autre équipe et affiche 146,7 h de saisie brute avant automatisation.",
    "story": [
      "À six heures, le script interroge la GMAO et l’ERP, lit le fichier CSV de la qualité et compare les données avec celles de la veille. Si une source manque ou si un écart dépasse le seuil, l’envoi signale le problème et suspend la publication des chiffres concernés.",
      "Au-delà des quarante minutes gagnées chaque jour, l’équipe peut vérifier comment le rapport a été produit. Elle retrouve le journal d’exécution et le PDF dans les archives."
    ],
    "choices": [
      "Signaler les anomalies avant de diffuser les chiffres.",
      "Écrire un journal lisible par l’équipe de production.",
      "S’en tenir à une tâche planifiée, un dossier et un courriel."
    ]
  },
  {
    "name": "Suivi énergétique",
    "filter": ["auto","dev"],
    "field": "Énergie · Supervision",
    "title": "Réduire la consommation à l’arrêt",
    "intro": "La veille coûtait plus cher que les journées pleines. Le total mensuel des compteurs masquait cette dépense.",
    "actions": [
      "Compteurs Modbus TCP remontés en séries temporelles",
      "Tableaux par ligne, par équipe, par poste — et par heure creuse",
      "Détection des dérives hors production, seuil par machine"
    ],
    "flow": [
      "Compteurs",
      "Modbus TCP",
      "Passerelle",
      "1 minute",
      "InfluxDB",
      "séries",
      "Grafana",
      "ligne · équipe",
      "Alerte",
      "heure creuse"
    ],
    "info": [
      "2022",
      "Data · supervision",
      "4 semaines",
      "Modbus · InfluxDB · Grafana"
    ],
    "result": "−11 %",
    "caption": "sur la consommation de veille",
    "proof": "Les seuils ont été calibrés sur trois semaines d’observation. Les dates, les volumes et le périmètre de la comparaison qui aboutit à −11 % ne sont pas publiés. La courbe de l’exercice est fictive.",
    "story": [
      "Toutes les minutes, une passerelle interroge les compteurs en Modbus TCP et enregistre les valeurs dans InfluxDB. Les tableaux détaillent la consommation par ligne, par équipe, par poste et surtout par heure creuse.",
      "Les dérives sont détectées par seuil et par machine, calibrés sur trois semaines d’observation. La première alerte utile a été un compresseur qui tournait la nuit pour rien."
    ],
    "choices": [
      "Mesurer avant de promettre des économies.",
      "Fixer les seuils machine par machine.",
      "Concevoir les tableaux pour une lecture rapide par le chef d’équipe."
    ]
  },
  {
    "name": "Applications hors ligne",
    "filter": ["dev"],
    "field": "Hors usine · Produits",
    "title": "Des applications qui marchent sans réseau",
    "intro": "Dans un atelier, un hangar ou un sous-sol, comment continuer à travailler quand le serveur est inaccessible et la 4G absente ?",
    "actions": [
      "PWA hors-ligne, stockage local, synchronisation différée et résolution de conflits",
      "Build reproductible, zéro backend, déploiement en un fichier",
      "Budget de performance mesuré à chaque livraison"
    ],
    "flow": [
      "Navigateur",
      "PWA",
      "IndexedDB",
      "local",
      "Sync différée",
      "version",
      "API",
      "optionnelle",
      "Build",
      "1 fichier"
    ],
    "info": [
      "2023 — 2026",
      "Produit · front",
      "en continu",
      "React · Vite · Dexie · TypeScript"
    ],
    "result": "0",
    "caption": "serveur à administrer",
    "proof": "Le fichier autonome fonctionne en local. La synchronisation entre plusieurs appareils requiert une API. L’ouverture en moins de deux secondes sur téléphone de 2019 est un objectif de conception.",
    "story": [
      "Les applications conservent leurs données dans le navigateur. Au retour du réseau, elles se synchronisent et résolvent les conflits par version. La livraison tient en un seul fichier, sans serveur à administrer ni frais d’hébergement.",
      "À chaque livraison, je mesure le délai avant la première interaction, le poids des fichiers et le nombre de requêtes. Mon objectif pour une application d’atelier est une ouverture en moins de deux secondes sur un téléphone de 2019."
    ],
    "choices": [
      "Assurer d’abord le fonctionnement hors ligne.",
      "Rendre la connexion à une API facultative.",
      "Mesurer les performances à chaque livraison."
    ]
  }
];
