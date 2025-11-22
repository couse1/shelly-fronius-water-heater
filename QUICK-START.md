# 🚀 Guide d'installation rapide

## ⚡ Installation en 15 minutes

### 1️⃣ Préparer le matériel (5 min)

**Matériel nécessaire :**
- [ ] 1x Shelly Plus i4 DC
- [ ] Nx Shelly 1PM (un par ballon)
- [ ] Câbles pour connecter Fronius → i4 DC

**Informations à noter :**
```
IP Fronius : _________________
IP i4 DC : _________________
IP Contrôleur : _________________
IP Ballon 1 : _________________
IP Ballon 2 : _________________
IP Ballon 3 : _________________
```

---

### 2️⃣ Câblage physique (5 min)

**Fronius → i4 DC :**
```
Fronius Relais OUT (+) → i4 DC Input 0 (+)
Fronius GND (-)        → i4 DC Input 0 (-)
```

**Shelly 1PM → Résistance ballon :**
```
L (Phase)     → Shelly 1PM [L]
N (Neutre)    → Shelly 1PM [N]
Shelly [SW]   → Résistance [L]
Shelly [O]    → Résistance retour
```

---

### 3️⃣ Configuration Fronius (2 min)

1. Aller dans **Solar.web → Réglages**
2. Configurer sortie relais :
   - Condition : `Production > Consommation + 1000W`
   - Type : Contact sec / NO
3. Sauvegarder

---

### 4️⃣ Configuration i4 DC (3 min)

1. **Accéder à l'interface**
   ```
   http://IP_I4DC
   ```

2. **Activer les scripts**
   - Settings → Scripts → Enable scripting

3. **Créer le script**
   - Nouveau script
   - Nom : `Fronius Monitor`
   - Copier `shelly-i4-monitor.js`
   
4. **CONFIGURER L'IP DU CONTRÔLEUR** (ligne 13) :
   ```javascript
   controllerUrl: "http://192.168.1.100/rpc",  // ← TON IP
   ```

5. **Démarrer** le script

---

### 5️⃣ Configuration Contrôleur (5 min)

1. **Choisir un Shelly** comme contrôleur (peut être un des 1PM)

2. **Activer les scripts** sur ce Shelly

3. **Créer le script contrôleur**
   - Nouveau script
   - Nom : `Water Heater Controller`
   - Copier `shelly-controller.js`

4. **CONFIGURER LES BALLONS** (lignes 15-30) :
   ```javascript
   waterHeaters: [
     {
       name: "Ballon 1",
       ip: "192.168.1.101",  // ← TON IP
       output: 0,
       enabled: true
     },
     {
       name: "Ballon 2",
       ip: "192.168.1.102",  // ← TON IP
       output: 0,
       enabled: true
     }
     // Ajouter tes ballons
   ]
   ```

5. **Démarrer** le script

---

### 6️⃣ Test (2 min)

1. **Vérifier les logs i4 DC**
   ```
   http://IP_I4DC → Scripts → Console
   ```
   Tu devrais voir :
   ```
   [i4-Monitor] === Script i4 Monitor démarré ===
   [i4-Monitor] Monitoring entrée: 0
   ```

2. **Vérifier les logs contrôleur**
   ```
   http://IP_CONTROLLER → Scripts → Console
   ```
   Tu devrais voir :
   ```
   [INFO] === CONTRÔLEUR BALLONS DÉMARRÉ ===
   [INFO] Ballons configurés: 2
   ```

3. **Test manuel Fronius**
   - Déclencher la sortie relais manuellement
   - Observer l'activation du premier ballon
   - Attendre 2h → Le ballon 2 doit prendre le relais

---

## ✅ Checklist de vérification

### Avant de démarrer
- [ ] Tous les Shelly sont connectés au WiFi
- [ ] Toutes les IPs sont réservées dans le routeur
- [ ] Le câblage Fronius → i4 DC est correct
- [ ] Les résistances sont câblées correctement

### Après installation
- [ ] Le i4 DC détecte les changements d'état
- [ ] Le contrôleur reçoit les signaux du i4 DC
- [ ] Le premier ballon s'active lors de l'excédent
- [ ] La rotation séquentielle fonctionne
- [ ] Les ballons s'éteignent si plus d'excédent

---

## 🔧 Configuration rapide selon nombre de ballons

### 2 Ballons
```javascript
waterHeaters: [
  { name: "Ballon 1", ip: "192.168.1.101", output: 0, enabled: true },
  { name: "Ballon 2", ip: "192.168.1.102", output: 0, enabled: true }
],
heatDuration: 2 * 60 * 60  // 2h = 4h total
```

### 3 Ballons
```javascript
waterHeaters: [
  { name: "Ballon 1", ip: "192.168.1.101", output: 0, enabled: true },
  { name: "Ballon 2", ip: "192.168.1.102", output: 0, enabled: true },
  { name: "Ballon 3", ip: "192.168.1.103", output: 0, enabled: true }
],
heatDuration: 2 * 60 * 60  // 2h = 6h total
```

### 4 Ballons
```javascript
waterHeaters: [
  { name: "Ballon 1", ip: "192.168.1.101", output: 0, enabled: true },
  { name: "Ballon 2", ip: "192.168.1.102", output: 0, enabled: true },
  { name: "Ballon 3", ip: "192.168.1.103", output: 0, enabled: true },
  { name: "Ballon 4", ip: "192.168.1.104", output: 0, enabled: true }
],
heatDuration: 1.5 * 60 * 60  // 1h30 = 6h total
```

---

## 🎯 Scénario type d'une journée

```
08h00 : Début production solaire
09h30 : Excédent > 1000W → Signal Fronius ON
09h31 : i4 DC détecte signal (60s de stabilité)
09h32 : Contrôleur active Ballon 1
11h32 : Fin chauffe Ballon 1 → Ballon 2 ON
13h32 : Fin chauffe Ballon 2 → Ballon 3 ON
15h32 : Fin chauffe Ballon 3
16h00 : Baisse production → Signal Fronius OFF
16h01 : Arrêt de tous les ballons
```

---

## 🆘 Problèmes courants

### Le i4 DC ne détecte rien
→ Vérifier câblage et polarité
→ Tester avec multimètre
→ Consulter logs i4 DC

### Les ballons ne s'allument pas
→ Vérifier IPs dans la config
→ Ping les Shelly 1PM
→ Consulter logs contrôleur

### Un seul ballon s'active
→ Vérifier que `heatDuration` n'est pas trop long
→ Vérifier que l'excédent dure assez longtemps

---

## 📱 Commandes utiles

**Vérifier statut Shelly :**
```bash
curl http://IP_SHELLY/rpc/Shelly.GetStatus
```

**Activer manuellement un ballon :**
```bash
curl -X POST http://IP_1PM/rpc/Switch.Set -d '{"id":0,"on":true}'
```

**Consulter logs :**
```
http://IP_SHELLY → Settings → Scripts → Console
```

---

## 📊 Monitoring

**Voir l'état en temps réel :**
1. Ouvrir les logs du contrôleur
2. Le statut s'affiche toutes les 5 minutes
3. Format JSON avec toutes les infos

**Exemple de statut :**
```json
{
  "excess": true,
  "currentHeater": "Ballon 2",
  "uptime": 1800,
  "sequence": [...]
}
```

---

## 🎓 Pour aller plus loin

Consulter **README.md** pour :
- Configuration avancée
- Dépannage détaillé
- Exemples multiples configurations
- Améliorations possibles

Consulter **config-example.js** pour :
- Exemples de configurations
- Calculs de puissance
- Configuration réseau
- Notes importantes

---

## 💡 Conseils

1. **Commencer simple** : 2 ballons pour tester
2. **Observer les logs** pendant quelques jours
3. **Ajuster les durées** selon tes besoins
4. **Désactiver le debug** une fois stable
5. **Documenter ta config** pour maintenance

---

**Temps total d'installation : ~20 minutes**

Bon courage ! 🚀
