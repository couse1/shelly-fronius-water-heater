# 🚀 Fonctionnalités Avancées - Version 2.0

## 📋 Nouvelles fonctionnalités

### ✅ 1. Quota journalier minimum (2h garanties)
### ✅ 2. Chauffe illimitée si excédent continue
### ✅ 3. Mode appoint programmable (heures creuses)

---

## 🎯 Principe de fonctionnement avancé

### Logique de chauffe

```
┌─────────────────────────────────────────────────────────────┐
│                    ARBRE DE DÉCISION                         │
└─────────────────────────────────────────────────────────────┘

Excédent solaire détecté ?
│
├─ OUI → MODE EXCÉDENT
│   │
│   ├─ Activer ballon prioritaire
│   ├─ Chauffer par cycles de 2h
│   ├─ Rotation vers ballon suivant si excédent continue
│   └─ PAS DE LIMITE de temps si excédent continue
│
└─ NON → Vérifier quota journalier
    │
    ├─ Quota atteint pour tous les ballons ?
    │   │
    │   ├─ OUI → REPOS (rien à faire)
    │   │
    │   └─ NON → Vérifier mode appoint
    │       │
    │       ├─ Dans plage horaire appoint ?
    │       │   │
    │       │   ├─ OUI → MODE APPOINT
    │       │   │   │
    │       │   │   ├─ Activer ballon avec plus gros déficit
    │       │   │   ├─ Chauffer jusqu'à quota minimum atteint
    │       │   │   └─ Passer au ballon suivant si déficit
    │       │   │
    │       │   └─ NON → ATTENDRE prochaine plage
    │       │
    │       └─ Mode appoint désactivé → ATTENDRE excédent
```

---

## ⚙️ Configuration détaillée

### 1. Quotas journaliers

```javascript
waterHeaters: [
  {
    name: "Ballon 1",
    ip: "192.168.1.101",
    output: 0,
    enabled: true,
    priority: 1,           // ← Priorité (1 = haute)
    minDailyHours: 2       // ← 2h minimum par jour
  },
  {
    name: "Ballon 2",
    ip: "192.168.1.102",
    output: 0,
    enabled: true,
    priority: 2,
    minDailyHours: 1.5     // ← 1h30 minimum (adapté selon besoin)
  }
]
```

**Comportement :**
- Le système **garantit** le minimum d'heures par jour
- Si excédent insuffisant, le **mode appoint** complète
- Reset automatique à minuit (configurable)

---

### 2. Mode excédent illimité

```javascript
cycleHeatDuration: 2 * 60 * 60  // 2h par cycle
```

**Comportement :**
- Cycle de 2h par ballon
- **Si excédent continue** : rotation automatique vers ballon suivant
- **Pas de limite maximale** de chauffe si excédent présent
- Arrêt immédiat si excédent s'arrête

**Exemple journée ensoleillée :**
```
10h00 : Excédent → Ballon 1 ON (cycle 1)
12h00 : Fin cycle → Ballon 2 ON (cycle 2)
14h00 : Fin cycle → Ballon 3 ON (cycle 3)
16h00 : Fin cycle → Ballon 1 ON (cycle 4) ← Rotation
18h00 : Fin cycle → Ballon 2 ON (cycle 5)
20h00 : Fin excédent → STOP
```

**Résultat :** Tous les ballons ont eu **beaucoup plus** que 2h !

---

### 3. Mode appoint (heures creuses)

```javascript
backupHeating: {
  enabled: true,  // ← Activer/désactiver
  
  schedules: [
    {
      name: "Heures creuses nuit",
      start: "02:00",         // ← Début (HH:MM)
      end: "06:00",           // ← Fin (HH:MM)
      enabled: true,
      months: [11, 12, 1, 2, 3]  // ← Nov→Mars (hiver)
    },
    {
      name: "Heures creuses midi",
      start: "12:00",
      end: "14:00",
      enabled: false,         // ← Désactivé
      months: [1, 2, 12]
    }
  ],
  
  // Seuil pour déclencher l'appoint
  triggerThreshold: 1.5  // Si < 1.5h, appoint activé
}
```

**Comportement :**
- **Priorité à l'excédent** : Si excédent solaire, pas d'appoint
- **Vérifie les quotas** : Active seulement si déficit
- **Respecte les plages horaires** configurées
- **Sélection intelligente** : Ballon avec plus gros déficit d'abord

**Exemple hiver :**
```
Situation à 02h00 :
- Ballon 1 : 0.5h/2h → Déficit 1.5h ❌
- Ballon 2 : 1.8h/2h → Déficit 0.2h ✅
- Ballon 3 : 0h/2h   → Déficit 2h   ❌

Action :
→ Ballon 3 activé (plus gros déficit)
→ Chauffe jusqu'à 2h atteintes
→ Puis Ballon 1 si encore dans plage horaire
```

---

## 📊 Exemples de configurations

### Configuration 1 : Été (excédent abondant)

```javascript
backupHeating: {
  enabled: false  // Pas besoin d'appoint en été
}

waterHeaters: [
  { name: "Ballon 1", minDailyHours: 2, priority: 1 },
  { name: "Ballon 2", minDailyHours: 2, priority: 2 },
  { name: "Ballon 3", minDailyHours: 2, priority: 3 }
]
```

**Résultat :** Uniquement l'excédent solaire, pas de réseau

---

### Configuration 2 : Hiver (besoin appoint)

```javascript
backupHeating: {
  enabled: true,
  schedules: [
    {
      name: "Heures creuses nuit",
      start: "02:00",
      end: "06:00",
      enabled: true,
      months: [11, 12, 1, 2, 3]  // Nov→Mars
    }
  ],
  triggerThreshold: 1.5  // Déclenche si < 1.5h
}

waterHeaters: [
  { name: "Ballon Principal", minDailyHours: 2, priority: 1 },
  { name: "Ballon Secondaire", minDailyHours: 1, priority: 2 }
]
```

**Résultat :**
- Jour : Excédent solaire (si disponible)
- Nuit : Appoint sur heures creuses (si quotas non atteints)

---

### Configuration 3 : Priorité variable

```javascript
waterHeaters: [
  {
    name: "Ballon Cuisine",
    minDailyHours: 2.5,  // Plus utilisé
    priority: 1          // Haute priorité
  },
  {
    name: "Ballon Salle de Bain",
    minDailyHours: 2,
    priority: 2
  },
  {
    name: "Ballon Invités",
    minDailyHours: 1,    // Peu utilisé
    priority: 3          // Basse priorité
  }
]
```

**Résultat :** Ballon Cuisine chauffé en priorité

---

## 📈 Scénarios types

### Scénario 1 : Journée ensoleillée (été)

```
06h00 : Quotas = [0h, 0h, 0h]
10h00 : Excédent → Ballon 1 ON
12h00 : Rotation → Ballon 2 ON
14h00 : Rotation → Ballon 3 ON
16h00 : Rotation → Ballon 1 ON (2ème cycle)
18h00 : Rotation → Ballon 2 ON (2ème cycle)
20h00 : Fin excédent → STOP
23h59 : Quotas = [4h, 4h, 2h] ✅✅✅
```

**Tous les ballons au-delà du quota !**

---

### Scénario 2 : Journée nuageuse (hiver)

```
06h00 : Quotas = [0h, 0h, 0h]
11h00 : Excédent court → Ballon 1 ON
11h30 : Fin excédent → STOP (seulement 0.5h)
15h00 : Excédent court → Ballon 2 ON
15h45 : Fin excédent → STOP (seulement 0.75h)
20h00 : Quotas = [0.5h, 0.75h, 0h] ❌❌❌

MODE APPOINT ACTIVÉ :
02h00 : Appoint → Ballon 3 ON (déficit 2h)
04h00 : Quota Ballon 3 OK → Ballon 1 ON (déficit 1.5h)
05h30 : Quota Ballon 1 OK → Ballon 2 ON (déficit 1.25h)
06h00 : Fin plage horaire → STOP

Quotas finaux = [2h, 2h, 2h] ✅✅✅
```

**Quota atteint grâce à l'appoint !**

---

### Scénario 3 : Printemps/Automne (mixte)

```
06h00 : Quotas = [0h, 0h, 0h]
10h00 : Excédent → Ballon 1 ON
12h00 : Rotation → Ballon 2 ON
13h30 : Fin excédent (nuages) → STOP
20h00 : Quotas = [2h, 1.5h, 0h]

MODE APPOINT ACTIVÉ :
02h00 : Appoint → Ballon 3 ON (déficit 2h)
04h00 : Quota Ballon 3 OK → Ballon 2 ON (déficit 0.5h)
04h30 : Quota Ballon 2 OK → STOP

Quotas finaux = [2h, 2h, 2h] ✅✅✅
```

**Combinaison excédent + appoint !**

---

## 🔧 Réglages recommandés

### Pour 1 personne (faible consommation)

```javascript
waterHeaters: [
  { name: "Ballon unique", minDailyHours: 1.5, priority: 1 }
]

cycleHeatDuration: 1.5 * 60 * 60  // 1h30 par cycle

backupHeating: {
  triggerThreshold: 1  // Déclencher si < 1h
}
```

---

### Pour famille 4-5 personnes

```javascript
waterHeaters: [
  { name: "Ballon 1", minDailyHours: 2.5, priority: 1 },
  { name: "Ballon 2", minDailyHours: 2.5, priority: 2 }
]

cycleHeatDuration: 2 * 60 * 60  // 2h par cycle

backupHeating: {
  triggerThreshold: 2  // Déclencher si < 2h
}
```

---

### Pour grande maison (plusieurs ballons)

```javascript
waterHeaters: [
  { name: "Ballon Principal 1", minDailyHours: 2, priority: 1 },
  { name: "Ballon Principal 2", minDailyHours: 2, priority: 1 },
  { name: "Ballon Secondaire 1", minDailyHours: 1.5, priority: 2 },
  { name: "Ballon Secondaire 2", minDailyHours: 1.5, priority: 2 }
]

cycleHeatDuration: 2 * 60 * 60
```

---

## 📊 Monitoring des quotas

Le script affiche automatiquement les quotas :

```json
{
  "mode": "excess",
  "currentHeater": "Ballon 2",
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

**Rapport journalier à minuit :**
```
[INFO] === RÉINITIALISATION QUOTAS JOURNALIERS ===
[INFO] ✅ Ballon 1: 3.25h / 2h
[INFO] ✅ Ballon 2: 2.75h / 2h
[INFO] ❌ Ballon 3: 1.50h / 2h
```

---

## 🎛️ Ajustements saisonniers

### Printemps/Été (excédent abondant)

```javascript
// Désactiver appoint
backupHeating.enabled = false;

// Réduire quotas minimums
minDailyHours: 1.5
```

### Automne/Hiver (peu d'excédent)

```javascript
// Activer appoint
backupHeating.enabled = true;

// Augmenter quotas
minDailyHours: 2.5

// Augmenter seuil déclenchement
triggerThreshold: 2
```

---

## 🔄 Migration depuis version simple

### Étape 1 : Backup
Sauvegarder l'ancien script `shelly-controller.js`

### Étape 2 : Remplacer
Copier `shelly-controller-advanced.js` dans le Shelly

### Étape 3 : Configurer
Adapter la configuration :
- IPs des ballons (identiques)
- Quotas journaliers (nouveaux)
- Plages horaires appoint (nouvelles)

### Étape 4 : Tester
- Vérifier les logs
- Observer pendant 48h
- Ajuster les paramètres

---

## 💡 Conseils d'utilisation

### 1. Commencer conservateur
```javascript
minDailyHours: 1.5  // Commencer bas
triggerThreshold: 1
```
→ Observer pendant 1 semaine
→ Augmenter si besoin

### 2. Adapter selon saison
- Été : Quotas bas, appoint OFF
- Hiver : Quotas hauts, appoint ON

### 3. Utiliser les priorités
- Haute priorité : Ballons très utilisés
- Basse priorité : Ballons occasionnels

### 4. Optimiser les heures creuses
Configurer les plages selon ton contrat :
- Heures creuses nuit : 22h-6h (exemple)
- Heures creuses midi : 12h-14h (si applicable)

---

## 📱 Commandes utiles

### Consulter les quotas
Logs du contrôleur → Chercher "STATUS"

### Réinitialiser manuellement les quotas
Via console Shelly (scripts) :
```javascript
initializeQuotas();
```

### Forcer mode appoint
```javascript
activateBackup();
```

### Désactiver temporairement
```javascript
CONFIG.backupHeating.enabled = false;
```

---

## 🆚 Comparaison des versions

| Fonctionnalité | Version Simple | Version Avancée |
|----------------|----------------|-----------------|
| **Chauffe sur excédent** | ✅ Oui | ✅ Oui |
| **Durée fixe 2h** | ✅ Fixe | ✅ Par cycle, illimité |
| **Quota journalier** | ❌ Non | ✅ Oui |
| **Mode appoint** | ❌ Non | ✅ Oui (programmable) |
| **Priorités** | ❌ Non | ✅ Oui |
| **Tracking temps réel** | ❌ Non | ✅ Oui (par minute) |
| **Rapport journalier** | ❌ Non | ✅ Oui |
| **Complexité** | ⭐⭐ Simple | ⭐⭐⭐⭐ Avancé |

---

## ✅ Avantages de la version avancée

1. **Garantie de chauffe** : 2h minimum même sans soleil
2. **Optimisation maximale** : Utilise TOUT l'excédent disponible
3. **Flexibilité saisonnière** : Appoint activable/désactivable
4. **Économies** : Utilise les heures creuses intelligemment
5. **Monitoring précis** : Savoir exactement combien chaque ballon a chauffé
6. **Priorisation** : Ballons importants chauffés en premier

---

**Fichiers :**
- `shelly-controller-advanced.js` : Script complet
- `ADVANCED-FEATURES.md` : Cette documentation

**Besoin d'aide ?** Consulte les logs du script pour comprendre le comportement en temps réel.
