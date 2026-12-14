# Déclaration d’accessibilité

_Dernière vérification : décembre 2026_

## État de conformité

Sparkbench est conçu pour respecter les **Règles pour l’accessibilité des contenus Web (WCAG) 2.2 au niveau AA**.

## Ce que nous avons fait

- **Accès au clavier** : chaque commande, menu et boîte de dialogue fonctionne avec le clavier seul, avec un contour de focus bien visible qui n’est jamais caché derrière d’autres contenus. Un lien « Aller à l’Établi » ouvre chaque page.
- **L’Établi 3D** : tu peux placer, sélectionner, déplacer et câbler des composants au clavier, et les composants du circuit sont listés à côté de l’Établi, donc rien ne dépend d’une souris ni du glisser-déposer. Une vue schéma montre le même circuit en 2D.
- **Lecteurs d’écran** : chaque page a son propre titre, un seul titre principal et des régions nommées ; chaque commande a un nom, et les changements comme les résultats de simulation, les erreurs et le travail sauvegardé sont annoncés au moment où ils se produisent.
- **Couleurs et contraste** : le texte a un contraste d’au moins 4,5:1 avec son arrière-plan, et les commandes, icônes et contours de focus d’au moins 3:1, en thème clair comme en thème sombre. Aucune information n’est transmise par la couleur seule.
- **Thèmes** : Sparkbench suit le réglage clair ou sombre de ton appareil et respecte les thèmes de contraste de Windows.
- **Animations** : les animations sont courtes et désactivées quand ton appareil demande de réduire les animations.
- **Zoom et redistribution** : les pages se réorganisent sur les écrans étroits et avec un zoom à 400 %, et l’espacement du texte peut être modifié sans perte de contenu.
- **Taille des cibles** : chaque commande mesure au moins 24 × 24 pixels, et au moins 44 × 44 sur les écrans tactiles.
- **Langues** : la langue de la page est indiquée aux lecteurs d’écran et suit ton choix entre anglais, gallois, danois, allemand, espagnol, français, indonésien, italien, norvégien (bokmål), néerlandais, polonais, portugais (Brésil), suédois ou turc.
- **Vérifications automatiques** : chaque section et chaque boîte de dialogue est vérifiée par les tests de bout en bout avec le moteur d’accessibilité axe-core, selon les WCAG 2.2 A et AA, en thème clair et sombre, et l’utilisation au clavier est vérifiée dans un vrai navigateur.

## Limites connues

- L’Établi 3D a besoin d’un navigateur prenant en charge WebGPU ou WebGL 2. Sans cela, l’Établi l’indique, et les leçons, les quiz et la bibliothèque fonctionnent quand même.
- La scène 3D elle-même est une image pour les lecteurs d’écran : son contenu est lu à la place depuis la liste des composants, le panneau des propriétés et le schéma.

## Tes retours

Si quelque chose est difficile à utiliser, [ouvre une issue sur GitHub](https://github.com/adrianeyre/sparkbench/issues) en expliquant ce que tu essayais de faire, avec quel navigateur et quelle technologie d’assistance. Nous essayons de répondre sous 5 jours ouvrés.
