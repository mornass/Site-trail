# Esprit Trail Chantérac – site du club

Site du club de trail Esprit Trail Chantérac (Dordogne) : le club en images
et la boutique des tenues du club.

**Adresse du site :** https://mornass.github.io/Site-trail/

Le site est hébergé gratuitement par GitHub Pages. Chaque modification
enregistrée sur GitHub met le site à jour automatiquement en 1 à 3 minutes.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Le contenu de la page (textes, sections, produits, prix) |
| `style.css` | L'apparence (couleurs, polices, mise en page) |
| `script.js` | Le lien HelloAsso, la liste des photos du club et les animations |
| `etc-images/produits/` | Les photos des tenues |
| `etc-images/club/` | Les photos du club |
| `etc-images/partage-whatsapp.jpg` | L'image qui apparaît quand on partage le lien |

## Modifier quelque chose depuis un iPad

1. Ouvre https://github.com/mornass/Site-trail dans Safari.
2. Choisis la branche du site dans le sélecteur de branche, en haut à gauche.
3. Ouvre le fichier à modifier, puis touche le crayon ✏️.
4. Fais la modification, puis touche **Commit changes**.

### Changer le lien de la boutique HelloAsso

Le lien est écrit à deux endroits :

- `script.js`, ligne 8 : `const HELLOASSO_URL = "…";`
- `index.html`, dans la section « Commander ta tenue » : l'adresse du
  formulaire intégré (elle se termine par `/widget`) et celle du lien
  de secours « Ouvrir la boutique sur HelloAsso ».

### Ajouter ou retirer une photo du club

1. Envoie la photo dans le dossier `etc-images/club/` (Add file → Upload files).
2. Dans `script.js`, ajoute une ligne dans la liste `CLUB_PHOTOS`, sur le
   modèle des autres :

   ```js
   { src: "nom-de-la-photo.jpg", alt: "Courte description de la photo" },
   ```

   Ajoute `grand: true` pour qu'elle prenne plus de place. Pour retirer une
   photo, supprime sa ligne.

La photo apparaît alors dans le mur du haut de page et dans le carrousel
« Le club en images ». Penser à demander l'accord des personnes photographiées.

### Changer un prix

Les prix sont écrits dans `index.html`, dans chaque carte produit
(`<p class="price">…</p>`). Penser à changer aussi le prix sur HelloAsso.

## Après une modification

Si l'ancienne version reste affichée, recharger la page ou l'ouvrir dans un
onglet privé. En cas de changement de `style.css` ou de `script.js`, augmenter
le numéro `?v=` à la fin de leurs liens dans `index.html` : cela oblige les
navigateurs à charger la nouvelle version.

## Respect de la vie privée

Le site n'a ni base de données ni compte, et ne dépose pas de cookie
lui-même. Les commandes et les paiements sont gérés par HelloAsso, dans le
formulaire intégré.
