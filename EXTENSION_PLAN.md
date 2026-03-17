# Plan d'Implémentation - Extension Chrome OpenSaveIt

> Option 1: Chrome Storage + Sync (Recommandée)

## 📋 Vue d'ensemble

L'extension Chrome permet de sauvegarder un bookmark en un clic. Les bookmarks sont stockés temporairement dans `chrome.storage.local` puis synchronisés automatiquement avec la webapp au prochain démarrage.

---

## 🏗️ Architecture

```
┌─────────────────┐
│  Page Web       │
│  (onglet actif) │
└────────┬────────┘
         │ Click sur extension
         ▼
┌─────────────────┐
│  Extension      │
│  Popup/Action   │
├─────────────────┤
│ 1. Récupère tab │
│ 2. Extrait data │
│ 3. chrome.storage│
└────────┬────────┘
         │ Sauvegarde
         ▼
┌─────────────────┐
│ chrome.storage  │
│    .local       │
│  {bookmarks:[]} │
└────────┬────────┘
         │ Au prochain démarrage
         ▼
┌─────────────────┐
│  Webapp         │
│  localhost:3000 │
├─────────────────┤
│ 1. Lit storage  │
│ 2. Merge Zustand│
│ 3. Clear storage│
└─────────────────┘
```

---

## 📁 Structure des Fichiers

```
opensaveit/
├── chrome-extension/              # Nouvelle racine pour l'extension
│   ├── manifest.json              # Configuration Manifest V3
│   ├── icons/                     # Icônes de l'extension
│   │   ├── icon16.png
│   │   ├── icon48.png
│   │   └── icon128.png
│   ├── popup/                     # UI de l'extension
│   │   ├── popup.html
│   │   ├── popup.css
│   │   └── popup.js
│   ├── background.js              # Service worker (optionnel pour v1)
│   └── utils/
│       └── storage.js             # Helpers chrome.storage
│
├── app/                           # Webapp existante
│   └── hooks/
│       └── use-extension-sync.ts  # Hook de sync (NOUVEAU)
│
└── lib/
    └── extension-bridge.ts        # Interface commune (NOUVEAU)
```

---

## 📝 Phase 1 - Création de l'Extension

### 1.1 - Manifest V3 (manifest.json)

```json
{
  "manifest_version": 3,
  "name": "OpenSaveIt",
  "version": "1.0.0",
  "description": "Save bookmarks to your local OpenSaveIt library with one click",
  "permissions": [
    "storage",
    "tabs",
    "activeTab"
  ],
  "host_permissions": [
    "http://localhost:3000/*",
    "http://localhost:3001/*",
    "https://*.vercel.app/*"
  ],
  "action": {
    "default_popup": "popup/popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

**Permissions expliquées:**
- `storage` - Accès à chrome.storage.local
- `tabs` - Récupérer info de l'onglet actif
- `activeTab` - URL et titre de la page courante

---

### 1.2 - Popup UI (popup.html)

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="popup.css">
</head>
<body>
  <div class="container">
    <!-- État initial -->
    <div id="save-state" class="state active">
      <div class="icon">🔖</div>
      <h2>Save to OpenSaveIt</h2>
      <p id="page-title" class="page-title"></p>
      <button id="save-btn" class="btn-primary">Save Bookmark</button>
    </div>

    <!-- État saving -->
    <div id="saving-state" class="state">
      <div class="spinner"></div>
      <p>Saving...</p>
    </div>

    <!-- État success -->
    <div id="success-state" class="state">
      <div class="icon success">✓</div>
      <h2>Saved!</h2>
      <p class="subtitle">It will sync when you open OpenSaveIt</p>
      <div class="pending-count">
        <span id="pending-count">0</span> pending bookmarks
      </div>
      <button id="open-app-btn" class="btn-secondary">Open OpenSaveIt</button>
    </div>

    <!-- État error -->
    <div id="error-state" class="state">
      <div class="icon error">⚠</div>
      <h2>Error</h2>
      <p id="error-message"></p>
      <button id="retry-btn" class="btn-primary">Retry</button>
    </div>
  </div>

  <script src="popup.js"></script>
</body>
</html>
```

---

### 1.3 - Popup Styles (popup.css)

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  width: 320px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: #ffffff;
}

.container {
  padding: 20px;
}

.state {
  display: none;
  text-align: center;
}

.state.active {
  display: block;
}

.icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.icon.success {
  color: #22c55e;
  font-size: 56px;
  font-weight: bold;
}

.icon.error {
  color: #ef4444;
}

h2 {
  font-size: 18px;
  margin-bottom: 8px;
  color: #18181b;
}

.page-title {
  font-size: 13px;
  color: #71717a;
  margin-bottom: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.subtitle {
  font-size: 13px;
  color: #71717a;
  margin-bottom: 12px;
}

.btn-primary,
.btn-secondary {
  width: 100%;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #6366f1;
  color: white;
}

.btn-primary:hover {
  background: #4f46e5;
}

.btn-secondary {
  background: #f4f4f5;
  color: #18181b;
  margin-top: 8px;
}

.btn-secondary:hover {
  background: #e4e4e7;
}

.spinner {
  width: 40px;
  height: 40px;
  margin: 0 auto 12px;
  border: 3px solid #f4f4f5;
  border-top-color: #6366f1;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.pending-count {
  display: inline-block;
  padding: 8px 16px;
  background: #eef2ff;
  color: #6366f1;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 12px;
}

#error-message {
  font-size: 13px;
  color: #71717a;
  margin-bottom: 16px;
}
```

---

### 1.4 - Popup Logic (popup.js)

```javascript
// États de l'UI
const states = {
  save: document.getElementById('save-state'),
  saving: document.getElementById('saving-state'),
  success: document.getElementById('success-state'),
  error: document.getElementById('error-state')
}

// Éléments
const elements = {
  pageTitle: document.getElementById('page-title'),
  saveBtn: document.getElementById('save-btn'),
  openAppBtn: document.getElementById('open-app-btn'),
  retryBtn: document.getElementById('retry-btn'),
  pendingCount: document.getElementById('pending-count'),
  errorMessage: document.getElementById('error-message')
}

// Fonction pour changer d'état
function setState(stateName) {
  Object.values(states).forEach(state => state.classList.remove('active'))
  states[stateName].classList.add('active')
}

// Fonction pour sauvegarder le bookmark
async function saveBookmark(tab) {
  try {
    setState('saving')

    const bookmark = {
      id: `ext_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      url: tab.url,
      title: tab.title,
      favicon: tab.favIconUrl || '',
      savedAt: new Date().toISOString(),
      source: 'extension'
    }

    // Récupérer les bookmarks existants
    const result = await chrome.storage.local.get(['pendingBookmarks'])
    const pendingBookmarks = result.pendingBookmarks || []

    // Vérifier si déjà sauvegardé
    const alreadySaved = pendingBookmarks.some(b => b.url === bookmark.url)
    if (alreadySaved) {
      setState('success')
      updatePendingCount(pendingBookmarks.length)
      return
    }

    // Ajouter le nouveau bookmark
    pendingBookmarks.push(bookmark)
    await chrome.storage.local.set({ pendingBookmarks })

    // Mettre à jour le badge
    chrome.action.setBadgeText({ text: String(pendingBookmarks.length) })
    chrome.action.setBadgeBackgroundColor({ color: '#6366f1' })

    // Afficher le succès
    setState('success')
    updatePendingCount(pendingBookmarks.length)

  } catch (error) {
    console.error('Error saving bookmark:', error)
    elements.errorMessage.textContent = error.message
    setState('error')
  }
}

// Mettre à jour le compteur de bookmarks en attente
function updatePendingCount(count) {
  elements.pendingCount.textContent = count
}

// Initialisation
async function init() {
  try {
    // Récupérer l'onglet actif
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

    if (!tab) {
      throw new Error('No active tab found')
    }

    // Afficher le titre de la page
    elements.pageTitle.textContent = tab.title

    // Récupérer le compteur
    const result = await chrome.storage.local.get(['pendingBookmarks'])
    const count = (result.pendingBookmarks || []).length
    updatePendingCount(count)

    // Event listeners
    elements.saveBtn.addEventListener('click', () => saveBookmark(tab))
    elements.retryBtn.addEventListener('click', () => {
      setState('save')
      saveBookmark(tab)
    })
    elements.openAppBtn.addEventListener('click', () => {
      chrome.tabs.create({ url: 'http://localhost:3000/app' })
      window.close()
    })

  } catch (error) {
    console.error('Initialization error:', error)
    elements.errorMessage.textContent = 'Failed to initialize extension'
    setState('error')
  }
}

// Démarrer
init()
```

---

### 1.5 - Storage Utils (utils/storage.js) - Optionnel

```javascript
// Helpers pour chrome.storage (pour usage futur)

export async function getPendingBookmarks() {
  const result = await chrome.storage.local.get(['pendingBookmarks'])
  return result.pendingBookmarks || []
}

export async function addPendingBookmark(bookmark) {
  const bookmarks = await getPendingBookmarks()
  bookmarks.push(bookmark)
  await chrome.storage.local.set({ pendingBookmarks: bookmarks })
  return bookmarks.length
}

export async function clearPendingBookmarks() {
  await chrome.storage.local.remove(['pendingBookmarks'])
  chrome.action.setBadgeText({ text: '' })
}
```

---

## 📝 Phase 2 - Webapp Sync

### 2.1 - Hook de Synchronisation (hooks/use-extension-sync.ts)

```typescript
"use client"

import { useEffect, useRef } from "react"
import { useStore } from "@/lib/store"
import { toast } from "sonner"

interface ExtensionBookmark {
  id: string
  url: string
  title: string
  favicon: string
  savedAt: string
  source: 'extension'
}

export function useExtensionSync() {
  const addItem = useStore((s) => s.addItem)
  const hasChecked = useRef(false)

  useEffect(() => {
    // Ne check qu'une fois au montage
    if (hasChecked.current) return
    hasChecked.current = true

    const syncFromExtension = async () => {
      try {
        // Vérifier si chrome.storage est disponible
        if (typeof chrome === 'undefined' || !chrome.storage) {
          return
        }

        // Récupérer les bookmarks en attente
        const result = await chrome.storage.local.get(['pendingBookmarks'])
        const pendingBookmarks = result.pendingBookmarks as ExtensionBookmark[] | undefined

        if (!pendingBookmarks || pendingBookmarks.length === 0) {
          return
        }

        console.log(`Syncing ${pendingBookmarks.length} bookmarks from extension...`)

        // Ajouter chaque bookmark au store
        let successCount = 0
        for (const bookmark of pendingBookmarks) {
          try {
            await addItem(bookmark.url)
            successCount++
          } catch (error) {
            console.error(`Failed to sync bookmark: ${bookmark.url}`, error)
          }
        }

        // Clear les bookmarks synchronisés
        await chrome.storage.local.remove(['pendingBookmarks'])

        // Clear le badge
        if (chrome.action) {
          chrome.action.setBadgeText({ text: '' })
        }

        // Notifier l'utilisateur
        if (successCount > 0) {
          toast.success(
            `${successCount} bookmark${successCount > 1 ? 's' : ''} synced from extension!`,
            { duration: 3000 }
          )
        }

      } catch (error) {
        console.error('Extension sync error:', error)
        // Ne pas notifier l'utilisateur - silent fail
      }
    }

    syncFromExtension()
  }, [addItem])
}
```

---

### 2.2 - Intégration dans la Webapp (app/app/layout.tsx)

```typescript
// Ajouter en haut du fichier
import { useExtensionSync } from "@/hooks/use-extension-sync"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  // ... code existant ...

  // Ajouter le hook de sync
  useExtensionSync()

  return (
    // ... JSX existant ...
  )
}
```

---

### 2.3 - Interface Commune (lib/extension-bridge.ts)

```typescript
/**
 * Interface partagée entre l'extension et la webapp
 * pour la structure des bookmarks en attente
 */

export interface ExtensionBookmark {
  id: string           // Format: "ext_timestamp_random"
  url: string
  title: string
  favicon: string
  savedAt: string      // ISO 8601
  source: 'extension'
}

export interface ExtensionStorage {
  pendingBookmarks: ExtensionBookmark[]
}

// Storage key constant
export const STORAGE_KEY = 'pendingBookmarks'

// Helper pour vérifier si chrome.storage est disponible
export function isExtensionAvailable(): boolean {
  return typeof chrome !== 'undefined' &&
         chrome.storage !== undefined
}
```

---

## 📝 Phase 3 - Icônes de l'Extension

### 3.1 - Création des Icônes

Il faut créer 3 tailles d'icônes :
- `icon16.png` - 16x16px (barre d'outils)
- `icon48.png` - 48x48px (page de gestion des extensions)
- `icon128.png` - 128x128px (Chrome Web Store)

**Design suggestions:**
- Logo "O" stylisé avec un bookmark
- Couleur principale: Indigo (#6366f1)
- Style minimal et reconnaissable

**Outil recommandé:** Figma ou export du logo existant

---

## 📝 Phase 4 - Tests

### 4.1 - Checklist de Tests Extension

- [ ] **Installation**
  - [ ] L'extension s'installe sans erreur
  - [ ] L'icône apparaît dans la barre d'outils
  - [ ] Le popup s'ouvre au clic

- [ ] **Sauvegarde**
  - [ ] Sauvegarder une page web classique
  - [ ] Sauvegarder une page HTTPS
  - [ ] Sauvegarder avec un titre long
  - [ ] Sauvegarder sans favicon
  - [ ] Sauvegarder la même page 2x (doit détecter doublon)

- [ ] **Badge**
  - [ ] Le badge affiche le bon nombre
  - [ ] Le badge disparaît après sync

- [ ] **Popup States**
  - [ ] État initial correct
  - [ ] État "saving" s'affiche
  - [ ] État "success" s'affiche
  - [ ] État "error" s'affiche en cas d'erreur
  - [ ] Bouton "Open OpenSaveIt" fonctionne

### 4.2 - Checklist de Tests Webapp

- [ ] **Sync au démarrage**
  - [ ] Détecte les bookmarks en attente
  - [ ] Les ajoute au store Zustand
  - [ ] Affiche le toast de confirmation
  - [ ] Clear le storage après sync

- [ ] **Edge cases**
  - [ ] Webapp fermée puis rouverte
  - [ ] Plusieurs bookmarks en attente
  - [ ] Aucun bookmark en attente
  - [ ] Extension non installée (ne doit pas crash)

---

## 📝 Phase 5 - Packaging & Distribution

### 5.1 - Build de l'Extension

```bash
# Créer le dossier de distribution
mkdir -p chrome-extension-dist

# Copier les fichiers
cp -r chrome-extension/* chrome-extension-dist/

# Zipper pour le Chrome Web Store
cd chrome-extension-dist
zip -r ../opensaveit-extension-v1.0.0.zip .
```

### 5.2 - Installation en Mode Développeur

1. Ouvrir Chrome → `chrome://extensions/`
2. Activer "Mode développeur" (coin haut droite)
3. Cliquer "Charger l'extension non empaquetée"
4. Sélectionner le dossier `chrome-extension/`
5. L'extension apparaît dans la barre d'outils

### 5.3 - Publication Chrome Web Store (Optionnel)

**Prérequis:**
- Compte développeur Chrome ($5 one-time fee)
- Screenshots de l'extension
- Description marketing
- Icônes haute résolution

**Assets nécessaires:**
- Icône 128x128px
- Screenshots 1280x800px (au moins 1)
- Promo tile 440x280px (optionnel)
- Vidéo démo (optionnel)

---

## 📝 Phase 6 - Améliorations Futures (v2)

### Features additionnelles
- [ ] **Raccourci clavier** - Alt+Shift+S pour save rapide
- [ ] **Context menu** - Click droit → "Save to OpenSaveIt"
- [ ] **Auto-tagging** - Suggérer des tags basés sur le contenu
- [ ] **Duplicate detection** - Vérifier si déjà sauvegardé
- [ ] **Offline support** - Marche sans connexion
- [ ] **Quick edit** - Éditer titre/tags avant de sauvegarder
- [ ] **Collections** - Choisir une collection au moment de save
- [ ] **Batch save** - Sauvegarder plusieurs onglets d'un coup

### Optimisations
- [ ] **Background sync** - Essayer de sync même si webapp fermée
- [ ] **Compression** - Compresser les données dans storage
- [ ] **Rate limiting** - Éviter trop de requests
- [ ] **Analytics** - Tracker usage (opt-in)

---

## 📋 Checklist Globale

### Setup Initial
- [ ] Créer le dossier `chrome-extension/`
- [ ] Créer `manifest.json`
- [ ] Créer les fichiers popup (HTML, CSS, JS)
- [ ] Générer les icônes (16, 48, 128)

### Extension
- [ ] Implémenter la logique de sauvegarde
- [ ] Gérer les états du popup
- [ ] Ajouter le badge counter
- [ ] Gérer les erreurs
- [ ] Tester avec différents types de pages

### Webapp
- [ ] Créer le hook `use-extension-sync.ts`
- [ ] Intégrer dans `app/layout.tsx`
- [ ] Créer `extension-bridge.ts`
- [ ] Tester le sync
- [ ] Ajouter des toasts de feedback

### Tests
- [ ] Tester l'installation
- [ ] Tester la sauvegarde
- [ ] Tester le sync
- [ ] Tester les edge cases
- [ ] Tester sur différentes pages

### Documentation
- [ ] Mettre à jour README.md
- [ ] Ajouter screenshots
- [ ] Documenter l'installation
- [ ] Créer un guide utilisateur

### Distribution
- [ ] Build l'extension
- [ ] Tester la version packagée
- [ ] (Optionnel) Publier sur Chrome Web Store

---

## 🎯 Timeline Estimé

| Phase | Temps | Description |
|-------|-------|-------------|
| Phase 1 | 2-3h | Création extension complète |
| Phase 2 | 1-2h | Webapp sync hook |
| Phase 3 | 1h | Création icônes |
| Phase 4 | 1-2h | Tests complets |
| Phase 5 | 30min | Packaging |
| **Total** | **5-8h** | **MVP fonctionnel** |

---

## 📚 Ressources

- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Migration](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [chrome.storage API](https://developer.chrome.com/docs/extensions/reference/storage/)
- [chrome.tabs API](https://developer.chrome.com/docs/extensions/reference/tabs/)

---

## 🚀 Prêt à Démarrer ?

Le plan est prêt ! On peut commencer par :
1. Créer la structure de l'extension
2. Implémenter le popup
3. Ajouter le sync dans la webapp
4. Tester le tout

Dis-moi quand tu veux qu'on commence ! 💪
