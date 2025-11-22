/**
 * Script pour Shelly Plus i4 DC
 * Monitore les sorties logiques du Fronius et déclenche l'activation des ballons
 * 
 * Configuration requise :
 * - URL du serveur/hub central (Node-RED, Home Assistant, ou autre Shelly)
 * - Mapping des entrées du i4 DC avec les états Fronius
 */

// ========== CONFIGURATION ==========
let CONFIG = {
  // URL du contrôleur central (peut être un autre Shelly ou serveur)
  controllerUrl: "http://192.168.1.100/rpc/Shelly.Call",
  
  // Mapping des entrées i4 DC
  // Input 0 = Signal excédent solaire Fronius
  excessInput: 0,
  
  // Seuil de déclenchement (durée minimum en secondes avant activation)
  activationDelay: 60,  // 1 minute de stabilité
  
  // Mode debug
  debug: true
};

// ========== VARIABLES GLOBALES ==========
let excessTimer = null;
let isExcessActive = false;

// ========== FONCTIONS UTILITAIRES ==========

/**
 * Log en mode debug
 */
function debugLog(message) {
  if (CONFIG.debug) {
    print("[i4-Monitor] " + message);
  }
}

/**
 * Notifier le contrôleur central de l'état d'excédent
 */
function notifyController(excessState) {
  debugLog("Notification contrôleur: excédent=" + excessState);
  
  // Appel HTTP vers le contrôleur central
  Shelly.call(
    "HTTP.GET",
    {
      url: CONFIG.controllerUrl + "?method=WaterHeater.SetExcess&excess=" + excessState
    },
    function(result, error_code, error_message) {
      if (error_code !== 0) {
        debugLog("Erreur notification: " + error_message);
      } else {
        debugLog("Contrôleur notifié avec succès");
      }
    }
  );
}

/**
 * Vérifier l'état de l'entrée excédent
 */
function checkExcessInput() {
  Shelly.call(
    "Input.GetStatus",
    { id: CONFIG.excessInput },
    function(result) {
      if (result && result.state === true) {
        debugLog("Excédent détecté sur entrée " + CONFIG.excessInput);
        handleExcessDetected();
      } else {
        debugLog("Pas d'excédent");
        handleExcessStopped();
      }
    }
  );
}

/**
 * Gérer la détection d'excédent
 */
function handleExcessDetected() {
  // Si pas déjà en mode excédent, démarrer le timer
  if (!isExcessActive && excessTimer === null) {
    debugLog("Démarrage timer activation (" + CONFIG.activationDelay + "s)");
    
    excessTimer = Timer.set(
      CONFIG.activationDelay * 1000,
      false,
      function() {
        debugLog("Timer écoulé - Activation excédent");
        isExcessActive = true;
        notifyController(true);
        excessTimer = null;
      }
    );
  }
}

/**
 * Gérer l'arrêt d'excédent
 */
function handleExcessStopped() {
  // Annuler le timer si en cours
  if (excessTimer !== null) {
    debugLog("Annulation timer activation");
    Timer.clear(excessTimer);
    excessTimer = null;
  }
  
  // Si était actif, notifier l'arrêt
  if (isExcessActive) {
    debugLog("Arrêt excédent");
    isExcessActive = false;
    notifyController(false);
  }
}

// ========== ÉVÉNEMENTS ==========

/**
 * Événement changement d'état d'entrée
 */
Shelly.addEventHandler(function(event) {
  if (event.component === "input:" + CONFIG.excessInput) {
    debugLog("Événement entrée " + CONFIG.excessInput + ": " + JSON.stringify(event.info));
    checkExcessInput();
  }
});

/**
 * Événement de statut (pour monitoring)
 */
Shelly.addStatusHandler(function(status) {
  if (status.component === "input:" + CONFIG.excessInput) {
    debugLog("Statut entrée: " + JSON.stringify(status.delta));
  }
});

// ========== VÉRIFICATION PÉRIODIQUE ==========

/**
 * Vérification toutes les 30 secondes (sécurité)
 */
Timer.set(
  30000,  // 30 secondes
  true,   // répétitif
  function() {
    checkExcessInput();
  }
);

// ========== INITIALISATION ==========

debugLog("=== Script i4 Monitor démarré ===");
debugLog("Configuration: " + JSON.stringify(CONFIG));
debugLog("Monitoring entrée: " + CONFIG.excessInput);

// Vérification initiale
checkExcessInput();
