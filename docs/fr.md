# Molekule

Pilotez vos purificateurs d'air Molekule depuis Gladys via le cloud Molekule : marche/arrêt, vitesse du ventilateur et durée de vie du filtre.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes. Cherchez **Molekule** et cliquez sur **Installer**. Attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'e-mail et le mot de passe de votre compte de l'application Molekule. Vous pouvez régler l'intervalle de rafraîchissement (une minute minimum) et le seuil de filtre faible (10 % par défaut). Enregistrez, puis utilisez **Tester la connexion**. L'intégration passe uniquement par le cloud Molekule : il n'y a pas de connexion locale.

## Utilisation

Ouvrez l'onglet **Découverte** et ajoutez vos purificateurs. Chacun a trois fonctions : **Alimentation** (marche/arrêt), **Vitesse du ventilateur** (1 à 6) et **Durée de vie restante du filtre** (%, lecture seule). La qualité de l'air n'est pas exposée.

## Scènes et tableaux de bord

**Déclencheurs** : _Filtre faible_ (la durée de vie du filtre descend au seuil configuré) et _Purificateur hors ligne_ (un purificateur perd sa connexion au cloud). Chacun se déclenche une seule fois, au changement d'état, et peut être filtré par purificateur.

**Actions** : _Allumer ou éteindre un purificateur_, _Régler la vitesse du ventilateur_ (1 à 6) et _Actualiser les purificateurs_.

**Widget** _Purificateurs Molekule_ : vitesse et filtre de chaque purificateur (en direct), leur connexion, et un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-molekule/issues). Ne publiez jamais votre mot de passe ni vos jetons.
