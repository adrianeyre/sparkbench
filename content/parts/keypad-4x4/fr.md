<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **clavier à membrane 4×4** est une feuille fine et souple avec 16 touches : les chiffres 0 à 9, les lettres A à D, * et #. Une languette en nappe se termine par une fiche à 8 voies, R1 à R4 puis C1 à C4.

Les touches se trouvent là où 4 lignes de rangées croisent 4 lignes de colonnes. Appuyer sur une touche relie sa rangée à sa colonne. Il n'y a pas de puce à l'intérieur, donc un programme trouve la touche par **balayage**. Il met une colonne à l'état BAS à la fois et lit quelle rangée passe à BAS avec elle. La bibliothèque Keypad le fait pour toi.

Appuie sur trois touches qui forment trois coins d'un carré, et le quatrième coin peut aussi sembler pressé. C'est ce qu'on appelle le **ghosting** (fantômes). Les vrais claviers le font, et celui-ci aussi.

Sur l'établi, appuie sur une touche pendant une exécution pour la maintenir enfoncée.
