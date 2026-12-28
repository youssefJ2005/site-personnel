# Repères du site personnel

## Organisation
- Le dépôt doit rester nommé `youssefJ2005.github.io` : c’est le format du site utilisateur GitHub Pages.
- Le dossier local est `site_personnel/`.
- Pages : `index.html`, `parcours/index.html`, `projets/index.html` et `contact/index.html`.
- Domaine personnalisé : `youssefjemai.fr`.

## Contenu et règles
- Utiliser les informations personnelles fournies par Youssef; ne pas inventer de dates, d’établissements ou d’expériences.
- Présenter son parcours actuel : études en robotique à Polytech Nice Sophia, Université Côte d’Azur, et projet ROB3.
- Garder des textes courts, clairs et compréhensibles par le grand public.
- Garder les deux adresses mail fournies et le lien vers `https://rob.youssefjemai.fr/robot_modulaire/`.

## Interface
- Palette graphite chaud : niveaux de gris teintés chaud (fond #2c2a26 / #272523, texte ivoire, pas de blanc pur) et un seul accent sable #d9c7a6 pour l’action principale et la sélection; éviter un fond noir presque pur.
- Boutons et icônes : coins continus G2 (`corner-shape: squircle`, repli en arrondi classique).
- Fond 3D de l’accueil : `fond3d.js` et `fond3d.bin` sont copiés depuis le site du robot (`outils/nuage.py`) ; ne pas les modifier ici.
- Navigation visible sur ordinateur et menu ouvrable au clavier sur mobile; Échap et clic sur un lien ferment le menu.
- Pages responsive, focus visible et préférences de mouvement réduit respectées.
- Vouvoiement partout; flèches : → page du site, ↗ autre site.
- Animations `images/module-*.mp4` et `.jpg` : copiées depuis `site_robot_modulaire/robot_modulaire/assets/` après `generer.py`.
- Photos dans `images/`, copiées depuis le site du robot : ne jamais modifier `projet_ROB3/`.
- Quand le robot avance (nouvelle séance terminée), mettre à jour l’état du projet sur l’accueil et dans `projets/`.
