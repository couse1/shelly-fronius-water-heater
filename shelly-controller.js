/**
 * Script Contrôleur Principal - Gestion séquentielle des ballons d'eau chaude
 * À installer sur un Shelly Plus (1PM, 2PM, ou autre) qui servira de hub
 * 
 * Fonctionnalités :
 * - Activation séquentielle des ballons (2h par ballon)
 * - Gestion de N ballons configurables
 * - Rotation automatique
 * - Arrêt si plus d'excédent
 */

// ========== CONFIGURATION ==========
let CONFIG = {
  // Liste des ballons (Shelly 1PM)
  waterHeaters: [
    {
      name: "Ballon 1",
      ip: "192.168.1.101",
      output: 0,  // Switch ID sur le Shelly 1PM
      enabled: true
    },
    {
      name: "Ballon 2",
      ip: "192.168.1.102",
      output: 0,
      enabled: true
    },
    {
      name: "Ballon 3",
      ip: "192.168.1.103",
      output: 0,
      enabled: true
    }
    // Ajouter autant de ballons que nécessaire
  ],
  
  // Durée de chauffe par ballon (en secondes)
  heatDuration: 2 * 60 * 60,  // 2 heures = 7200 secondes
  
  // Temps minimum d'excédent avant activation (secondes)
  minExcessTime: 120,  // 2 minutes
  
  // Mode debug
  debug: true,
  
  // Sauvegarde de l'état
  saveState: true
};

// ========== VARIABLES D'ÉTAT ==========
let STATE = {
  excessActive: false,
  currentHeaterIndex: -1,  // Index du ballon actif (-1 = aucun)
  heatingTimer: null,
  excessTimer: null,
  startTime: null,
  sequence: []  // Historique de séquence
};

// ========== FONCTIONS UTILITAIRES ==========

/**
 * Log avec horodatage
 */
function log(message, level) {
  level = level || "INFO";
  let timestamp = new Date().toISOString();
  print("[" + timestamp + "] [" + level + "] " + message);
}

function debugLog(message) {
  if (CONFIG.debug) {
    log(message, "DEBUG");
  }
}

/**
 * Sauvegarder l'état dans KVS (Key-Value Store)
 */
function saveState() {
  if (CONFIG.saveState) {
    Shelly.call("KVS.Set", {
      key: "heater_state",
      value: JSON.stringify(STATE)
    });
    debugLog("État sauvegardé");
  }
}

/**
 * Charger l'état depuis KVS
 */
function loadState() {
  if (CONFIG.saveState) {
    Shelly.call("KVS.Get", { key: "heater_state" }, function(result) {
      if (result && result.value) {
        try {
          let savedState = JSON.parse(result.value);
          // Restaurer uniquement certaines propriétés
          STATE.currentHeaterIndex = savedState.currentHeaterIndex || -1;
          STATE.sequence = savedState.sequence || [];
          log("État restauré depuis KVS");
        } catch (e) {
          log("Erreur chargement état: " + e, "ERROR");
        }
      }
    });
  }
}

/**
 * Obtenir le prochain ballon à activer
 */
function getNextHeater() {
  let enabledHeaters = [];
  for (let i = 0; i < CONFIG.waterHeaters.length; i++) {
    if (CONFIG.waterHeaters[i].enabled) {
      enabledHeaters.push(i);
    }
  }
  
  if (enabledHeaters.length === 0) {
    return -1;
  }
  
  // Si aucun ballon actif, prendre le premier
  if (STATE.currentHeaterIndex === -1) {
    return enabledHeaters[0];
  }
  
  // Trouver le prochain dans la liste
  let currentPos = enabledHeaters.indexOf(STATE.currentHeaterIndex);
  if (currentPos === -1 || currentPos >= enabledHeaters.length - 1) {
    // Revenir au début (rotation)
    return enabledHeaters[0];
  }
  
  return enabledHeaters[currentPos + 1];
}

/**
 * Contrôler un Shelly 1PM (ON/OFF)
 */
function controlHeater(heaterIndex, state, callback) {
  if (heaterIndex < 0 || heaterIndex >= CONFIG.waterHeaters.length) {
    debugLog("Index ballon invalide: " + heaterIndex);
    return;
  }
  
  let heater = CONFIG.waterHeaters[heaterIndex];
  let url = "http://" + heater.ip + "/rpc/Switch.Set";
  
  log("Contrôle " + heater.name + " -> " + (state ? "ON" : "OFF"));
  
  Shelly.call("HTTP.POST", {
    url: url,
    body: JSON.stringify({
      id: heater.output,
      on: state
    }),
    timeout: 5
  }, function(result, error_code, error_message) {
    if (error_code !== 0) {
      log("Erreur contrôle " + heater.name + ": " + error_message, "ERROR");
    } else {
      debugLog("Contrôle " + heater.name + " réussi");
    }
    
    if (callback) {
      callback(error_code === 0);
    }
  });
}

/**
 * Démarrer la chauffe d'un ballon
 */
function startHeating(heaterIndex) {
  if (heaterIndex < 0) {
    debugLog("Aucun ballon à activer");
    return;
  }
  
  let heater = CONFIG.waterHeaters[heaterIndex];
  log("=== Démarrage chauffe: " + heater.name + " ===");
  
  STATE.currentHeaterIndex = heaterIndex;
  STATE.startTime = Date.now();
  
  // Activer le ballon
  controlHeater(heaterIndex, true, function(success) {
    if (success) {
      // Programmer l'arrêt après 2h
      STATE.heatingTimer = Timer.set(
        CONFIG.heatDuration * 1000,
        false,
        function() {
          log("Fin période de chauffe pour " + heater.name);
          stopHeating(heaterIndex);
          
          // Si excédent toujours actif, passer au suivant
          if (STATE.excessActive) {
            let nextIndex = getNextHeater();
            startHeating(nextIndex);
          }
        }
      );
      
      // Ajouter à l'historique
      STATE.sequence.push({
        heater: heater.name,
        start: STATE.startTime,
        duration: CONFIG.heatDuration
      });
      
      saveState();
    }
  });
}

/**
 * Arrêter la chauffe d'un ballon
 */
function stopHeating(heaterIndex) {
  if (heaterIndex < 0) {
    return;
  }
  
  let heater = CONFIG.waterHeaters[heaterIndex];
  log("Arrêt chauffe: " + heater.name);
  
  // Éteindre le ballon
  controlHeater(heaterIndex, false);
  
  // Annuler le timer si actif
  if (STATE.heatingTimer !== null) {
    Timer.clear(STATE.heatingTimer);
    STATE.heatingTimer = null;
  }
  
  STATE.currentHeaterIndex = -1;
  STATE.startTime = null;
  saveState();
}

/**
 * Arrêter tous les ballons
 */
function stopAllHeaters() {
  log("=== Arrêt de tous les ballons ===");
  
  for (let i = 0; i < CONFIG.waterHeaters.length; i++) {
    controlHeater(i, false);
  }
  
  if (STATE.heatingTimer !== null) {
    Timer.clear(STATE.heatingTimer);
    STATE.heatingTimer = null;
  }
  
  STATE.currentHeaterIndex = -1;
  STATE.startTime = null;
  saveState();
}

// ========== GESTION EXCÉDENT ==========

/**
 * Activer le mode excédent
 */
function activateExcess() {
  log("=== EXCÉDENT SOLAIRE DÉTECTÉ ===");
  STATE.excessActive = true;
  
  // Démarrer le premier ballon (ou continuer si déjà en cours)
  if (STATE.currentHeaterIndex === -1) {
    let firstHeater = getNextHeater();
    startHeating(firstHeater);
  }
  
  saveState();
}

/**
 * Désactiver le mode excédent
 */
function deactivateExcess() {
  log("=== FIN EXCÉDENT SOLAIRE ===");
  STATE.excessActive = false;
  
  // Arrêter tous les ballons
  stopAllHeaters();
  
  saveState();
}

/**
 * Recevoir signal excédent du i4 DC
 */
function handleExcessSignal(excess) {
  debugLog("Signal excédent reçu: " + excess);
  
  if (excess && !STATE.excessActive) {
    // Démarrer timer de confirmation
    if (STATE.excessTimer === null) {
      log("Attente confirmation excédent (" + CONFIG.minExcessTime + "s)");
      STATE.excessTimer = Timer.set(
        CONFIG.minExcessTime * 1000,
        false,
        function() {
          activateExcess();
          STATE.excessTimer = null;
        }
      );
    }
  } else if (!excess && STATE.excessActive) {
    // Arrêter immédiatement
    if (STATE.excessTimer !== null) {
      Timer.clear(STATE.excessTimer);
      STATE.excessTimer = null;
    }
    deactivateExcess();
  }
}

// ========== API RPC PERSONNALISÉE ==========

/**
 * Enregistrer des méthodes RPC custom
 */
Shelly.addStatusHandler(function(event) {
  // Gérer les appels RPC personnalisés
  debugLog("Événement: " + JSON.stringify(event));
});

// ========== HTTP ENDPOINT (Alternative) ==========

/**
 * Endpoint HTTP pour recevoir les signaux
 * Appeler: http://CONTROLLER_IP/script/1?excess=true
 */
function parseHttpRequest(request) {
  // Extraire le paramètre excess de la requête
  if (request && request.query) {
    let excess = request.query.excess === "true" || request.query.excess === "1";
    handleExcessSignal(excess);
    return { success: true, state: STATE };
  }
  return { success: false, error: "Invalid request" };
}

// ========== COMMANDES MANUELLES ==========

/**
 * Fonction pour tests manuels depuis la console Shelly
 */
function manualTest() {
  log("=== TEST MANUEL ===");
  activateExcess();
}

function manualStop() {
  log("=== ARRÊT MANUEL ===");
  deactivateExcess();
}

// ========== MONITORING ==========

/**
 * Afficher le statut actuel
 */
function getStatus() {
  let status = {
    excess: STATE.excessActive,
    currentHeater: STATE.currentHeaterIndex >= 0 ? 
      CONFIG.waterHeaters[STATE.currentHeaterIndex].name : "Aucun",
    uptime: STATE.startTime ? Math.floor((Date.now() - STATE.startTime) / 1000) : 0,
    sequence: STATE.sequence.slice(-5)  // 5 dernières activations
  };
  
  log("STATUS: " + JSON.stringify(status));
  return status;
}

/**
 * Monitoring périodique (toutes les 5 minutes)
 */
Timer.set(5 * 60 * 1000, true, function() {
  getStatus();
});

// ========== INITIALISATION ==========

log("========================================");
log("=== CONTRÔLEUR BALLONS DÉMARRÉ ===");
log("========================================");
log("Ballons configurés: " + CONFIG.waterHeaters.length);
log("Durée chauffe: " + (CONFIG.heatDuration / 3600) + "h");
log("========================================");

// Charger l'état précédent
loadState();

// Afficher le statut initial
Timer.set(2000, false, function() {
  getStatus();
});
