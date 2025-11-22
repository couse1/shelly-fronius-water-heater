# 🧪 Guide de tests du système

Ce document contient tous les tests à effectuer avant mise en production.

---

## 📋 Tests unitaires par composant

### Test 1 : Shelly i4 DC (Monitoring Fronius)

#### Test manuel (sans Fronius)
```javascript
// Dans la console Shelly du i4 DC
// Simuler une détection d'excédent

// 1. Vérifier que le script est actif
print("Test i4 DC");

// 2. Forcer un appel HTTP (test)
Shelly.call("HTTP.POST", {
  url: "http://192.168.1.100/rpc",  // IP contrôleur
  body: JSON.stringify({excess: true}),
  timeout: 5
}, function(result, error_code, error_message) {
  if (error_code === 0) {
    print("✅ Communication OK");
  } else {
    print("❌ Erreur: " + error_message);
  }
});
```

#### Test avec multimètre
1. Connecter multimètre aux bornes Input 0
2. Simuler signal Fronius (12V DC par exemple)
3. Observer logs i4 DC
4. Vérifier détection changement d'état

**Résultat attendu :**
```
[i4-Monitor] Excédent détecté sur entrée 0
[i4-Monitor] Démarrage timer activation (60s)
[i4-Monitor] Timer écoulé - Activation excédent
[i4-Monitor] Contrôleur notifié avec succès
```

---

### Test 2 : Contrôleur Standard (v1.0)

#### Test sans ballons (simulation)
```javascript
// Dans la console Shelly contrôleur
// Tester la logique sans activer réellement les ballons

// 1. Simuler réception signal excédent
handleExcessSignal(true);

// 2. Vérifier état
print("Excédent actif: " + STATE.excessActive);
print("Ballon actif: " + STATE.currentHeaterIndex);

// 3. Simuler fin excédent
handleExcessSignal(false);

// 4. Vérifier arrêt
print("Excédent actif: " + STATE.excessActive);
print("Ballon actif: " + STATE.currentHeaterIndex);
```

**Résultat attendu :**
```
=== EXCÉDENT SOLAIRE DÉTECTÉ ===
=== Démarrage chauffe: Ballon 1 ===
Excédent actif: true
Ballon actif: 0
=== FIN EXCÉDENT SOLAIRE ===
=== ARRÊT DE TOUS LES BALLONS ===
Excédent actif: false
Ballon actif: -1
```

---

### Test 3 : Contrôleur Avancé (v2.0)

#### Test quotas
```javascript
// 1. Vérifier initialisation quotas
print("Quotas: " + JSON.stringify(STATE.dailyHeatingTime));

// 2. Simuler 1h de chauffe
updateHeatingTime(0, 3600);  // Ballon 1, 3600 secondes

// 3. Vérifier quota restant
let remaining = getRemainingQuota(0);
print("Quota restant Ballon 1: " + (remaining / 3600) + "h");

// 4. Afficher statut
getStatus();
```

**Résultat attendu :**
```
Quotas: [0, 0, 0]
Ballon 1 - Temps aujourd'hui: 1.00h / 2h
Quota restant Ballon 1: 1h
STATUS: {
  "quotas": [
    {"name": "Ballon 1", "done": "1.00h", "remaining": "1.00h"}
  ]
}
```

#### Test mode appoint
```javascript
// 1. Vérifier si dans plage horaire
print("Dans plage appoint: " + isInBackupSchedule());

// 2. Vérifier si appoint nécessaire
print("Appoint nécessaire: " + checkBackupNeeded());

// 3. Activer manuellement
activateBackup();

// 4. Vérifier statut
print("Mode appoint actif: " + STATE.backupActive);
```

---

## 🔌 Tests d'intégration

### Test 4 : Communication i4 DC → Contrôleur

**Prérequis :**
- i4 DC configuré et script actif
- Contrôleur configuré et script actif
- Même réseau local

**Procédure :**
1. Noter IP du contrôleur
2. Configurer IP dans i4 DC (ligne 13)
3. Redémarrer les 2 scripts
4. Simuler signal sur i4 DC (court-circuit Input 0)
5. Observer logs des 2 Shelly

**Résultat attendu :**
```
[i4 DC] Excédent détecté sur entrée 0
[i4 DC] Notification contrôleur: excédent=true
[Contrôleur] Signal excédent reçu: true
[Contrôleur] === EXCÉDENT SOLAIRE DÉTECTÉ ===
```

---

### Test 5 : Contrôleur → Shelly 1PM

**Prérequis :**
- Au moins 1 Shelly 1PM configuré
- IP correcte dans config contrôleur

**Procédure :**
1. Vérifier que le 1PM est accessible (ping)
2. Dans contrôleur, activer manuellement :
   ```javascript
   controlHeater(0, true);  // Ballon 1 ON
   ```
3. Observer logs contrôleur
4. Vérifier état 1PM (interface web)

**Résultat attendu :**
```
[Contrôleur] Contrôle Ballon 1 -> ON
[Contrôleur] Contrôle Ballon 1 réussi
[1PM] Switch 0: ON
```

---

### Test 6 : Chaîne complète (bout en bout)

**Prérequis :**
- Tous les composants installés
- Fronius configuré (ou simulation)

**Procédure :**
1. Démarrer tous les scripts
2. Déclencher sortie Fronius (ou simuler)
3. Observer activation séquentielle
4. Attendre 2h (ou réduire pour test)
5. Observer rotation
6. Arrêter signal Fronius
7. Observer arrêt ballons

**Durée test complet :** 4-5h (ou 30min si durées réduites)

---

## ⏱️ Tests de timing

### Test 7 : Timer de stabilisation i4 DC

**Configuration test :**
```javascript
activationDelay: 5  // 5 secondes au lieu de 60
```

**Procédure :**
1. Activer signal
2. Chronométrer
3. Vérifier notification après 5s

### Test 8 : Timer confirmation contrôleur

**Configuration test :**
```javascript
minExcessTime: 10  // 10 secondes au lieu de 120
```

**Procédure :**
1. Recevoir signal
2. Chronométrer
3. Vérifier activation après 10s

### Test 9 : Cycle de chauffe

**Configuration test :**
```javascript
cycleHeatDuration: 60  // 1 minute au lieu de 2h
```

**Procédure :**
1. Activer excédent
2. Observer activation Ballon 1
3. Attendre 60s
4. Observer rotation vers Ballon 2

---

## 🔄 Tests de rotation

### Test 10 : Rotation simple (3 ballons)

**Scénario :**
- Excédent continu pendant 7 minutes
- Cycles de 2 minutes chacun

**Résultat attendu :**
```
0:00 → Ballon 1 ON
2:00 → Ballon 1 OFF, Ballon 2 ON
4:00 → Ballon 2 OFF, Ballon 3 ON
6:00 → Ballon 3 OFF, Ballon 1 ON (rotation)
7:00 → Fin excédent, tout OFF
```

### Test 11 : Priorités (version avancée)

**Configuration :**
```javascript
waterHeaters: [
  { name: "B1", priority: 2 },
  { name: "B2", priority: 1 },  // Plus haute priorité
  { name: "B3", priority: 3 }
]
```

**Résultat attendu :**
```
Ordre d'activation: B2 → B1 → B3 → B2 → ...
```

---

## 💾 Tests de sauvegarde/restauration

### Test 12 : Sauvegarde état

**Procédure :**
1. Activer un ballon
2. Vérifier KVS :
   ```javascript
   Shelly.call("KVS.Get", {key: "heater_state_v2"}, print);
   ```
3. Rebooter le Shelly
4. Vérifier restauration état

**Résultat attendu :**
```
État sauvegardé
État restauré depuis KVS
```

### Test 13 : Reset quotas (version avancée)

**Procédure :**
1. Chauffer 1h un ballon
2. Changer l'heure système à minuit+1
3. Vérifier reset automatique

**Résultat attendu :**
```
=== RÉINITIALISATION QUOTAS JOURNALIERS ===
✅ Ballon 1: 1.00h / 2h
Quotas initialisés
```

---

## 🚨 Tests de gestion d'erreurs

### Test 14 : Perte de connexion 1PM

**Procédure :**
1. Débrancher un Shelly 1PM
2. Essayer de l'activer
3. Observer logs

**Résultat attendu :**
```
Erreur contrôle Ballon 1: Timeout
```

### Test 15 : Perte de connexion contrôleur

**Procédure :**
1. Débrancher le contrôleur
2. i4 DC essaie de notifier
3. Observer logs i4 DC

**Résultat attendu :**
```
Erreur notification: Connection refused
```

### Test 16 : Signaux intermittents

**Procédure :**
1. Activer/désactiver rapidement signal Fronius
2. Observer comportement timers
3. Vérifier pas d'activation intempestive

**Résultat attendu :**
- Timers annulés si signal OFF avant échéance
- Pas d'activation si < 60s

---

## 📊 Tests de monitoring

### Test 17 : Logs détaillés

**Activer debug :**
```javascript
CONFIG.debug = true
```

**Vérifier :**
- Tous les événements loggés
- Timestamps corrects
- Messages clairs

### Test 18 : Statut périodique (version avancée)

**Observer :**
- Affichage statut toutes les 10 min
- Quotas corrects
- Temps uptime correct

---

## 🌡️ Tests mode appoint (version avancée)

### Test 19 : Déclenchement appoint

**Configuration test :**
```javascript
schedules: [
  {
    start: "14:00",  // Heure actuelle +5min
    end: "14:30",
    enabled: true,
    months: [11]     // Mois actuel
  }
]
triggerThreshold: 100  // Toujours déclencher
```

**Procédure :**
1. Attendre 14:00
2. Observer activation automatique
3. Vérifier ballon avec plus gros déficit activé

### Test 20 : Fin plage horaire appoint

**Procédure :**
1. Appoint actif
2. Attendre fin de plage
3. Observer arrêt

**Résultat attendu :**
```
Fin de plage horaire appoint
Arrêt chauffe: Ballon X
```

---

## ⚡ Tests électriques (AVEC PRÉCAUTIONS)

### Test 21 : Mesure consommation

**Matériel :**
- Pince ampèremétrique
- Multimètre

**Procédure :**
1. Mesurer courant résistance ballon
2. Vérifier puissance (P = U × I)
3. Comparer avec données Shelly 1PM

**Valeurs attendues :**
- 2400W @ 230V = 10.4A
- Précision Shelly 1PM : ±1-2%

### Test 22 : Vérification sécurités

**À vérifier :**
- [ ] Disjoncteur adapté (16A min)
- [ ] Groupe de sécurité ballon fonctionnel
- [ ] Thermostat de sécurité OK
- [ ] Pas de surchauffe (< 65°C)
- [ ] Câblage correct et serré

---

## 📅 Tests longue durée

### Test 23 : Stabilité 24h

**Procédure :**
1. Laisser tourner 24h
2. Observer logs
3. Vérifier reset quotas minuit
4. Vérifier pas de crash/reboot

### Test 24 : Stabilité 1 semaine

**Procédure :**
1. Laisser en production 1 semaine
2. Noter anomalies
3. Vérifier températures ballons
4. Ajuster paramètres si besoin

---

## 🎯 Checklist tests complets

### Tests de base (obligatoires)
- [ ] Test 1 : i4 DC fonctionnel
- [ ] Test 2 : Contrôleur standard
- [ ] Test 4 : Communication i4 ↔ contrôleur
- [ ] Test 5 : Contrôleur ↔ 1PM
- [ ] Test 6 : Chaîne complète
- [ ] Test 22 : Sécurités électriques

### Tests avancés (recommandés)
- [ ] Test 3 : Contrôleur avancé + quotas
- [ ] Test 10 : Rotation ballons
- [ ] Test 12 : Sauvegarde/restauration
- [ ] Test 14 : Gestion erreurs
- [ ] Test 19 : Mode appoint
- [ ] Test 23 : Stabilité 24h

### Tests optionnels (pour optimisation)
- [ ] Test 7-9 : Timings précis
- [ ] Test 11 : Priorités
- [ ] Test 13 : Reset quotas
- [ ] Test 17-18 : Monitoring
- [ ] Test 21 : Mesures électriques
- [ ] Test 24 : Stabilité 1 semaine

---

## 📝 Journal de tests

### Template de rapport

```markdown
## Test X : [Nom du test]
**Date** : JJ/MM/AAAA HH:MM
**Durée** : X minutes
**Configuration** : [Détails]

### Résultat
- [ ] ✅ Réussi
- [ ] ⚠️ Réussi avec remarques
- [ ] ❌ Échec

### Observations
[Description détaillée]

### Problèmes rencontrés
[Si applicable]

### Actions correctives
[Si nécessaire]
```

---

## 🔧 Configuration de test recommandée

### Pour tests rapides (développement)
```javascript
// i4 DC
activationDelay: 5  // 5 secondes

// Contrôleur
minExcessTime: 10  // 10 secondes
cycleHeatDuration: 60  // 1 minute
debug: true

// Version avancée
schedules: [
  {
    start: "maintenant+5min",
    end: "maintenant+10min"
  }
]
```

### Pour tests réels (pré-production)
```javascript
// i4 DC
activationDelay: 60  // 1 minute

// Contrôleur
minExcessTime: 120  // 2 minutes
cycleHeatDuration: 10 * 60  // 10 minutes (au lieu de 2h)
debug: true

// Version avancée
minDailyHours: 0.5  // 30 minutes (test)
```

### Pour production
```javascript
// Valeurs par défaut du README
activationDelay: 60
minExcessTime: 120
cycleHeatDuration: 2 * 60 * 60  // 2 heures
minDailyHours: 2
debug: false  // Désactiver après validation
```

---

**Bon courage pour les tests !** 🧪🔬

N'oublie pas :
- ⚠️ Toujours couper le courant avant manipulation électrique
- 📝 Noter tous les résultats
- 🔄 Tester plusieurs fois les cas critiques
- 🛡️ Vérifier les sécurités en priorité
