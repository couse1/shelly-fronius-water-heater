# ⚠️ Sécurité et Checklist Pré-Installation

## 🔴 AVERTISSEMENTS IMPORTANTS

### ⚡ Électricité 230V

**DANGER DE MORT - TENSION DANGEREUSE**

- ⚠️ **Couper le disjoncteur** avant toute intervention
- ⚠️ **Vérifier absence de tension** avec un testeur
- ⚠️ **Ne jamais travailler sous tension**
- ⚠️ **Respecter les normes NF C 15-100**
- ⚠️ Si tu n'es pas qualifié, **faire appel à un électricien**

### 🔥 Risques thermiques

- ⚠️ Les résistances peuvent atteindre **plusieurs centaines de degrés**
- ⚠️ Risque de brûlures lors de la maintenance
- ⚠️ Attendre refroidissement complet avant intervention
- ⚠️ Installer des **thermostats de sécurité** sur les ballons

### 💧 Risques hydrauliques

- ⚠️ Pression dans les ballons (jusqu'à 7 bars)
- ⚠️ Risque d'explosion si surchauffe sans groupe de sécurité
- ⚠️ **Groupe de sécurité obligatoire** sur chaque ballon
- ⚠️ Vérifier régulièrement le bon fonctionnement

---

## ✅ CHECKLIST AVANT INSTALLATION

### 📋 Matériel requis

#### Shelly
- [ ] 1x Shelly Plus i4 DC
- [ ] Nx Shelly 1PM (Gen2) - un par ballon
- [ ] Tous les Shelly sont à jour (firmware récent)
- [ ] Câbles appropriés pour connexions

#### Électrique
- [ ] Disjoncteurs dédiés 16A (ou 20A selon puissance)
- [ ] Câbles 2.5mm² minimum
- [ ] Contacteurs si puissance > 3500W
- [ ] Boîtiers de protection IP appropriés
- [ ] Dominos de raccordement
- [ ] Gaine ICTA si encastré

#### Ballons
- [ ] Groupes de sécurité fonctionnels
- [ ] Thermostats de sécurité présents
- [ ] Ballons aux normes CE
- [ ] État des résistances vérifié

#### Réseau
- [ ] Routeur WiFi accessible
- [ ] Signal WiFi suffisant partout
- [ ] IPs réservées configurées
- [ ] Accès internet (pour config initiale)

---

## 🔧 CHECKLIST INSTALLATION ÉLECTRIQUE

### Étape 1 : Préparation
- [ ] Couper le disjoncteur général
- [ ] Vérifier absence de tension (VAT)
- [ ] Préparer l'outillage nécessaire
- [ ] Préparer les étiquettes de repérage

### Étape 2 : Câblage Shelly 1PM
Pour chaque ballon :
- [ ] Vérifier que le Shelly supporte la puissance (max 3680W @ 16A)
- [ ] Câbler L (Phase) sur borne L
- [ ] Câbler N (Neutre) sur borne N
- [ ] Câbler SW vers résistance
- [ ] Câbler O en retour
- [ ] Vérifier serrage des bornes
- [ ] Identifier chaque câble (étiquettes)

### Étape 3 : Câblage i4 DC
- [ ] Repérer sortie relais Fronius
- [ ] Vérifier tension (< 36V DC)
- [ ] Câbler + du Fronius sur Input 0 (+)
- [ ] Câbler - du Fronius sur Input 0 (-)
- [ ] Vérifier polarité
- [ ] Isoler les connexions

### Étape 4 : Protection
- [ ] Disjoncteur 16A (ou adapté) par ballon
- [ ] Étiquetage du tableau électrique
- [ ] Boîtier de protection pour chaque Shelly
- [ ] Protection contre projections d'eau (IP44 min)

### Étape 5 : Vérifications finales
- [ ] Toutes les connexions sont serrées
- [ ] Pas de câble dénudé visible
- [ ] Repérage clair de chaque circuit
- [ ] Boîtiers correctement fermés
- [ ] Tableau électrique propre et organisé

---

## 📡 CHECKLIST CONFIGURATION RÉSEAU

### WiFi
- [ ] SSID et mot de passe notés
- [ ] Signal fort partout (> -70 dBm)
- [ ] Pas de coupures WiFi fréquentes
- [ ] Bande 2.4GHz disponible (Shelly ne supporte pas 5GHz)

### IPs et Réseau
- [ ] Plage d'IPs disponible (ex: .90 à .110)
- [ ] Réservation DHCP configurée dans le routeur
- [ ] Ping possible entre tous les appareils
- [ ] Pare-feu configuré si nécessaire
- [ ] Port 80 (HTTP) accessible entre Shelly

### Liste des IPs
Remplir avant installation :
```
i4 DC :        192.168.1.___
Contrôleur :   192.168.1.___
Ballon 1 :     192.168.1.___
Ballon 2 :     192.168.1.___
Ballon 3 :     192.168.1.___
Ballon 4 :     192.168.1.___
```

---

## ⚙️ CHECKLIST CONFIGURATION FRONIUS

### Accès à l'onduleur
- [ ] Accès à Solar.web ou interface locale
- [ ] Login/mot de passe connus
- [ ] Droits d'administration

### Configuration sortie relais
- [ ] Sortie relais disponible sur le modèle
- [ ] Type de sortie : Contact sec / NO (Normalement Ouvert)
- [ ] Condition configurée : Production > Consommation + Seuil
- [ ] Seuil approprié (ex: 1000W)
- [ ] Test manuel de la sortie effectué

### Câblage Fronius
- [ ] Sorties relais repérées
- [ ] Tension vérifiée (< 36V DC)
- [ ] Câbles adaptés à la distance
- [ ] Protection contre court-circuit

---

## 💻 CHECKLIST CONFIGURATION SHELLY

### Pour chaque Shelly
- [ ] Connexion au WiFi réussie
- [ ] IP fixe assignée
- [ ] Accessible via navigateur
- [ ] Firmware à jour
- [ ] Scripts activés (Settings → Scripts)
- [ ] Mode cloud désactivé (optionnel, pour plus de sécurité)

### Configuration i4 DC
- [ ] Script `shelly-i4-monitor.js` copié
- [ ] IP du contrôleur configurée (ligne 13)
- [ ] Script démarré sans erreur
- [ ] Logs visibles dans Console
- [ ] Test avec signal manuel OK

### Configuration Contrôleur
- [ ] Script `shelly-controller.js` copié
- [ ] Liste des ballons configurée (IPs correctes)
- [ ] Durée de chauffe adaptée
- [ ] Script démarré sans erreur
- [ ] Logs visibles dans Console

### Configuration Shelly 1PM
Pour chaque ballon :
- [ ] Type de switch : Toggle
- [ ] État par défaut : OFF
- [ ] Power monitoring activé
- [ ] Seuil de puissance configuré (optionnel)
- [ ] Nom descriptif donné

---

## 🧪 CHECKLIST TESTS

### Tests préliminaires (sans charge)
- [ ] Ping de tous les Shelly réussi
- [ ] Scripts démarrés sur i4 DC et contrôleur
- [ ] Logs sans erreur
- [ ] Communication i4 DC ↔ Contrôleur OK
- [ ] Communication Contrôleur ↔ 1PM OK

### Tests avec charge (ballons)
- [ ] Test manuel activation 1 ballon
- [ ] Consommation affichée correctement sur 1PM
- [ ] Arrêt manuel fonctionne
- [ ] Répéter pour chaque ballon

### Tests avec Fronius
- [ ] Simulation excédent (déclenchement manuel)
- [ ] i4 DC détecte le signal
- [ ] Contrôleur reçoit le signal
- [ ] Ballon 1 s'active après délai
- [ ] Rotation vers ballon 2 après 2h (ou test réduit)
- [ ] Arrêt si signal Fronius OFF

### Tests de sécurité
- [ ] Thermostats de sécurité fonctionnels
- [ ] Groupes de sécurité OK (purge)
- [ ] Disjoncteurs adaptés
- [ ] Pas de surchauffe
- [ ] Pas de fuite d'eau

---

## 📊 CHECKLIST MONITORING

### Première semaine
- [ ] Consulter les logs quotidiennement
- [ ] Vérifier les températures des ballons
- [ ] Noter les heures d'activation
- [ ] Vérifier la consommation électrique
- [ ] Ajuster les paramètres si besoin

### Premier mois
- [ ] Analyser l'historique d'activation
- [ ] Optimiser les durées de chauffe
- [ ] Vérifier l'usure des équipements
- [ ] Nettoyer les logs (si trop verbeux)
- [ ] Documenter les anomalies

---

## 🔒 CHECKLIST SÉCURITÉ SYSTÈME

### Réseau
- [ ] Mot de passe WiFi fort
- [ ] Accès Shelly protégés par mot de passe
- [ ] Pas d'accès depuis internet (sauf si VPN)
- [ ] Logs régulièrement consultés
- [ ] Mises à jour firmware appliquées

### Électrique
- [ ] Contrôle annuel par professionnel
- [ ] Vérification des serrages
- [ ] État des câbles vérifié
- [ ] Boîtiers en bon état
- [ ] Disjoncteurs testés

### Hydraulique
- [ ] Groupe de sécurité purgé mensuellement
- [ ] Pas de fuite
- [ ] Pression correcte
- [ ] Température max respectée (< 65°C)

---

## 📝 DOCUMENTATION À CONSERVER

### Documents techniques
- [ ] Schémas électriques complets
- [ ] Liste des IPs et noms des Shelly
- [ ] Configuration Fronius (captures d'écran)
- [ ] Configuration scripts (backup)
- [ ] Notices des équipements

### Historique
- [ ] Date d'installation
- [ ] Dates des modifications
- [ ] Historique des pannes/problèmes
- [ ] Interventions de maintenance
- [ ] Consommations mensuelles

---

## 🚨 PROCÉDURE D'URGENCE

### En cas de problème électrique
1. **Couper le disjoncteur général**
2. Vérifier absence de tension
3. Identifier la source du problème
4. Ne PAS réarmer si odeur de brûlé
5. Appeler un électricien si nécessaire

### En cas de fuite d'eau
1. **Couper l'arrivée d'eau**
2. Couper l'électricité des ballons
3. Purger le circuit si nécessaire
4. Identifier et réparer la fuite
5. Vérifier l'étanchéité avant remise en service

### En cas de surchauffe
1. **Couper l'alimentation du ballon**
2. Laisser refroidir
3. Vérifier le thermostat
4. Vérifier le groupe de sécurité
5. Ne PAS réactiver si problème non résolu

---

## 📞 CONTACTS UTILES

À remplir avant installation :
```
Électricien :         _______________________
Plombier :            _______________________
Support Shelly :      support.shelly.cloud
Support Victron :     www.victronenergy.com/support
Service d'urgence :   _____ (pompiers: 18, SAMU: 15)
```

---

## ✍️ SIGNATURE ET RESPONSABILITÉ

**Je déclare avoir :**
- [ ] Lu et compris tous les avertissements de sécurité
- [ ] Vérifié que l'installation respecte les normes
- [ ] Testé tous les équipements
- [ ] Conservé la documentation
- [ ] Informé les utilisateurs des risques

**Date d'installation :** ____ / ____ / ________

**Installateur :** _____________________________

**Signature :**


---

## ⚖️ DISCLAIMER

Ce système est fourni "tel quel" sans garantie. L'installateur et l'utilisateur sont responsables de :
- La conformité aux normes locales
- La sécurité de l'installation
- La maintenance régulière
- Les dommages éventuels

En cas de doute, **consulter un professionnel qualifié**.

---

**Gardez ce document avec la documentation de votre installation.**
