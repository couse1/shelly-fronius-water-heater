# 📚 Index complet du projet

**Date de création** : 22 Novembre 2025
**Version** : 2.0
**Statut** : ✅ Complet et publié sur GitHub

---

## 🗂️ Structure du projet

```
shelly-fronius-water-heater/
│
├── 📜 Scripts JavaScript (prêts à l'emploi)
│   ├── shelly-i4-monitor.js              (4 KB)  - Script Shelly i4 DC
│   ├── shelly-controller.js              (10 KB) - Contrôleur standard v1.0
│   └── shelly-controller-advanced.js     (19 KB) - Contrôleur avancé v2.0 ⭐
│
├── 📖 Documentation principale
│   ├── README.md                         (11 KB) - Page d'accueil
│   ├── QUICK-START.md                    (7 KB)  - Installation 15 min
│   ├── ADVANCED-FEATURES.md              (12 KB) - Doc version avancée
│   └── SECURITE-CHECKLIST.md             (10 KB) - Sécurité électrique
│
├── 🔧 Documentation technique
│   ├── SCHEMA.txt                        (25 KB) - Schémas ASCII complets
│   ├── config-example.js                 (9 KB)  - Exemples configurations
│   └── TESTS-GUIDE.md                    (12 KB) - Guide de tests complet
│
├── 📝 Documentation projet
│   ├── CHANGELOG.md                      (7 KB)  - Historique versions
│   ├── CONVERSATION-LOG.md               (12 KB) - Log de développement
│   ├── PUBLISH-GITHUB.md                 (4 KB)  - Instructions publication
│   └── INDEX.md                          (ce fichier)
│
├── 📄 Fichiers système
│   ├── LICENSE                           (1 KB)  - MIT License
│   ├── .gitignore                        (361 B) - Fichiers à ignorer
│   └── .git/                                     - Repository Git
│
└── 🌐 Publication
    └── GitHub: https://github.com/couse1/shelly-fronius-water-heater
```

---

## 📜 Description des scripts

### 1. `shelly-i4-monitor.js` (4 KB)
**Pour** : Shelly Plus i4 DC  
**Rôle** : Monitoring des sorties logiques Fronius

**Fonctionnalités** :
- ✅ Détection changement d'état entrée logique
- ✅ Timer de stabilisation (60s configurable)
- ✅ Notification HTTP vers contrôleur
- ✅ Logs debug

**Configuration nécessaire** :
- IP du contrôleur (ligne 13)
- Numéro d'entrée (défaut: 0)

**Installation** :
```
i4 DC → Settings → Scripts → New Script
Copier le contenu, configurer, démarrer
```

---

### 2. `shelly-controller.js` (10 KB)
**Pour** : Shelly (1PM, Plus 1PM, Plus 2PM, etc.)  
**Rôle** : Contrôleur standard - Gestion séquentielle simple

**Fonctionnalités** :
- ✅ Chauffe séquentielle 2h par ballon
- ✅ Rotation automatique si excédent continue
- ✅ Arrêt si fin excédent
- ✅ Sauvegarde état (KVS)
- ✅ Configuration N ballons

**Paramètres principaux** :
```javascript
heatDuration: 2 * 60 * 60  // 2 heures
minExcessTime: 120         // 2 minutes confirmation
```

**Usage** : Version simple pour débuter

---

### 3. `shelly-controller-advanced.js` (19 KB) ⭐
**Pour** : Shelly (1PM, Plus 1PM, Plus 2PM, etc.)  
**Rôle** : Contrôleur avancé - Quotas + Appoint

**Fonctionnalités** :
- ✅ **Quota minimum journalier** (2h garanti)
- ✅ **Chauffe illimitée** si excédent continue
- ✅ **Mode appoint** programmable (heures creuses)
- ✅ Système de **priorités**
- ✅ **Tracking temps réel** (par minute)
- ✅ **Rapport journalier** automatique
- ✅ Reset automatique minuit
- ✅ Sauvegarde état avancé

**Nouveaux paramètres** :
```javascript
minDailyHours: 2           // Quota minimum
priority: 1                // Priorité ballon
backupHeating: {...}       // Mode appoint
schedules: [{...}]         // Plages horaires
triggerThreshold: 1.5      // Seuil appoint
```

**Usage** : Version recommandée pour optimisation maximale

---

## 📖 Description de la documentation

### Documentation principale

#### `README.md` (11 KB)
**Page d'accueil du projet**

**Contenu** :
- Vue d'ensemble du système
- Comparaison versions standard/avancée
- Principe de fonctionnement
- Matériel requis
- Installation complète (5 étapes)
- Configuration avancée
- Monitoring et debug
- Dépannage
- Schémas
- Liste des fichiers

**Pour qui** : Tous les utilisateurs

---

#### `QUICK-START.md` (7 KB)
**Guide installation rapide - 15 minutes**

**Contenu** :
- Checklist matériel
- Câblage (Fronius, i4 DC, 1PM)
- Configuration étape par étape
- Tests de validation
- Configurations types (2, 3, 4 ballons)
- Scénario journée type
- Commandes utiles
- Problèmes courants

**Pour qui** : Installation rapide

---

#### `ADVANCED-FEATURES.md` (12 KB)
**Documentation version avancée v2.0**

**Contenu** :
- Nouvelles fonctionnalités v2.0
- Arbre de décision logique
- Configuration quotas/appoint
- Exemples scénarios (été/hiver)
- Configurations types détaillées
- Réglages recommandés
- Migration depuis v1.0
- Comparaison v1 vs v2
- Conseils d'utilisation

**Pour qui** : Utilisateurs version avancée

---

#### `SECURITE-CHECKLIST.md` (10 KB)
**Sécurité et checklist pré-installation**

**Contenu** :
- ⚠️ Avertissements dangers
- Checklist matériel
- Checklist installation électrique
- Checklist configuration réseau
- Checklist configuration Fronius
- Checklist configuration Shelly
- Checklist tests
- Checklist monitoring
- Procédures d'urgence
- Contacts utiles

**Pour qui** : TOUS - À LIRE AVANT INSTALLATION

---

### Documentation technique

#### `SCHEMA.txt` (25 KB)
**Schémas ASCII complets**

**Contenu** :
- Architecture complète (5 étages)
- Chronologie journée type
- Flux de données détaillé
- Câblage électrique
- Configuration réseau
- Diagramme de séquence UML
- Légende symboles

**Pour qui** : Compréhension technique

---

#### `config-example.js` (9 KB)
**Exemples de configurations**

**Contenu** :
- Configuration i4 DC
- Configuration contrôleur standard
- Configuration contrôleur avancé
- Exemples 2, 3, 4 ballons
- Exemples priorités
- Configuration été/hiver
- Guide selon puissance résistances
- Configuration réseau
- Notes importantes
- Aide au dépannage

**Pour qui** : Configuration personnalisée

---

#### `TESTS-GUIDE.md` (12 KB)
**Guide de tests complet**

**Contenu** :
- 24 tests différents
- Tests unitaires par composant
- Tests d'intégration
- Tests de timing
- Tests de rotation
- Tests sauvegarde/restauration
- Tests gestion d'erreurs
- Tests mode appoint
- Tests électriques
- Tests longue durée
- Checklist complète
- Journal de tests
- Configurations de test

**Pour qui** : Validation avant production

---

### Documentation projet

#### `CHANGELOG.md` (7 KB)
**Historique des versions**

**Contenu** :
- Version 2.0 (détaillée)
- Version 1.0 (détaillée)
- Comparaison v1 vs v2
- Roadmap future
- Statistiques projet
- Contributions
- Licence et remerciements

**Pour qui** : Suivi évolution

---

#### `CONVERSATION-LOG.md` (12 KB)
**Log complet du développement**

**Contenu** :
- Demande initiale
- Phase 1 : Version standard
- Phase 2 : Version avancée
- Évolutions demandées
- Décisions de conception
- Défis résolus
- Commandes Git
- Checklist finale
- Résultat final

**Pour qui** : Compréhension contexte développement

---

#### `PUBLISH-GITHUB.md` (4 KB)
**Instructions publication GitHub**

**Contenu** :
- Étapes création repository
- Commandes Git à exécuter
- Gestion authentification
- Mises à jour futures
- Checklist publication

**Pour qui** : Publication ou mise à jour GitHub

---

#### `INDEX.md` (ce fichier)
**Index complet du projet**

**Contenu** :
- Structure complète
- Description tous les fichiers
- Guide lecture
- Liens rapides

**Pour qui** : Navigation projet

---

## 🎯 Guide de lecture selon profil

### 👤 Débutant
**Parcours recommandé** :
1. `README.md` - Vue d'ensemble
2. `SECURITE-CHECKLIST.md` - ⚠️ À LIRE EN PREMIER
3. `QUICK-START.md` - Installation
4. `TESTS-GUIDE.md` - Validation

---

### 👨‍💻 Utilisateur confirmé
**Parcours recommandé** :
1. `README.md` - Vue d'ensemble
2. `ADVANCED-FEATURES.md` - Version avancée
3. `config-example.js` - Configurations
4. `TESTS-GUIDE.md` - Tests avancés

---

### 🔧 Développeur / Contributeur
**Parcours recommandé** :
1. `CONVERSATION-LOG.md` - Contexte développement
2. `CHANGELOG.md` - Historique
3. Scripts `.js` - Code source
4. `TESTS-GUIDE.md` - Tests complets

---

### ⚡ Électricien / Installateur
**Parcours recommandé** :
1. `SECURITE-CHECKLIST.md` - ⚠️ OBLIGATOIRE
2. `SCHEMA.txt` - Câblage
3. `QUICK-START.md` - Installation
4. `TESTS-GUIDE.md` - Tests électriques

---

## 📊 Statistiques

### Code source
- **3 scripts JavaScript** : 33 KB
- **~1100 lignes de code**
- Commentés et documentés

### Documentation
- **12 fichiers Markdown** : 106 KB
- **~4500 lignes de documentation**
- Multilingue (FR)

### Total projet
- **15 fichiers** (+ .git)
- **~140 KB**
- **~5600 lignes totales**

---

## 🔗 Liens rapides

### En ligne
- **GitHub** : https://github.com/couse1/shelly-fronius-water-heater
- **README GitHub** : https://github.com/couse1/shelly-fronius-water-heater#readme

### Local
- **Dossier projet** : `c:\Users\sebam\Documents\CascadeProjects\shelly-fronius-water-heater`
- **Scripts** : Dossier racine (`.js`)
- **Documentation** : Dossier racine (`.md`)

---

## 🎓 Concepts clés

### Architecture
```
Fronius → i4 DC → Contrôleur → 1PM × N → Ballons
```

### Modes de fonctionnement
1. **Mode Excédent** : Chauffe sur production solaire
2. **Mode Appoint** : Chauffe forcée heures creuses (v2.0)
3. **Mode Repos** : Rien (quotas atteints)

### Versions
- **v1.0 Standard** : Simple, séquentiel
- **v2.0 Avancée** : Quotas + Appoint ⭐

---

## ✅ Checklist utilisation

### Avant installation
- [ ] Lire `SECURITE-CHECKLIST.md`
- [ ] Vérifier matériel compatible
- [ ] Préparer IPs réseau
- [ ] Configurer Fronius

### Installation
- [ ] Suivre `QUICK-START.md`
- [ ] Configurer i4 DC
- [ ] Configurer contrôleur
- [ ] Configurer 1PM

### Tests
- [ ] Tests communication
- [ ] Tests activation
- [ ] Tests rotation
- [ ] Tests sécurité

### Production
- [ ] Désactiver mode debug
- [ ] Observer 48h
- [ ] Ajuster paramètres
- [ ] Documenter config

---

## 💡 Aide

### Questions fréquentes
→ Voir section Dépannage dans `README.md`

### Tests
→ Voir `TESTS-GUIDE.md`

### Configuration
→ Voir `config-example.js`

### Sécurité
→ Voir `SECURITE-CHECKLIST.md`

### GitHub
→ Voir `PUBLISH-GITHUB.md`

---

## 📞 Support

### Documentation locale
Tous les fichiers sont dans :
```
c:\Users\sebam\Documents\CascadeProjects\shelly-fronius-water-heater\
```

### GitHub
Issues et discussions :
https://github.com/couse1/shelly-fronius-water-heater/issues

---

**Version de cet index** : 1.0  
**Dernière mise à jour** : 22 Novembre 2025  
**Fichiers recensés** : 15  
**Documentation complète** : ✅
