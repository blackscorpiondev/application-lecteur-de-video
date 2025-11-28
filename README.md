# DMWM - Plateforme Vidéo

Une application web moderne et responsive pour consulter et rechercher des vidéos de Serigne Moustapha Sy via l'API YouTube.

## 📋 Description

DMWM est une plateforme de consultation vidéo qui permet de rechercher et visualiser des vidéos YouTube liées à Serigne Moustapha Sy. L'application propose une interface intuitive avec des catégories spécifiques (Gamou, Ziar) et une fonctionnalité de recherche en temps réel.

## ✨ Fonctionnalités

- **Recherche en temps réel** : Recherche de vidéos avec debounce pour optimiser les performances
- **Catégories** : Navigation par catégories (Gamou, Ziar)
- **Interface responsive** : Design adaptatif pour mobile, tablette et desktop
- **Menu mobile** : Menu hamburger pour les petits écrans
- **Cache intelligent** : Système de cache localStorage pour améliorer les performances
- **Affichage détaillé** : Durée des vidéos, notation par étoiles, miniatures
- **Accessibilité** : Support des attributs ARIA et navigation au clavier
- **Retour en haut** : Bouton pour remonter en haut de la page
- **Animations fluides** : Transitions et animations CSS pour une meilleure expérience utilisateur

## 🛠️ Technologies utilisées

- **HTML5** : Structure sémantique
- **CSS3** : Styles modulaires avec méthodologie BEM
- **JavaScript (ES6+)** : Logique applicative et intégration API
- **API YouTube Data v3** : Récupération des vidéos
- **Google Fonts** : Typographie (Lora, Poppins)

## 📁 Structure du projet

```
application lecteur de video/
│
├── index.html          # Page d'accueil
├── gamou.html          # Page catégorie Gamou
├── ziar.html           # Page catégorie Ziar
│
├── css/
│   ├── variables.css   # Variables CSS (couleurs, espacements, etc.)
│   ├── base.css        # Styles de base et reset
│   ├── components.css  # Styles des composants (cartes, boutons, etc.)
│   ├── animations.css  # Animations et transitions
│   └── responsive.css  # Media queries et styles responsive
│
└── js/
    └── app.js          # Application principale et logique API
```

## 🚀 Installation et utilisation

### Prérequis

- Un navigateur web moderne (Chrome, Firefox, Safari, Edge)
- Une clé API YouTube Data v3 (optionnel si vous utilisez la clé existante)

### Configuration

1. **Cloner ou télécharger le projet**

2. **Configurer la clé API YouTube** (si nécessaire)
   
   Ouvrez `js/app.js` et modifiez la constante `CONFIG.API_KEY` :
   
   ```javascript
   const CONFIG = {
       API_KEY: 'VOTRE_CLE_API_ICI',
       // ...
   };
   ```
   
   Pour obtenir une clé API :
   - Allez sur [Google Cloud Console](https://console.cloud.google.com/)
   - Créez un projet ou sélectionnez un projet existant
   - Activez l'API YouTube Data v3
   - Créez des identifiants (clé API)

3. **Ouvrir l'application**
   
   Ouvrez simplement `index.html` dans votre navigateur ou utilisez un serveur local :
   
   ```bash
   # Avec Python
   python -m http.server 8000
   
   # Avec Node.js (http-server)
   npx http-server
   
   # Avec PHP
   php -S localhost:8000
   ```
   
   Puis accédez à `http://localhost:8000` dans votre navigateur.

## 📖 Utilisation

### Navigation

- **Accueil** : Affiche toutes les vidéos disponibles
- **Gamou** : Filtre les vidéos liées aux célébrations de Gamou
- **Ziar** : Filtre les vidéos liées aux pèlerinages et visites spirituelles

### Recherche

- Tapez dans la barre de recherche pour filtrer les vidéos
- La recherche s'effectue automatiquement après 3 caractères minimum
- Un délai de debounce de 300ms optimise les performances

### Lecture des vidéos

- Cliquez sur une carte vidéo pour ouvrir la vidéo sur YouTube dans un nouvel onglet
- Utilisez la touche Entrée ou Espace pour activer une carte au clavier

## ⚙️ Configuration avancée

Dans `js/app.js`, vous pouvez modifier les paramètres suivants :

```javascript
const CONFIG = {
    API_KEY: '...',              // Clé API YouTube
    CHANNEL_ID: '',              // ID de chaîne YouTube (optionnel)
    MAX_RESULTS: 102,            // Nombre maximum de résultats
    SEARCH_QUERY: '...',         // Terme de recherche par défaut
    SEARCH_DEBOUNCE_DELAY: 300,  // Délai de debounce (ms)
    MIN_SEARCH_LENGTH: 3,        // Longueur minimale pour la recherche
    CACHE_DURATION: 3600000,     // Durée du cache (1 heure)
    API_RETRY_MAX: 3,            // Nombre de tentatives en cas d'erreur
    API_RETRY_DELAY: 1000        // Délai entre les tentatives (ms)
};
```

## 🎨 Personnalisation

### Couleurs

Modifiez les variables CSS dans `css/variables.css` :

```css
:root {
    --color-primary: #...;
    --color-secondary: #...;
    /* ... */
}
```

### Styles

Les styles sont organisés en modules :
- `variables.css` : Variables globales
- `base.css` : Styles de base
- `components.css` : Composants réutilisables
- `animations.css` : Animations
- `responsive.css` : Styles responsive

## 🔒 Sécurité

⚠️ **Important** : La clé API est actuellement visible dans le code JavaScript. Pour un déploiement en production :

1. Utilisez un serveur backend pour gérer les appels API
2. Configurez des restrictions de clé API dans Google Cloud Console
3. Limitez les domaines autorisés pour votre clé API

## 🐛 Dépannage

### Les vidéos ne se chargent pas

- Vérifiez que votre clé API est valide
- Assurez-vous que l'API YouTube Data v3 est activée
- Vérifiez la console du navigateur pour les erreurs
- Vérifiez que vous n'avez pas dépassé le quota API

### Erreur 403 (Forbidden)

- Vérifiez que votre clé API a les bonnes permissions
- Assurez-vous que l'API YouTube Data v3 est activée dans Google Cloud Console

### Erreur 429 (Too Many Requests)

- Vous avez atteint la limite de requêtes API
- Attendez quelques minutes avant de réessayer
- Considérez augmenter la durée du cache

## 📝 Notes

- Le système de cache utilise le localStorage du navigateur
- Les vidéos s'ouvrent dans un nouvel onglet sur YouTube
- L'application est optimisée pour les performances avec le lazy loading des images
- Le design utilise la méthodologie BEM pour l'organisation CSS

## 📄 Licence

© 2025 DMWM - Plateforme Vidéo. Tous droits réservés.

## 👨‍💻 Développement

### Améliorations futures possibles

- [ ] Lecture vidéo intégrée (iframe YouTube)
- [ ] Filtres avancés (date, durée, etc.)
- [ ] Favoris et playlist personnalisée
- [ ] Mode sombre
- [ ] Partage de vidéos
- [ ] Historique de recherche

---

**Développé avec ❤️ pour la communauté**

