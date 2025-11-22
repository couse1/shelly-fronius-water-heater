# 📋 Historique des versions

## Version 2.0 - Version Avancée 🚀 (22 Nov 2025)

### ✨ Nouvelles fonctionnalités majeures

#### 1. Quota journalier minimum garantis
- **Problème résolu** : En hiver, pas assez d'excédent solaire pour atteindre 2h de chauffe
- **Solution** : Système de quotas avec minimum garanti par jour
- Tracking précis du temps de chauffe par ballon
- Reset automatique à minuit
- Rapport journalier (✅/❌ par ballon)

#### 2. Chauffe illimitée sur excédent
- **Avant** : Limite stricte de 2h par ballon
- **Maintenant** : Rotation continue tant qu'il y a de l'excédent
- Exemple : Si excédent toute la journée → plusieurs cycles par ballon
- Optimisation maximale de l'énergie solaire gratuite

#### 3. Mode appoint programmable
- **Problème résolu** : Quotas non atteints en hiver
- **Solution** : Chauffe forcée sur heures creuses
- Plages horaires configurables (ex: 02h-06h)
- Activation conditionnelle selon saison (mois)
- Seuil de déclenchement paramétrable
- Priorité intelligente (ballon avec plus gros déficit)

#### 4. Système de priorités
- **Nouveau** : Chaque ballon a une priorité (1, 2, 3...)
- Haute priorité = chauffé en premier
- Utile pour prioriser ballons principaux vs secondaires

#### 5. Tracking et monitoring avancés
- Compteur de temps par ballon (secondes)
- Rapport détaillé toutes les 10 minutes
- Historique des activations
- Statut en temps réel :
  - Temps chauffé aujourd'hui
  - Temps restant pour atteindre quota
  - Mode actif (excédent/appoint/repos)

### 📊 Exemple de rapport

```json
{
  "mode": "excess",
  "excess": true,
  "backup": false,
  "currentHeater": "Ballon 2",
  "uptime": 3600,
  "quotas": [
    {
      "name": "Ballon 1",
      "done": "2.50h",
      "quota": "2h",
      "remaining": "0h",
      "complete": true
    },
    {
      "name": "Ballon 2",
      "done": "1.25h",
      "quota": "2h",
      "remaining": "0.75h",
      "complete": false
    }
  ]
}
```

### 🔧 Nouveaux paramètres de configuration

```javascript
// Quotas individuels par ballon
waterHeaters: [
  {
    name: "Ballon 1",
    minDailyHours: 2,    // ← NOUVEAU
    priority: 1          // ← NOUVEAU
  }
]

// Configuration mode appoint
backupHeating: {       // ← NOUVEAU
  enabled: true,
  schedules: [
    {
      name: "Heures creuses nuit",
      start: "02:00",
      end: "06:00",
      enabled: true,
      months: [11, 12, 1, 2, 3]  // Hiver
    }
  ],
  triggerThreshold: 1.5  // Déclenche si < 1.5h
}

// Tracking quotas
dailyQuota: {          // ← NOUVEAU
  resetHour: 0,        // Minuit
  trackingEnabled: true
}
```

### 📝 Fichiers ajoutés
- `shelly-controller-advanced.js` (19 KB) - Script principal V2
- `ADVANCED-FEATURES.md` (12 KB) - Documentation complète
- `CHANGELOG.md` (ce fichier) - Historique

### 🔄 Compatibilité
- ✅ Compatible avec la même configuration réseau
- ✅ Même câblage que V1
- ✅ Migration simple (remplacer le script)
- ⚠️ Nouvelle structure de configuration

### 🆚 Comparaison V1 vs V2

| Fonctionnalité | V1 Standard | V2 Avancée |
|----------------|-------------|------------|
| Chauffe sur excédent | ✅ | ✅ |
| Durée fixe par cycle | ✅ 2h | ✅ 2h |
| Chauffe illimitée | ❌ | ✅ |
| Quota journalier | ❌ | ✅ |
| Mode appoint | ❌ | ✅ |
| Priorités | ❌ | ✅ |
| Tracking précis | ❌ | ✅ |
| Rapport journalier | ❌ | ✅ |
| Sauvegarde état | ✅ | ✅ |
| Complexité | ⭐⭐ | ⭐⭐⭐⭐ |

---

## Version 1.0 - Version Standard (22 Nov 2025)

### ✨ Fonctionnalités initiales

#### 1. Monitoring excédent Fronius
- Script `shelly-i4-monitor.js` pour Shelly Plus i4 DC
- Détection entrée logique Fronius
- Timer de stabilisation (60s)
- Envoi signal HTTP au contrôleur

#### 2. Contrôle séquentiel ballons
- Script `shelly-controller.js` pour Shelly contrôleur
- Activation séquentielle des ballons
- Durée fixe 2h par ballon
- Rotation automatique si excédent continue
- Arrêt immédiat si fin excédent

#### 3. Configuration flexible
- Support N ballons configurables
- Liste des IPs personnalisable
- Durées ajustables
- Mode debug

#### 4. Sécurités
- Timer de confirmation excédent (120s)
- Sauvegarde état dans KVS
- Restauration après reboot
- Logs détaillés

### 📝 Fichiers créés
- `shelly-i4-monitor.js` (4 KB) - Monitoring Fronius
- `shelly-controller.js` (10 KB) - Contrôleur séquentiel
- `README.md` (10 KB) - Documentation principale
- `QUICK-START.md` (7 KB) - Guide installation rapide
- `SECURITE-CHECKLIST.md` (10 KB) - Checklist sécurité
- `SCHEMA.txt` (25 KB) - Schémas ASCII complets
- `config-example.js` (9 KB) - Exemples configurations

### 🎯 Cas d'usage
- Optimisation excédent solaire
- Chauffe gratuite de l'eau
- Gestion multi-ballons
- Rotation équitable

---

## 🔮 Roadmap future (idées)

### Version 3.0 potentielle
- [ ] Interface web (dashboard)
- [ ] Intégration Home Assistant
- [ ] Capteurs de température (thermistances)
- [ ] Prédiction météo (anticipation)
- [ ] Base de données historique (InfluxDB)
- [ ] Notifications (Telegram, email)
- [ ] Graphiques consommation
- [ ] Mode apprentissage (AI)
- [ ] API REST complète
- [ ] Application mobile

### Améliorations mineures
- [ ] Support multi-onduleurs
- [ ] Zones tarifaires dynamiques
- [ ] Calcul ROI automatique
- [ ] Alertes maintenance
- [ ] Backup automatique config
- [ ] Mise à jour OTA

---

## 📊 Statistiques du projet

### Taille du code
- **Version 1.0** : 14 KB (2 scripts)
- **Version 2.0** : 23 KB (3 scripts)
- **Documentation** : 77 KB (7 fichiers)
- **Total** : ~100 KB

### Fonctionnalités
- **V1** : 8 fonctionnalités principales
- **V2** : 13 fonctionnalités principales
- **Gain** : +62% de fonctionnalités

### Lignes de code
- `shelly-i4-monitor.js` : ~140 lignes
- `shelly-controller.js` : ~330 lignes
- `shelly-controller-advanced.js` : ~640 lignes
- **Total** : ~1100 lignes

---

## 🤝 Contributions

Ce projet est open-source et les contributions sont les bienvenues !

### Comment contribuer
1. Fork le projet
2. Créer une branche feature
3. Commit les changements
4. Push vers la branche
5. Ouvrir une Pull Request

### Idées de contributions
- Améliorer la documentation
- Ajouter des exemples de configuration
- Créer des intégrations (HA, Node-RED)
- Traduire en d'autres langues
- Optimiser les algorithmes
- Ajouter des tests

---

## 📜 Licence

Ce projet est fourni "tel quel" sans garantie.
Libre d'utilisation, modification et distribution.

---

## 👤 Auteur

Créé pour optimiser l'autoconsommation d'énergie solaire avec Victron/Fronius.

**Contact** : Via issues GitHub

---

## 🙏 Remerciements

- **Shelly** pour les modules IoT puissants
- **Fronius** pour les onduleurs intelligents
- **Victron Energy** pour l'écosystème ESS
- **Communauté open-source** pour l'inspiration

---

**Dernière mise à jour** : 22 Novembre 2025
**Version actuelle** : 2.0 (Avancée)
