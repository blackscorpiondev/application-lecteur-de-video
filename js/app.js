/**
 * DMWM - Application principale
 * Gestion de l'API YouTube et de l'interface utilisateur
 */

// ============================================================================
// CONFIGURATION
// ============================================================================
const CONFIG = {
    API_KEY: 'AIzaSyBrvER7imy6GchYZxkEj3mHPLuNjt3dMB8', // la cles API
    CHANNEL_ID: '',
    MAX_RESULTS: 102,
    SEARCH_QUERY: 'Serigne Moustapha Sy',
    SEARCH_DEBOUNCE_DELAY: 300,
    MIN_SEARCH_LENGTH: 3,
    CACHE_DURATION: 3600000, // 1 heure en millisecondes
    API_RETRY_MAX: 3, // Nombre maximum de tentatives
    API_RETRY_DELAY: 1000 // Délai entre les tentatives (ms)
};

// ============================================================================
// ÉTAT DE L'APPLICATION
// ============================================================================
const state = {
    currentVideos: [],
    isLoading: false,
    currentCategory: null
};

// ============================================================================
// ÉLÉMENTS DOM
// ============================================================================
const elements = {
    videosGrid: null,
    searchInput: null,
    searchForm: null,
    menuToggle: null,
    mainNav: null,
    videosCount: null,
    scrollToTopBtn: null
};

// ============================================================================
// INITIALISATION
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
    initializeElements();
    loadVideos();
    setupSearch();
    setupMobileMenu();
    setupScrollToTop();
});

/**
 * Initialise les références aux éléments DOM
 */
function initializeElements() {
    elements.videosGrid = document.querySelector('.videos-section__grid');
    elements.searchInput = document.getElementById('search-input');
    elements.searchForm = document.querySelector('.search-form');
    elements.menuToggle = document.querySelector('.menu-toggle');
    elements.mainNav = document.querySelector('.main-nav');
    elements.videosCount = document.getElementById('videos-count');
    elements.scrollToTopBtn = document.querySelector('.scroll-to-top');
}

// ============================================================================
// MENU MOBILE
// ============================================================================
/**
 * Configure le menu mobile (hamburger)
 */
function setupMobileMenu() {
    if (!elements.menuToggle || !elements.mainNav) return;

    // Toggle du menu
    elements.menuToggle.addEventListener('click', toggleMobileMenu);

    // Fermer le menu lors du clic sur un lien
    const navLinks = document.querySelectorAll('.main-nav__link');
    navLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    // Fermer le menu lors du clic à l'extérieur
    document.addEventListener('click', (e) => {
        if (!elements.menuToggle.contains(e.target) && 
            !elements.mainNav.contains(e.target)) {
            closeMobileMenu();
        }
    });
}

/**
 * Ouvre/ferme le menu mobile
 */
function toggleMobileMenu() {
    const isExpanded = elements.menuToggle.getAttribute('aria-expanded') === 'true';
    const newState = !isExpanded;
    
    elements.mainNav.classList.toggle('active', newState);
    elements.menuToggle.setAttribute('aria-expanded', newState);
}

/**
 * Ferme le menu mobile
 */
function closeMobileMenu() {
    elements.mainNav.classList.remove('active');
    elements.menuToggle.setAttribute('aria-expanded', 'false');
}

// ============================================================================
// RECHERCHE
// ============================================================================
/**
 * Configure la fonctionnalité de recherche
 */
function setupSearch() {
    if (!elements.searchInput || !elements.searchForm) return;

    let searchTimeout;

    // Recherche en temps réel avec debounce
    elements.searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();

        if (query.length === 0) {
            searchTimeout = setTimeout(loadVideos, CONFIG.SEARCH_DEBOUNCE_DELAY);
        } else if (query.length >= CONFIG.MIN_SEARCH_LENGTH) {
            searchTimeout = setTimeout(() => searchVideos(query), CONFIG.SEARCH_DEBOUNCE_DELAY);
        }
    });

    // Gérer la soumission du formulaire
    elements.searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = elements.searchInput.value.trim();
        
        if (query.length >= CONFIG.MIN_SEARCH_LENGTH) {
            searchVideos(query);
        } else if (query.length === 0) {
            loadVideos();
        }
    });
}

// ============================================================================
// CHARGEMENT DES VIDÉOS
// ============================================================================
/**
 * Charge les vidéos depuis l'API YouTube
 */
async function loadVideos() {
    if (state.isLoading) return;
    
    state.isLoading = true;
    showLoadingState();

    try {
        // D'abord essayer avec la chaîne spécifique
        let videos = await fetchChannelVideos(CONFIG.CHANNEL_ID);

        // Si aucune vidéo n'est trouvée, utiliser une recherche générale
        if (videos.length === 0) {
            console.log("Aucune vidéo trouvée avec la chaîne spécifique. Utilisation d'une recherche générale.");
            videos = await searchVideosByQuery(CONFIG.SEARCH_QUERY);
        }

        state.currentVideos = videos;
        displayVideos(videos);
    } catch (error) {
        console.error('Erreur lors du chargement des vidéos:', error);
        showError("Impossible de charger les vidéos. Veuillez réessayer plus tard.");
    } finally {
        state.isLoading = false;
    }
}

/**
 * Charge les vidéos d'une catégorie spécifique
 */
async function loadCategoryVideos(category) {
    if (state.isLoading) return;
    
    state.isLoading = true;
    state.currentCategory = category;
    showLoadingState(`Chargement des vidéos de la catégorie ${category}...`);

    try {
        // Utiliser le terme de recherche spécifique à la catégorie
        const searchTerm = window.CATEGORY_SEARCH_TERM || `${category} ${CONFIG.SEARCH_QUERY}`;
        const videos = await searchVideosByQuery(searchTerm);

        if (videos.length === 0) {
            showError(`Aucune vidéo trouvée pour la catégorie ${category}.`);
            return;
        }

        state.currentVideos = videos;
        displayVideos(videos);
    } catch (error) {
        console.error(`Erreur lors du chargement des vidéos de la catégorie ${category}:`, error);
        showError(`Impossible de charger les vidéos de la catégorie ${category}. Veuillez réessayer plus tard.`);
    } finally {
        state.isLoading = false;
    }
}

// ============================================================================
// API YOUTUBE
// ============================================================================
/**
 * Récupère les vidéos d'une chaîne spécifique
 */
async function fetchChannelVideos(channelId) {
    if (!channelId) return [];

    try {
        const url = `https://www.googleapis.com/youtube/v3/search?key=${CONFIG.API_KEY}&channelId=${channelId}&part=snippet,id&order=date&maxResults=${CONFIG.MAX_RESULTS}&type=video`;
        const response = await fetchAPI(url);

        if (!response.items || response.items.length === 0) {
            return [];
        }

        return await getVideoDetails(response.items);
    } catch (error) {
        console.error('Erreur lors de la récupération des vidéos de la chaîne:', error);
        return [];
    }
}

/**
 * Recherche des vidéos par requête avec cache
 */
async function searchVideosByQuery(query) {
    try {
        // Générer la clé de cache
        const cacheKey = cache.generateKey(query);
        
        // Vérifier le cache
        const cachedData = cache.get(cacheKey);
        if (cachedData) {
            console.log('Données récupérées du cache pour:', query);
            return cachedData;
        }
        
        // Si pas en cache, faire l'appel API
        const fullQuery = `${query} ${CONFIG.SEARCH_QUERY}`;
        const url = `https://www.googleapis.com/youtube/v3/search?key=${CONFIG.API_KEY}&q=${encodeURIComponent(fullQuery)}&part=snippet,id&maxResults=${CONFIG.MAX_RESULTS}&type=video`;
        const response = await fetchAPI(url);

        if (!response.items || response.items.length === 0) {
            return [];
        }

        const videos = await getVideoDetails(response.items);
        
        // Sauvegarder dans le cache
        cache.set(cacheKey, videos);
        
        return videos;
    } catch (error) {
        console.error('Erreur lors de la recherche par requête:', error);
        return [];
    }
}

/**
 * Récupère les détails des vidéos (durée, statistiques)
 */
async function getVideoDetails(items) {
    const videoIds = items.map(item => item.id.videoId).join(',');
    const detailsUrl = `https://www.googleapis.com/youtube/v3/videos?key=${CONFIG.API_KEY}&part=contentDetails,statistics&id=${videoIds}`;
    const detailsResponse = await fetchAPI(detailsUrl);

    const videos = [];
    for (const item of items) {
        const detailsItem = detailsResponse.items.find(d => d.id === item.id.videoId);

        if (detailsItem) {
            const likeCount = parseInt(detailsItem.statistics.likeCount) || 0;
            const dislikeCount = Math.floor(likeCount * 0.1); // Estimation car YouTube a masqué les dislikes

            videos.push({
                id: item.id.videoId,
                title: item.snippet.title,
                thumbnail: item.snippet.thumbnails.medium.url,
                duration: formatDuration(detailsItem.contentDetails.duration),
                rating: generateStarRating(likeCount, dislikeCount)
            });
        }
    }

    return videos;
}

/**
 * Effectue une recherche de vidéos
 */
async function searchVideos(query) {
    if (state.isLoading) return;
    
    state.isLoading = true;
    showLoadingState("Recherche en cours...");

    try {
        const videos = await searchVideosByQuery(query);

        if (videos.length === 0) {
            showNoResults();
            return;
        }

        state.currentVideos = videos;
        displayVideos(videos);
    } catch (error) {
        console.error('Erreur lors de la recherche:', error);
        showError("Une erreur est survenue lors de la recherche. Veuillez réessayer.");
    } finally {
        state.isLoading = false;
    }
}

/**
 * Fonction utilitaire pour les appels API avec retry automatique
 */
async function fetchAPI(url, retryCount = 0) {
    try {
        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 403) {
                throw new Error("Erreur d'authentification (403): Votre clé API n'est pas valide ou n'a pas les permissions nécessaires pour accéder à l'API YouTube. Veuillez vérifier votre clé API et vous assurer que l'API YouTube Data v3 est activée dans votre projet Google Cloud.");
            } else if (response.status === 429) {
                throw new Error("Quota API dépassé (429): Vous avez atteint la limite de requêtes. Veuillez réessayer plus tard.");
            } else if (response.status >= 500 && retryCount < CONFIG.API_RETRY_MAX) {
                // Erreur serveur, réessayer
                await new Promise(resolve => setTimeout(resolve, CONFIG.API_RETRY_DELAY * (retryCount + 1)));
                return fetchAPI(url, retryCount + 1);
            } else {
                throw new Error(`Erreur HTTP: ${response.status} ${response.statusText}`);
            }
        }

        return await response.json();
    } catch (error) {
        // Si c'est une erreur réseau et qu'on peut réessayer
        if (error.name === 'TypeError' && error.message.includes('fetch') && retryCount < CONFIG.API_RETRY_MAX) {
            console.log(`Tentative ${retryCount + 1}/${CONFIG.API_RETRY_MAX}...`);
            await new Promise(resolve => setTimeout(resolve, CONFIG.API_RETRY_DELAY * (retryCount + 1)));
            return fetchAPI(url, retryCount + 1);
        }
        throw error;
    }
}

// ============================================================================
// AFFICHAGE
// ============================================================================
/**
 * Affiche les vidéos dans la grille
 */
function displayVideos(videos) {
    if (!elements.videosGrid) return;

    // Transition de fondu
    elements.videosGrid.style.opacity = '0';

    setTimeout(() => {
        elements.videosGrid.innerHTML = '';

        if (videos.length === 0) {
            showError("Aucune vidéo trouvée.");
            updateVideosCount(0);
            return;
        }

        videos.forEach((video, index) => {
            const videoCard = createVideoCard(video);
            // Ajouter un délai pour l'animation d'apparition
            videoCard.style.animationDelay = `${index * 0.1}s`;
            elements.videosGrid.appendChild(videoCard);
        });

        // Mettre à jour le compteur
        updateVideosCount(videos.length);

        // Restaurer l'opacité avec une transition
        elements.videosGrid.style.transition = 'opacity 0.5s ease';
        elements.videosGrid.style.opacity = '1';
    }, 200);
}

/**
 * Met à jour le compteur de vidéos affichées
 */
function updateVideosCount(count) {
    if (!elements.videosCount) return;
    
    const countText = count === 0 
        ? 'Aucune vidéo trouvée' 
        : count === 1 
            ? '1 vidéo trouvée' 
            : `${count} vidéos trouvées`;
    
    elements.videosCount.textContent = countText;
    elements.videosCount.setAttribute('aria-live', 'polite');
}

/**
 * Crée une carte vidéo
 */
function createVideoCard(video) {
    const videoCard = document.createElement('article');
    videoCard.className = 'video-card';
    videoCard.id = `video-card-${video.id}`;
    videoCard.setAttribute('tabindex', '0');
    videoCard.setAttribute('role', 'button');
    videoCard.setAttribute('aria-label', `Vidéo: ${video.title}`);

    // Structure de la carte vidéo avec classes BEM
    videoCard.innerHTML = `
        <div class="video-card__image">
            <img src="${video.thumbnail}" alt="${escapeHtml(video.title)}" loading="lazy">
            <div class="video-card__overlay">
                <span class="video-card__play-icon" aria-hidden="true">▶</span>
            </div>
            <span class="video-card__duration">${video.duration}</span>
        </div>
        <div class="video-card__content">
            <h3 class="video-card__title">${escapeHtml(video.title)}</h3>
            <div class="video-card__rating">
                <span class="video-card__stars">${video.rating.stars}</span>
                <span class="video-card__rating-count">(${video.rating.count})</span>
            </div>
        </div>
    `;

    // Gestionnaire d'événements pour la lecture de la vidéo
    const handleClick = () => {
        window.open(`https://www.youtube.com/watch?v=${video.id}`, '_blank', 'noopener,noreferrer');
    };

    videoCard.addEventListener('click', handleClick);
    videoCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
        }
    });

    return videoCard;
}

/**
 * Affiche un état de chargement avec squelettes de cartes vidéo
 */
function showLoadingState(message = "Chargement des vidéos...") {
    if (!elements.videosGrid) return;
    
    // Créer des squelettes de cartes vidéo
    let skeletonsHTML = '';
    for (let i = 0; i < 8; i++) {
        skeletonsHTML += `
            <div class="video-skeleton">
                <div class="skeleton-image"></div>
                <div class="skeleton-content">
                    <div class="skeleton-title"></div>
                    <div class="skeleton-rating"></div>
                </div>
                <div class="skeleton-duration"></div>
            </div>
        `;
    }
    
    elements.videosGrid.innerHTML = `
        <div class="video-grid-loading">
            <div class="loading-container">
                <div class="loading">${escapeHtml(message)}</div>
                <div class="videos-section__grid">${skeletonsHTML}</div>
            </div>
        </div>
    `;
}

/**
 * Affiche un message d'erreur
 */
function showError(message) {
    if (!elements.videosGrid) return;
    
    elements.videosGrid.style.opacity = '0';
    
    setTimeout(() => {
        elements.videosGrid.innerHTML = `<div class="error">${escapeHtml(message)}</div>`;
        elements.videosGrid.style.transition = 'opacity 0.5s ease';
        elements.videosGrid.style.opacity = '1';
    }, 200);
}

/**
 * Affiche un message d'absence de résultats
 */
function showNoResults() {
    if (!elements.videosGrid) return;
    
    updateVideosCount(0);
    elements.videosGrid.style.opacity = '0';
    
    setTimeout(() => {
        elements.videosGrid.innerHTML = '<div class="no-results">Aucun résultat trouvé pour cette recherche.</div>';
        elements.videosGrid.style.transition = 'opacity 0.5s ease';
        elements.videosGrid.style.opacity = '1';
    }, 200);
}

// ============================================================================
// CACHE LOCALSTORAGE
// ============================================================================
/**
 * Système de cache pour les résultats de recherche
 */
const cache = {
    /**
     * Récupère une valeur du cache
     */
    get: (key) => {
        try {
            const item = localStorage.getItem(`dmwm_cache_${key}`);
            if (!item) return null;
            
            const { data, timestamp } = JSON.parse(item);
            const now = Date.now();
            
            // Vérifier si le cache est encore valide
            if (now - timestamp > CONFIG.CACHE_DURATION) {
                localStorage.removeItem(`dmwm_cache_${key}`);
                return null;
            }
            
            return data;
        } catch (error) {
            console.error('Erreur lors de la lecture du cache:', error);
            return null;
        }
    },
    
    /**
     * Sauvegarde une valeur dans le cache
     */
    set: (key, data) => {
        try {
            const item = {
                data,
                timestamp: Date.now()
            };
            localStorage.setItem(`dmwm_cache_${key}`, JSON.stringify(item));
        } catch (error) {
            console.error('Erreur lors de la sauvegarde du cache:', error);
            // Si le localStorage est plein, nettoyer les anciennes entrées
            if (error.name === 'QuotaExceededError') {
                cache.clear();
            }
        }
    },
    
    /**
     * Nettoie le cache (supprime les entrées expirées)
     */
    clear: () => {
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith('dmwm_cache_')) {
                    localStorage.removeItem(key);
                }
            });
        } catch (error) {
            console.error('Erreur lors du nettoyage du cache:', error);
        }
    },
    
    /**
     * Génère une clé de cache à partir d'une requête
     */
    generateKey: (query, category = null) => {
        return category ? `${category}_${query}` : query || 'default';
    }
};

// ============================================================================
// SCROLL TO TOP
// ============================================================================
/**
 * Configure le bouton retour en haut
 */
function setupScrollToTop() {
    if (!elements.scrollToTopBtn) return;
    
    // Afficher/masquer le bouton selon le scroll
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            elements.scrollToTopBtn.classList.add('scroll-to-top--visible');
        } else {
            elements.scrollToTopBtn.classList.remove('scroll-to-top--visible');
        }
    });
    
    // Action du bouton
    elements.scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ============================================================================
// UTILITAIRES
// ============================================================================
/**
 * Formate la durée (ex: PT4M13S -> 4:13)
 */
function formatDuration(duration) {
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);

    if (!match) return '0:00';

    const hours = parseInt(match[1]) || 0;
    const minutes = parseInt(match[2]) || 0;
    const seconds = parseInt(match[3]) || 0;

    let formatted = '';
    if (hours > 0) {
        formatted += hours + ':';
    }
    formatted += minutes.toString().padStart(hours > 0 ? 2 : 1, '0') + ':';
    formatted += seconds.toString().padStart(2, '0');

    return formatted;
}

/**
 * Génère les étoiles de notation basées sur le ratio likes/dislikes
 */
function generateStarRating(likeCount, dislikeCount) {
    const total = likeCount + dislikeCount;
    if (total === 0) return { stars: '★★★☆☆', count: 0 };

    const rating = (likeCount / total) * 5;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating - fullStars >= 0.5;

    let stars = '';
    for (let i = 0; i < fullStars; i++) {
        stars += '★';
    }
    if (hasHalfStar && fullStars < 5) {
        stars += '☆';
    }
    for (let i = stars.length; i < 5; i++) {
        stars += '☆';
    }

    return {
        stars: stars,
        count: Math.round(total / 10) // Simuler un nombre de votes
    };
}

/**
 * Échappe les caractères HTML pour prévenir les XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
