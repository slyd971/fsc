# Guide du back-office French Soca Crew

Ce guide explique comment modifier le site French Soca Crew sans aucune connaissance technique.

## 1. Se connecter

Le back-office est à l'adresse **https://frenchsocacrew.com/studio**.

Connectez-vous avec le compte (Google, GitHub ou email) qui a été invité sur le projet Sanity. Si vous voyez « accès refusé », demandez une invitation à l'administrateur.

## 2. Le menu, dans l'ordre du site

| Menu | Ce que ça modifie sur le site |
|---|---|
| 🏠 **Page d'accueil** | Toutes les sections de l'accueil : bandeau d'ouverture, à propos, vidéos, trips, galerie, témoignages, contact |
| 🌍 **Trips** | Les voyages : carte dans la liste, page détail, moments, packs et prix |
| 🖼 **Galerie photos** | Les photos, rangées par dossier (London, Rotterdam…) |
| 💬 **Témoignages** | Les avis des voyageurs |
| 📄 **Textes des pages** | L'introduction des pages « Trips » et « Galerie » |
| ⚙️ **Réglages du site** | Coordonnées (WhatsApp, email, Instagram), menu du haut, réseaux sociaux |

## 3. La règle d'or : modifier → Publier → Voir sur le site

1. Ouvrez un élément et modifiez les champs. Tout est enregistré automatiquement **en brouillon** : rien n'est visible sur le site.
2. Cliquez sur le bouton vert **Publish** (en bas à droite). C'est seulement à ce moment-là que le site change.
3. Cliquez sur la flèche à côté de Publish puis **Voir sur le site** pour vérifier le résultat (comptez jusqu'à 1 minute de mise à jour).

En cas d'erreur, l'onglet **History** (horloge en haut à droite) permet de revenir à une version précédente.

## 4. Les champs Français / English

Chaque texte a deux cases côte à côte : 🇫🇷 Français et 🇬🇧 English.

- Le français est obligatoire : c'est la langue principale du site.
- Si l'anglais est vide, la version anglaise du site affiche le texte français.

## 5. Tâches courantes

### Changer le numéro WhatsApp ou l'email

⚙️ **Réglages du site** → **Coordonnées de contact** → cliquez sur la ligne à modifier.

- **Type** : WhatsApp, Email, Téléphone ou Instagram (choisit l'icône)
- **Valeur visible** : ce qui est écrit sur le site, ex. `+33 6 12 34 56 78`
- **Lien** : ce qui s'ouvre au clic
  - WhatsApp : `https://wa.me/33612345678` (indicatif 33, sans le 0, sans + ni espaces)
  - Email : `mailto:contact@exemple.com`
  - Téléphone : `tel:+33612345678`

Le formulaire de contact du site envoie les demandes vers ce WhatsApp (ou vers l'email s'il n'y a pas de WhatsApp).

### Ajouter un trip

🌍 **Trips** → bouton **+** en haut de la liste.

Remplissez au minimum : **Titre**, **Image de carte**, **Description courte**. Dans l'onglet **Réglages**, l'**Ordre d'affichage** définit la position (1 = en premier). L'adresse de la page (URL) est créée par un administrateur.

### Ajouter des photos à la galerie

🖼 **Galerie photos** → **Photos par dossier** → choisissez le dossier → bouton **+**.

La photo est automatiquement rangée dans ce dossier. Ajoutez un titre et une courte description de l'image (« texte alternatif ») : elle sert aux malvoyants et à Google.

Pour importer beaucoup de photos d'un coup, demandez à l'administrateur (import en masse disponible).

### Ajouter un témoignage

💬 **Témoignages** → **+**. Renseignez le prénom (ex. « Camille R. ») et la citation. Cochez **Mettre en avant** pour qu'il s'affiche en premier.

### Modifier une section de l'accueil

🏠 **Page d'accueil** → **Sections de la page** → cliquez sur la section.

- Modifiez le contenu d'une section existante plutôt que de la supprimer.
- L'ordre des sections de l'accueil est fixe : les déplacer ne change rien.
- Dans les sections Trips, Galerie et Témoignages, **laissez la liste vide** pour afficher automatiquement tous les trips, les photos les plus récentes et tous les témoignages. Remplissez-la seulement pour choisir une sélection précise.

### Ajouter une vidéo

🏠 **Page d'accueil** → **Bloc vidéos** → **Vidéos** → **+**.

- Importez un fichier **MP4** (50 Mo max conseillé, 1080p max) **ou** collez un lien direct vers un fichier `.mp4`.
- Un lien de page Instagram, TikTok ou YouTube **ne fonctionne pas** : il faut le fichier vidéo lui-même.
- Ajoutez toujours une image de couverture.

## 6. Formats conseillés

| | Format | Taille |
|---|---|---|
| Photos | JPG, PNG ou WebP | 2000 px de large environ. Inutile de compresser : le site optimise les images automatiquement. |
| Vidéos | MP4 | 50 Mo max conseillé, 1080p max |

## 7. Les boutons et liens

Dans un bouton, le champ **Lien** accepte :

- une page du site : `/trips`, `/gallery`, `/#contact`
- un lien complet : `https://…`, `mailto:…`, `tel:…`

Le back-office signale en rouge un lien mal formé.

## 8. Besoin d'aide ?

- Un champ en rouge = une information obligatoire manque, le bouton Publish reste bloqué tant qu'elle n'est pas remplie.
- Un élément affiché « Sans titre » dans une liste = son titre français est vide.
- Pour tout le reste (nouvelle page, nouvelle section, changement de design), contactez l'administrateur.
