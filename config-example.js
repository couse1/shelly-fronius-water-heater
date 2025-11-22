/**
 * FICHIER D'EXEMPLE DE CONFIGURATION
 * 
 * Copier cette configuration dans les scripts Shelly et adapter selon ton installation
 */

// ============================================================
// CONFIGURATION i4 DC (shelly-i4-monitor.js)
// ============================================================

let CONFIG_I4 = {
  // IP ou hostname du contrôleur principal
  // Peut être un autre Shelly ou un serveur Node-RED
  controllerUrl: "http://192.168.1.100/rpc",  // ← À MODIFIER
  
  // Numéro d'entrée du i4 DC connectée au Fronius
  // 0, 1, 2 ou 3
  excessInput: 0,
  
  // Temps de stabilisation avant envoi signal (secondes)
  // Évite les faux positifs
  activationDelay: 60,  // 1 minute
  
  // Mode debug (logs détaillés)
  debug: true
};

// ============================================================
// CONFIGURATION CONTRÔLEUR (shelly-controller.js)
// ============================================================

let CONFIG_CONTROLLER = {
  // Liste des ballons d'eau chaude
  // Ordre = priorité (le premier sera chauffé en premier)
  waterHeaters: [
    {
      name: "Ballon 1 - Étage",      // Nom descriptif
      ip: "192.168.1.101",           // ← IP du Shelly 1PM
      output: 0,                     // ID du switch (généralement 0)
      enabled: true                  // Actif ou non
    },
    {
      name: "Ballon 2 - RDC",
      ip: "192.168.1.102",           // ← À MODIFIER
      output: 0,
      enabled: true
    },
    {
      name: "Ballon 3 - Garage",
      ip: "192.168.1.103",           // ← À MODIFIER
      output: 0,
      enabled: true
    }
    // Ajouter d'autres ballons si besoin
  ],
  
  // Durée de chauffe par ballon (en secondes)
  // 2 heures = 7200 secondes
  heatDuration: 2 * 60 * 60,
  
  // Temps minimum d'excédent avant activation (secondes)
  // Sécurité pour éviter activation sur courtes périodes
  minExcessTime: 120,  // 2 minutes
  
  // Mode debug
  debug: true,
  
  // Sauvegarde de l'état dans KVS (reprend après redémarrage)
  saveState: true
};

// ============================================================
// EXEMPLES DE CONFIGURATIONS SELON TES BESOINS
// ============================================================

// --- EXEMPLE 1 : 2 ballons de 300L ---
let EXEMPLE_2_BALLONS = {
  waterHeaters: [
    {
      name: "Ballon Principal",
      ip: "192.168.1.101",
      output: 0,
      enabled: true
    },
    {
      name: "Ballon Secondaire",
      ip: "192.168.1.102",
      output: 0,
      enabled: true
    }
  ],
  heatDuration: 2.5 * 60 * 60,  // 2h30 par ballon (300L)
  minExcessTime: 180,  // 3 minutes
  debug: true,
  saveState: true
};

// --- EXEMPLE 2 : 4 ballons de 150L ---
let EXEMPLE_4_BALLONS = {
  waterHeaters: [
    {
      name: "Ballon Salle de Bain Haut",
      ip: "192.168.1.101",
      output: 0,
      enabled: true
    },
    {
      name: "Ballon Salle de Bain Bas",
      ip: "192.168.1.102",
      output: 0,
      enabled: true
    },
    {
      name: "Ballon Cuisine",
      ip: "192.168.1.103",
      output: 0,
      enabled: true
    },
    {
      name: "Ballon Buanderie",
      ip: "192.168.1.104",
      output: 0,
      enabled: true
    }
  ],
  heatDuration: 1.5 * 60 * 60,  // 1h30 par ballon (150L)
  minExcessTime: 120,
  debug: true,
  saveState: true
};

// --- EXEMPLE 3 : Ballon prioritaire + ballons secondaires ---
let EXEMPLE_PRIORITE = {
  waterHeaters: [
    {
      name: "Ballon PRIORITAIRE Maison",
      ip: "192.168.1.101",
      output: 0,
      enabled: true  // Toujours chauffé en premier
    },
    {
      name: "Ballon SECONDAIRE Annexe",
      ip: "192.168.1.102",
      output: 0,
      enabled: true  // Chauffé après si excédent continue
    },
    {
      name: "Ballon OPTIONNEL Garage",
      ip: "192.168.1.103",
      output: 0,
      enabled: false  // Désactivé par défaut (activer manuellement)
    }
  ],
  heatDuration: 2 * 60 * 60,
  minExcessTime: 180,  // 3 minutes de sécurité
  debug: true,
  saveState: true
};

// --- EXEMPLE 4 : Configuration été vs hiver ---

// ÉTÉ : Plus d'excédent solaire, tous les ballons actifs
let CONFIG_ETE = {
  waterHeaters: [
    { name: "Ballon 1", ip: "192.168.1.101", output: 0, enabled: true },
    { name: "Ballon 2", ip: "192.168.1.102", output: 0, enabled: true },
    { name: "Ballon 3", ip: "192.168.1.103", output: 0, enabled: true },
    { name: "Ballon 4", ip: "192.168.1.104", output: 0, enabled: true }
  ],
  heatDuration: 2 * 60 * 60,
  minExcessTime: 120,
  debug: false,  // Moins de logs en production
  saveState: true
};

// HIVER : Moins d'excédent, seulement ballons principaux
let CONFIG_HIVER = {
  waterHeaters: [
    { name: "Ballon 1", ip: "192.168.1.101", output: 0, enabled: true },
    { name: "Ballon 2", ip: "192.168.1.102", output: 0, enabled: true },
    { name: "Ballon 3", ip: "192.168.1.103", output: 0, enabled: false },  // Désactivé
    { name: "Ballon 4", ip: "192.168.1.104", output: 0, enabled: false }   // Désactivé
  ],
  heatDuration: 2.5 * 60 * 60,  // Un peu plus long
  minExcessTime: 300,  // 5 minutes (plus prudent)
  debug: false,
  saveState: true
};

// ============================================================
// GUIDE DE CONFIGURATION SELON PUISSANCE RÉSISTANCES
// ============================================================

/*
Puissance résistance    | Temps de chauffe recommandé (200L)
------------------------|------------------------------------
1500W (6.5A @ 230V)    | 3 heures
2000W (8.7A @ 230V)    | 2h30
2400W (10.4A @ 230V)   | 2 heures
3000W (13A @ 230V)     | 1h30

Note : Ces durées sont approximatives et dépendent de :
- Volume du ballon
- Température initiale de l'eau
- Isolation du ballon
- Température extérieure souhaitée
*/

// ============================================================
// CONFIGURATION RÉSEAU
// ============================================================

let NETWORK_CONFIG = {
  // IPs recommandées (réserver dans ton routeur)
  i4_dc_ip: "192.168.1.90",
  controller_ip: "192.168.1.100",
  heater_1_ip: "192.168.1.101",
  heater_2_ip: "192.168.1.102",
  heater_3_ip: "192.168.1.103",
  heater_4_ip: "192.168.1.104"
  
  // Conseil : Utiliser des IPs fixes pour éviter les problèmes
  // Configuration dans ton routeur : DHCP reservation
};

// ============================================================
// NOTES IMPORTANTES
// ============================================================

/*
1. SÉCURITÉ ÉLECTRIQUE
   - Vérifier que le Shelly 1PM supporte la puissance de la résistance
   - Max 16A par Shelly 1PM (3680W @ 230V)
   - Utiliser un contacteur externe si puissance > 3500W

2. FRONIUS
   - Configurer correctement le seuil d'excédent (ex: +1000W)
   - Tester la sortie relais manuellement avant installation

3. CÂBLAGE i4 DC
   - Respecter la polarité +/-
   - Tension max 36V DC
   - Peut aussi fonctionner en AC (vérifier doc Shelly)

4. MAINTENANCE
   - Vérifier les logs régulièrement
   - Tester manuellement chaque ballon
   - Adapter les durées selon les saisons

5. OPTIMISATION
   - Commencer avec des durées courtes et ajuster
   - Observer la consommation réelle via Shelly PM
   - Utiliser le mode debug pour comprendre le comportement
*/

// ============================================================
// AIDE AU DÉPANNAGE
// ============================================================

/*
PROBLÈME : Les ballons ne s'activent jamais
→ Vérifier que le Fronius envoie bien le signal
→ Consulter les logs du i4 DC
→ Vérifier l'IP du contrôleur dans CONFIG_I4

PROBLÈME : Un seul ballon s'active
→ Vérifier que heatDuration n'est pas trop long
→ Vérifier que l'excédent dure assez longtemps
→ Consulter les logs du contrôleur

PROBLÈME : Activation trop fréquente
→ Augmenter activationDelay (i4 DC)
→ Augmenter minExcessTime (contrôleur)
→ Ajuster le seuil dans Fronius

PROBLÈME : Shelly 1PM ne répond pas
→ Vérifier l'IP (ping)
→ Vérifier que l'API RPC est activée
→ Vérifier le firmware (v1.0.0+ pour Gen2)
*/

// ============================================================
// FIN DE LA CONFIGURATION
// ============================================================
