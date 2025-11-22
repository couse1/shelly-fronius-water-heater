# 📤 Instructions pour publier sur GitHub

## Étape 1 : Créer le repository sur GitHub

1. **Aller sur GitHub** : https://github.com/new

2. **Remplir les informations** :
   - **Repository name** : `shelly-fronius-water-heater`
   - **Description** : `Système intelligent de gestion d'excédent solaire Fronius pour ballons d'eau chaude avec Shelly - Smart solar excess management for water heaters`
   - **Visibilité** : Public ✅
   - **Ne PAS cocher** : Add README, .gitignore, license (on les a déjà)

3. **Cliquer sur** "Create repository"

---

## Étape 2 : Lier le repository local à GitHub

Une fois le repo créé, GitHub affiche des commandes. Utilise celles-ci :

### Option A : Si le repo GitHub est vide (recommandé)

```bash
git remote add origin https://github.com/couse1/shelly-fronius-water-heater.git
git branch -M main
git push -u origin main
```

### Option B : Alternative avec SSH (si configuré)

```bash
git remote add origin git@github.com:couse1/shelly-fronius-water-heater.git
git branch -M main
git push -u origin main
```

---

## Étape 3 : Vérifier

Une fois poussé, rafraîchir la page GitHub. Tu devrais voir :
- ✅ 12 fichiers
- ✅ README.md affiché automatiquement
- ✅ LICENSE visible
- ✅ Tous les fichiers de documentation

---

## 🎯 Commandes complètes (à copier-coller)

Depuis PowerShell dans le dossier du projet :

```powershell
# 1. Vérifier le statut
git status

# 2. Renommer la branche en 'main' (convention moderne)
git branch -M main

# 3. Ajouter le remote GitHub (REMPLACE couse1 par ton username si différent)
git remote add origin https://github.com/couse1/shelly-fronius-water-heater.git

# 4. Pousser vers GitHub
git push -u origin main
```

---

## ⚠️ Si erreur d'authentification

GitHub demande maintenant un **Personal Access Token** au lieu du mot de passe.

### Créer un token :
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token (classic)
3. Sélectionner : `repo` (tous les sous-items)
4. Generate token
5. **COPIER LE TOKEN** (tu ne le reverras plus !)

### Utiliser le token :
Quand Git demande le mot de passe, coller le token au lieu du mot de passe.

---

## 🔄 Mises à jour futures

Après la première publication, pour envoyer des modifications :

```bash
git add .
git commit -m "Description des changements"
git push
```

---

## 📊 Ce qui sera publié

```
shelly-fronius-water-heater/
├── .gitignore                        (Fichiers à ignorer)
├── LICENSE                           (MIT License)
├── README.md                         (Page d'accueil)
├── ADVANCED-FEATURES.md              (Doc version avancée)
├── CHANGELOG.md                      (Historique)
├── QUICK-START.md                    (Installation rapide)
├── SECURITE-CHECKLIST.md             (Sécurité)
├── SCHEMA.txt                        (Schémas ASCII)
├── config-example.js                 (Exemples configs)
├── shelly-i4-monitor.js              (Script i4 DC)
├── shelly-controller.js              (Script standard)
└── shelly-controller-advanced.js     (Script avancé)
```

**Total : 3728 lignes de code et documentation**

---

## ✅ Checklist finale

Avant de publier :
- [x] Commit créé localement
- [ ] Repository GitHub créé
- [ ] Remote ajouté
- [ ] Push effectué
- [ ] Vérification sur GitHub

---

**Prêt à publier !** 🚀
