# Système de Gestion d'Excédent Solaire - Ballons ECS

Système intelligent pour récupérer l'excédent de production solaire (Fronius) et le router vers des ballons d'eau chaude de manière séquentielle.

## 📦 Versions disponibles

### 🔷 Version Standard (`shelly-controller.js`)
- Chauffe séquentielle (2h par ballon)
- Rotation automatique si excédent continue
- Configuration simple

### 🔶 Version Avancée (`shelly-controller-advanced.js`) ⭐ RECOMMANDÉE
- ✅ **Quota journalier minimum** (2h garanties par ballon)
- ✅ **Chauffe illimitée** si excédent continue
- ✅ **Mode appoint programmable** (heures creuses hiver)
- ✅ Priorités configurables
- ✅ Tracking précis du temps de chauffe
- ✅ Rapport journalier automatique

👉 **Voir [`ADVANCED-FEATURES.md`](ADVANCED-FEATURES.md) pour la documentation complète de la version avancée**

---

## 🎯 Principe de fonctionnement

```
Onduleur Fronius
    ↓ (Sortie logique excédent)
Shelly Plus i4 DC (Monitoring)
    ↓ (Signal HTTP)
Contrôleur Principal (Shelly)
    ↓ (Commandes séquentielles)
Shelly 1PM → Ballon 1 (2h)
Shelly 1PM → Ballon 2 (2h)
Shelly 1PM → Ballon 3 (2h)
... etc
```

### Logique séquentielle

1. **Détection excédent** : Le Fronius active une sortie logique (relais, contact sec, etc.)
2. **Monitoring** : Le Shelly i4 DC capte ce signal et le transmet au contrôleur
3. **Activation** : Le contrôleur active le **premier ballon** pour 2h
4. **Rotation** : Après 2h, passage au **ballon suivant** si excédent toujours présent
5. **Arrêt** : Si plus d'excédent, arrêt immédiat de tous les ballons

## 📦 Matériel requis

- **1x Shelly Plus i4 DC** : Pour capter les sorties logiques du Fronius
- **Nx Shelly 1PM** : Un par ballon d'eau chaude (N = nombre de ballons)
- **1x Onduleur Fronius** avec sorties logiques configurées
- **Réseau local** : Tous les Shelly sur le même réseau

## 🔧 Installation

### Étape 1 : Configuration du Fronius

Configure une **sortie logique** sur ton onduleur Fronius pour signaler l'excédent :

**Fronius Solar.web :**
1. Aller dans **Réglages → Gestion de l'énergie**
2. Configurer une **sortie relais** :
   - Condition : `Production > (Consommation + Seuil)`
   - Exemple : Activer si production > consommation + 1000W
   - Type : Contact sec / Relais NO (Normalement Ouvert)

**Câblage vers Shelly i4 DC :**
```
Fronius Relais OUT → Shelly i4 DC Input 0 (+)
Fronius GND        → Shelly i4 DC Input 0 (-)
```

### Étape 2 : Configuration Shelly i4 DC

1. **Connecter le i4 DC au WiFi**
   - Se connecter au point d'accès Shelly
   - Configurer le WiFi
   - Noter l'adresse IP

2. **Activer les scripts**
   - Aller sur `http://IP_I4DC`
   - Menu **Settings → Scripts**
   - Activer les scripts

3. **Installer le script de monitoring**
   - Créer un nouveau script
   - Copier le contenu de `shelly-i4-monitor.js`
   - **Configurer l'IP du contrôleur** (ligne 13)
   - Sauvegarder et démarrer le script

### Étape 3 : Configuration Contrôleur Principal

**Choisir un Shelly comme contrôleur** (peut être un Shelly 1PM, Plus 1PM, Plus 2PM, etc.) :

1. **Activer les scripts** sur ce Shelly

2. **Installer le script contrôleur**
   - Créer un nouveau script
   - Copier le contenu de `shelly-controller.js`
   - **Configurer la liste des ballons** (lignes 15-30)
   
   ```javascript
   waterHeaters: [
     {
       name: "Ballon Salle de Bain",
       ip: "192.168.1.101",  // IP du Shelly 1PM
       output: 0,
       enabled: true
     },
     {
       name: "Ballon Cuisine",
       ip: "192.168.1.102",
       output: 0,
       enabled: true
     }
     // Ajouter autant de ballons que nécessaire
   ]
   ```

3. **Sauvegarder et démarrer** le script

### Étape 4 : Configuration des Shelly 1PM (Ballons)

Pour **chaque Shelly 1PM** contrôlant un ballon :

1. **Connecter au WiFi** et noter l'IP
2. **Câblage** :
   ```
   L (Phase)  → Shelly 1PM L
   N (Neutre) → Shelly 1PM N
   
   Shelly SW → Résistance ballon L
   Shelly O  → Résistance ballon retour
   ```
3. **Configuration** :
   - Type de switch : **Momentary** ou **Toggle** (selon préférence)
   - Désactiver le contrôle par bouton physique (optionnel)

### Étape 5 : Test du système

1. **Vérifier les logs du i4 DC**
   ```
   http://IP_I4DC → Scripts → Logs
   ```
   Vérifier que l'entrée 0 est bien monitorée

2. **Vérifier les logs du contrôleur**
   ```
   http://IP_CONTROLLER → Scripts → Logs
   ```
   Tu devrais voir :
   ```
   [INFO] === CONTRÔLEUR BALLONS DÉMARRÉ ===
   [INFO] Ballons configurés: 3
   [INFO] Durée chauffe: 2h
   ```

3. **Test manuel**
   - Déclencher la sortie Fronius manuellement
   - Observer l'activation séquentielle des ballons
   - Vérifier dans les logs

## ⚙️ Configuration avancée

### Modifier la durée de chauffe

Dans `shelly-controller.js` :
```javascript
heatDuration: 2 * 60 * 60,  // 2 heures (en secondes)
```

Exemples :
- 1h30 : `1.5 * 60 * 60`
- 3h : `3 * 60 * 60`
- 45min : `45 * 60`

### Modifier le délai d'activation

Dans `shelly-i4-monitor.js` :
```javascript
activationDelay: 60,  // 60 secondes de stabilité
```

Dans `shelly-controller.js` :
```javascript
minExcessTime: 120,  // 120 secondes minimum
```

### Désactiver temporairement un ballon

Dans `shelly-controller.js` :
```javascript
{
  name: "Ballon 2",
  ip: "192.168.1.102",
  output: 0,
  enabled: false  // ← Mettre à false
}
```

### Changer l'ordre de priorité

L'ordre dans la liste `waterHeaters` détermine la priorité :
- Le premier de la liste sera activé en premier
- Ensuite rotation séquentielle

## 📊 Monitoring et debug

### Activer le mode debug

Dans les deux scripts :
```javascript
debug: true  // Logs détaillés
```

### Consulter les logs en temps réel

**Via interface web :**
```
http://IP_SHELLY → Settings → Scripts → Console
```

**Via API :**
```bash
curl http://IP_SHELLY/rpc/Script.GetCode?id=1
```

### Statut du système

Le contrôleur affiche automatiquement son statut toutes les 5 minutes :
```json
{
  "excess": true,
  "currentHeater": "Ballon 1",
  "uptime": 3600,
  "sequence": [...]
}
```

## 🔄 Architecture alternative : Node-RED

Si tu préfères utiliser Node-RED au lieu d'un Shelly comme contrôleur, je peux te créer un flux Node-RED qui fait la même chose.

Avantages Node-RED :
- Interface graphique plus complète
- Dashboard web intégré
- Plus facile à déboguer
- Historique et graphiques

## 🛠️ Dépannage

### Le i4 DC ne détecte pas le signal Fronius

- Vérifier le câblage (polarité +/-)
- Vérifier que le relais Fronius est bien configuré
- Tester manuellement avec un multimètre
- Consulter les logs du i4 DC

### Les Shelly 1PM ne répondent pas

- Vérifier que les IP sont correctes
- Ping les Shelly depuis le réseau
- Vérifier que les Shelly sont bien en mode Switch (pas en mode détached)
- Consulter les logs du contrôleur

### Les ballons ne s'activent pas séquentiellement

- Vérifier `heatDuration` dans la config
- Consulter les logs du contrôleur
- Vérifier que `enabled: true` pour chaque ballon
- Redémarrer le script contrôleur

### Problème de timing

- Ajuster `activationDelay` (i4 DC)
- Ajuster `minExcessTime` (contrôleur)
- Vérifier que l'excédent est stable assez longtemps

## 📈 Améliorations possibles

### Version avancée

- **Priorisation dynamique** : Selon température des ballons
- **Intégration capteurs** : Thermistances pour éviter surchauffe
- **Historique** : Base de données des activations
- **Dashboard** : Visualisation web
- **Prédiction** : Anticipation basée sur météo
- **Multi-sources** : Combiner plusieurs sources (solaire + éolien)

### Intégrations

- **Home Assistant** : Carte de contrôle
- **Grafana** : Visualisation données
- **InfluxDB** : Historique long terme
- **Telegram Bot** : Notifications

## 📝 Schéma de principe

```
┌─────────────────────┐
│  Onduleur Fronius   │
│  (Sortie logique)   │
└──────────┬──────────┘
           │ Signal excédent
           ↓
┌─────────────────────┐
│ Shelly Plus i4 DC   │
│   (Monitoring)      │
└──────────┬──────────┘
           │ HTTP POST
           ↓
┌─────────────────────┐
│    Contrôleur       │
│  (Shelly Script)    │
└─────┬───┬───┬───────┘
      │   │   │
      ↓   ↓   ↓
    ┌───┬───┬───┐
    │1PM│1PM│1PM│
    └─┬─┴─┬─┴─┬─┘
      ↓   ↓   ↓
    ┌───┬───┬───┐
    │ECS│ECS│ECS│
    │ 1 │ 2 │ 3 │
    └───┴───┴───┘
```

## 🌡️ Exemple de configuration complète

### 3 ballons de 200L

```javascript
// Contrôleur
waterHeaters: [
  {
    name: "Ballon Étage",
    ip: "192.168.1.101",
    output: 0,
    enabled: true
  },
  {
    name: "Ballon RDC",
    ip: "192.168.1.102",
    output: 0,
    enabled: true
  },
  {
    name: "Ballon Garage",
    ip: "192.168.1.103",
    output: 0,
    enabled: true
  }
],
heatDuration: 2 * 60 * 60  // 2h par ballon = 6h total
```

**Scénario typique** (journée ensoleillée) :
- 10h00 : Excédent détecté → Ballon Étage ON
- 12h00 : Fin chauffe Ballon Étage → Ballon RDC ON
- 14h00 : Fin chauffe Ballon RDC → Ballon Garage ON
- 16h00 : Fin chauffe Ballon Garage
- 16h30 : Excédent encore présent → Ballon Étage ON (rotation)

## 📄 Fichiers du projet

### Scripts principaux
- `shelly-i4-monitor.js` : Script pour Shelly i4 DC (monitoring Fronius)
- `shelly-controller.js` : Script contrôleur standard (gestion séquentielle)
- `shelly-controller-advanced.js` : ⭐ Script contrôleur avancé (quotas + appoint)

### Documentation
- `README.md` : Cette documentation (vue d'ensemble)
- `ADVANCED-FEATURES.md` : Documentation version avancée (quotas, appoint)
- `QUICK-START.md` : Guide d'installation rapide (15 minutes)
- `SECURITE-CHECKLIST.md` : Checklist sécurité et pré-installation
- `SCHEMA.txt` : Schémas ASCII complets du système
- `config-example.js` : Exemples de configurations multiples

## 🤝 Support

Pour toute question ou amélioration :
- Consulter les logs des scripts
- Vérifier la configuration réseau
- Tester manuellement chaque composant

---

**Note** : Ce système est conçu pour être flexible et s'adapter à différentes configurations. N'hésite pas à ajuster les paramètres selon tes besoins spécifiques.
![GitHub](https://img.shields.io/github/license/couse1/shelly-fronius-water-heater)
![GitHub stars](https://img.shields.io/github/stars/couse1/shelly-fronius-water-heater)
