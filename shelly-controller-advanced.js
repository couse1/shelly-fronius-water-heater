/**
 * Contrôleur Avancé - Gestion intelligente des ballons d'eau chaude
 * Version 2.0 avec quotas journaliers et mode appoint
 * 
 * Fonctionnalités :
 * - Quota minimum 2h par ballon par jour
 * - Chauffe illimitée si excédent continue
 * - Mode appoint programmable (hiver, heures creuses)
 * - Priorisation intelligente
 */

// ========== CONFIGURATION ==========
let CONFIG = {
  // Liste des ballons (Shelly 1PM)
  waterHeaters: [
    {
      name: "Ballon 1",
      ip: "192.168.1.101",
      output: 0,
      enabled: true,
      priority: 1,  // 1 = haute priorité, 3 = basse
      minDailyHours: 2  // Minimum 2h par jour
    },
    {
      name: "Ballon 2",
      ip: "192.168.1.102",
      output: 0,
      enabled: true,
      priority: 2,
      minDailyHours: 2
    },
    {
      name: "Ballon 3",
      ip: "192.168.1.103",
      output: 0,
      enabled: true,
      priority: 3,
      minDailyHours: 2
    }
  ],
  
  // Durée de chauffe par cycle (en secondes)
  cycleHeatDuration: 2 * 60 * 60,  // 2 heures par cycle
  
  // Temps minimum d'excédent avant activation (secondes)
  minExcessTime: 120,  // 2 minutes
  
  // MODE APPOINT (chauffe forcée sans excédent)
  backupHeating: {
    enabled: true,  // Activer le mode appoint
    
    // Plages horaires d'appoint (format 24h)
    schedules: [
      {
        name: "Heures creuses nuit",
        start: "02:00",  // Début
        end: "06:00",    // Fin
        enabled: true,
        months: [11, 12, 1, 2, 3]  // Nov, Déc, Jan, Fév, Mars (hiver)
      },
      {
        name: "Heures creuses midi",
        start: "12:00",
        end: "14:00",
        enabled: false,  // Désactivé par défaut
        months: [1, 2, 12]  // Hiver uniquement
      }
    ],
    
    // Seuil de quota pour déclencher l'appoint
    // Si un ballon a moins de X heures, l'appoint le complète
    triggerThreshold: 1.5  // Déclencher si < 1.5h de chauffe
  },
  
  // QUOTAS JOURNALIERS
  dailyQuota: {
    resetHour: 0,  // Réinitialisation à minuit (0h)
    trackingEnabled: true
  },
  
  // Mode debug
  debug: true,
  
  // Sauvegarde de l'état
  saveState: true
};

// ========== VARIABLES D'ÉTAT ==========
let STATE = {
  excessActive: false,
  currentHeaterIndex: -1,
  heatingTimer: null,
  excessTimer: null,
  startTime: null,
  currentMode: "idle",  // idle, excess, backup
  
  // Quotas journaliers (en secondes)
  dailyHeatingTime: [],  // Temps de chauffe par ballon aujourd'hui
  lastQuotaReset: null,  // Dernière réinitialisation
  
  // Historique
  sequence: [],
  
  // Appoint en cours
  backupActive: false,
  backupScheduleTimer: null
};

// ========== INITIALISATION QUOTAS ==========
function initializeQuotas() {
  STATE.dailyHeatingTime = [];
  for (let i = 0; i < CONFIG.waterHeaters.length; i++) {
    STATE.dailyHeatingTime[i] = 0;  // Secondes de chauffe aujourd'hui
  }
  STATE.lastQuotaReset = Date.now();
  debugLog("Quotas initialisés");
}

// ========== FONCTIONS UTILITAIRES ==========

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
 * Vérifier et réinitialiser les quotas si nouveau jour
 */
function checkQuotaReset() {
  let now = new Date();
  let currentHour = now.getHours();
  let lastReset = new Date(STATE.lastQuotaReset);
  
  // Si on a passé l'heure de reset et c'est un nouveau jour
  if (currentHour === CONFIG.dailyQuota.resetHour && 
      now.getDate() !== lastReset.getDate()) {
    log("=== RÉINITIALISATION QUOTAS JOURNALIERS ===");
    
    // Afficher le rapport de la journée
    for (let i = 0; i < CONFIG.waterHeaters.length; i++) {
      let hours = (STATE.dailyHeatingTime[i] / 3600).toFixed(2);
      let quota = CONFIG.waterHeaters[i].minDailyHours;
      let status = STATE.dailyHeatingTime[i] >= (quota * 3600) ? "✅" : "❌";
      log(status + " " + CONFIG.waterHeaters[i].name + ": " + hours + "h / " + quota + "h");
    }
    
    // Reset
    initializeQuotas();
  }
}

/**
 * Obtenir le temps de chauffe restant pour atteindre le quota (en secondes)
 */
function getRemainingQuota(heaterIndex) {
  let heater = CONFIG.waterHeaters[heaterIndex];
  let quotaSeconds = heater.minDailyHours * 3600;
  let currentSeconds = STATE.dailyHeatingTime[heaterIndex] || 0;
  return Math.max(0, quotaSeconds - currentSeconds);
}

/**
 * Obtenir le ballon avec le plus grand déficit de quota
 */
function getHeaterWithBiggestDeficit() {
  let maxDeficit = -1;
  let selectedIndex = -1;
  
  for (let i = 0; i < CONFIG.waterHeaters.length; i++) {
    if (!CONFIG.waterHeaters[i].enabled) continue;
    
    let deficit = getRemainingQuota(i);
    if (deficit > maxDeficit) {
      maxDeficit = deficit;
      selectedIndex = i;
    }
  }
  
  return selectedIndex;
}

/**
 * Obtenir le prochain ballon selon priorité et quotas
 */
function getNextHeater(mode) {
  mode = mode || "excess";
  
  if (mode === "backup") {
    // Mode appoint : prioriser ceux qui n'ont pas atteint leur quota
    return getHeaterWithBiggestDeficit();
  }
  
  // Mode excédent : rotation normale avec priorité
  let enabledHeaters = [];
  for (let i = 0; i < CONFIG.waterHeaters.length; i++) {
    if (CONFIG.waterHeaters[i].enabled) {
      enabledHeaters.push({
        index: i,
        priority: CONFIG.waterHeaters[i].priority || 999
      });
    }
  }
  
  if (enabledHeaters.length === 0) return -1;
  
  // Trier par priorité
  enabledHeaters.sort(function(a, b) {
    return a.priority - b.priority;
  });
  
  // Si aucun ballon actif, prendre le premier par priorité
  if (STATE.currentHeaterIndex === -1) {
    return enabledHeaters[0].index;
  }
  
  // Trouver le prochain dans la liste
  let currentPos = -1;
  for (let i = 0; i < enabledHeaters.length; i++) {
    if (enabledHeaters[i].index === STATE.currentHeaterIndex) {
      currentPos = i;
      break;
    }
  }
  
  if (currentPos === -1 || currentPos >= enabledHeaters.length - 1) {
    return enabledHeaters[0].index;  // Rotation
  }
  
  return enabledHeaters[currentPos + 1].index;
}

/**
 * Sauvegarder l'état
 */
function saveState() {
  if (CONFIG.saveState) {
    let stateToSave = {
      currentHeaterIndex: STATE.currentHeaterIndex,
      dailyHeatingTime: STATE.dailyHeatingTime,
      lastQuotaReset: STATE.lastQuotaReset,
      sequence: STATE.sequence.slice(-10)  // 10 derniers
    };
    
    Shelly.call("KVS.Set", {
      key: "heater_state_v2",
      value: JSON.stringify(stateToSave)
    });
    debugLog("État sauvegardé");
  }
}

/**
 * Charger l'état
 */
function loadState() {
  if (CONFIG.saveState) {
    Shelly.call("KVS.Get", { key: "heater_state_v2" }, function(result) {
      if (result && result.value) {
        try {
          let savedState = JSON.parse(result.value);
          STATE.currentHeaterIndex = savedState.currentHeaterIndex || -1;
          STATE.dailyHeatingTime = savedState.dailyHeatingTime || [];
          STATE.lastQuotaReset = savedState.lastQuotaReset || Date.now();
          STATE.sequence = savedState.sequence || [];
          log("État restauré depuis KVS");
          
          // Vérifier si on doit reset les quotas
          checkQuotaReset();
        } catch (e) {
          log("Erreur chargement état: " + e, "ERROR");
          initializeQuotas();
        }
      } else {
        initializeQuotas();
      }
    });
  } else {
    initializeQuotas();
  }
}

/**
 * Contrôler un Shelly 1PM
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
 * Incrémenter le compteur de chauffe
 */
function updateHeatingTime(heaterIndex, seconds) {
  if (heaterIndex >= 0 && heaterIndex < STATE.dailyHeatingTime.length) {
    STATE.dailyHeatingTime[heaterIndex] += seconds;
    
    let totalHours = (STATE.dailyHeatingTime[heaterIndex] / 3600).toFixed(2);
    let quota = CONFIG.waterHeaters[heaterIndex].minDailyHours;
    
    debugLog(CONFIG.waterHeaters[heaterIndex].name + " - Temps aujourd'hui: " + 
             totalHours + "h / " + quota + "h");
    
    saveState();
  }
}

/**
 * Démarrer la chauffe d'un ballon
 */
function startHeating(heaterIndex, mode) {
  if (heaterIndex < 0) {
    debugLog("Aucun ballon à activer");
    return;
  }
  
  mode = mode || "excess";
  let heater = CONFIG.waterHeaters[heaterIndex];
  
  log("=== DÉMARRAGE CHAUFFE: " + heater.name + " (mode: " + mode + ") ===");
  
  STATE.currentHeaterIndex = heaterIndex;
  STATE.startTime = Date.now();
  STATE.currentMode = mode;
  
  // Activer le ballon
  controlHeater(heaterIndex, true, function(success) {
    if (success) {
      // Démarrer le tracking du temps (toutes les minutes)
      let trackingInterval = 60 * 1000;  // 60 secondes
      
      STATE.heatingTimer = Timer.set(
        trackingInterval,
        true,  // Répétitif
        function() {
          // Incrémenter le compteur (60 secondes)
          updateHeatingTime(STATE.currentHeaterIndex, 60);
          
          // Vérifier si on doit continuer
          let elapsed = Math.floor((Date.now() - STATE.startTime) / 1000);
          
          if (mode === "excess") {
            // Mode excédent : continuer tant qu'il y a de l'excédent
            if (!STATE.excessActive) {
              log("Plus d'excédent - Arrêt chauffe");
              stopHeating(STATE.currentHeaterIndex);
            } else if (elapsed >= CONFIG.cycleHeatDuration) {
              // Un cycle est terminé, passer au suivant
              log("Cycle terminé - Rotation vers ballon suivant");
              stopHeating(STATE.currentHeaterIndex);
              let nextIndex = getNextHeater("excess");
              startHeating(nextIndex, "excess");
            }
          } else if (mode === "backup") {
            // Mode appoint : s'arrêter quand quota atteint ou hors plage horaire
            let remaining = getRemainingQuota(STATE.currentHeaterIndex);
            
            if (remaining <= 0) {
              log("Quota atteint pour " + heater.name);
              stopHeating(STATE.currentHeaterIndex);
              
              // Chercher un autre ballon avec déficit
              let nextIndex = getHeaterWithBiggestDeficit();
              if (nextIndex >= 0 && getRemainingQuota(nextIndex) > 0 && 
                  isInBackupSchedule()) {
                startHeating(nextIndex, "backup");
              } else {
                STATE.backupActive = false;
              }
            } else if (!isInBackupSchedule()) {
              log("Fin de plage horaire appoint");
              stopHeating(STATE.currentHeaterIndex);
              STATE.backupActive = false;
            }
          }
        }
      );
      
      // Ajouter à l'historique
      STATE.sequence.push({
        heater: heater.name,
        start: STATE.startTime,
        mode: mode
      });
      
      saveState();
    }
  });
}

/**
 * Arrêter la chauffe d'un ballon
 */
function stopHeating(heaterIndex) {
  if (heaterIndex < 0) return;
  
  let heater = CONFIG.waterHeaters[heaterIndex];
  log("Arrêt chauffe: " + heater.name);
  
  // Éteindre le ballon
  controlHeater(heaterIndex, false);
  
  // Annuler le timer
  if (STATE.heatingTimer !== null) {
    Timer.clear(STATE.heatingTimer);
    STATE.heatingTimer = null;
  }
  
  // Calculer le temps final de cette session
  if (STATE.startTime !== null) {
    let sessionTime = Math.floor((Date.now() - STATE.startTime) / 1000);
    updateHeatingTime(heaterIndex, sessionTime % 60);  // Ajouter les secondes restantes
  }
  
  STATE.currentHeaterIndex = -1;
  STATE.startTime = null;
  STATE.currentMode = "idle";
  saveState();
}

/**
 * Arrêter tous les ballons
 */
function stopAllHeaters() {
  log("=== ARRÊT DE TOUS LES BALLONS ===");
  
  for (let i = 0; i < CONFIG.waterHeaters.length; i++) {
    controlHeater(i, false);
  }
  
  if (STATE.heatingTimer !== null) {
    Timer.clear(STATE.heatingTimer);
    STATE.heatingTimer = null;
  }
  
  if (STATE.currentHeaterIndex >= 0) {
    let sessionTime = Math.floor((Date.now() - STATE.startTime) / 1000);
    updateHeatingTime(STATE.currentHeaterIndex, sessionTime % 60);
  }
  
  STATE.currentHeaterIndex = -1;
  STATE.startTime = null;
  STATE.currentMode = "idle";
  saveState();
}

// ========== GESTION EXCÉDENT ==========

function activateExcess() {
  log("=== EXCÉDENT SOLAIRE DÉTECTÉ ===");
  STATE.excessActive = true;
  STATE.backupActive = false;  // Désactiver appoint si excédent
  
  // Si pas de ballon en cours, démarrer
  if (STATE.currentHeaterIndex === -1 || STATE.currentMode !== "excess") {
    let firstHeater = getNextHeater("excess");
    startHeating(firstHeater, "excess");
  }
  
  saveState();
}

function deactivateExcess() {
  log("=== FIN EXCÉDENT SOLAIRE ===");
  STATE.excessActive = false;
  
  // Arrêter seulement si en mode excédent
  if (STATE.currentMode === "excess") {
    stopAllHeaters();
  }
  
  saveState();
}

function handleExcessSignal(excess) {
  debugLog("Signal excédent reçu: " + excess);
  
  if (excess && !STATE.excessActive) {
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
    if (STATE.excessTimer !== null) {
      Timer.clear(STATE.excessTimer);
      STATE.excessTimer = null;
    }
    deactivateExcess();
  }
}

// ========== GESTION MODE APPOINT ==========

/**
 * Vérifier si on est dans une plage horaire d'appoint
 */
function isInBackupSchedule() {
  if (!CONFIG.backupHeating.enabled) return false;
  
  let now = new Date();
  let currentHour = now.getHours();
  let currentMinute = now.getMinutes();
  let currentMonth = now.getMonth() + 1;  // 0-11 → 1-12
  let currentTime = currentHour * 60 + currentMinute;
  
  for (let i = 0; i < CONFIG.backupHeating.schedules.length; i++) {
    let schedule = CONFIG.backupHeating.schedules[i];
    
    if (!schedule.enabled) continue;
    
    // Vérifier le mois
    let inMonth = false;
    for (let j = 0; j < schedule.months.length; j++) {
      if (schedule.months[j] === currentMonth) {
        inMonth = true;
        break;
      }
    }
    
    if (!inMonth) continue;
    
    // Parser les heures (format "HH:MM")
    let startParts = schedule.start.split(":");
    let endParts = schedule.end.split(":");
    let startTime = parseInt(startParts[0]) * 60 + parseInt(startParts[1]);
    let endTime = parseInt(endParts[0]) * 60 + parseInt(endParts[1]);
    
    // Vérifier si on est dans la plage
    if (currentTime >= startTime && currentTime < endTime) {
      debugLog("Dans plage horaire appoint: " + schedule.name);
      return true;
    }
  }
  
  return false;
}

/**
 * Vérifier si on doit activer l'appoint
 */
function checkBackupNeeded() {
  if (!CONFIG.backupHeating.enabled) return false;
  if (STATE.excessActive) return false;  // Pas d'appoint si excédent
  if (STATE.backupActive) return false;  // Déjà actif
  if (!isInBackupSchedule()) return false;
  
  // Chercher un ballon sous le seuil
  for (let i = 0; i < CONFIG.waterHeaters.length; i++) {
    if (!CONFIG.waterHeaters[i].enabled) continue;
    
    let remaining = getRemainingQuota(i);
    let threshold = CONFIG.backupHeating.triggerThreshold * 3600;
    
    if (remaining >= threshold) {
      log("Appoint nécessaire pour " + CONFIG.waterHeaters[i].name);
      return true;
    }
  }
  
  return false;
}

/**
 * Activer le mode appoint
 */
function activateBackup() {
  log("=== ACTIVATION MODE APPOINT ===");
  STATE.backupActive = true;
  
  let heaterIndex = getHeaterWithBiggestDeficit();
  if (heaterIndex >= 0) {
    startHeating(heaterIndex, "backup");
  }
}

/**
 * Planificateur d'appoint (vérifie toutes les minutes)
 */
function scheduleBackupCheck() {
  Timer.set(60 * 1000, true, function() {
    checkQuotaReset();
    
    if (checkBackupNeeded()) {
      activateBackup();
    }
  });
}

// ========== MONITORING ==========

function getStatus() {
  let status = {
    mode: STATE.currentMode,
    excess: STATE.excessActive,
    backup: STATE.backupActive,
    currentHeater: STATE.currentHeaterIndex >= 0 ? 
      CONFIG.waterHeaters[STATE.currentHeaterIndex].name : "Aucun",
    uptime: STATE.startTime ? Math.floor((Date.now() - STATE.startTime) / 1000) : 0,
    quotas: []
  };
  
  for (let i = 0; i < CONFIG.waterHeaters.length; i++) {
    let hours = (STATE.dailyHeatingTime[i] / 3600).toFixed(2);
    let quota = CONFIG.waterHeaters[i].minDailyHours;
    let remaining = (getRemainingQuota(i) / 3600).toFixed(2);
    
    status.quotas.push({
      name: CONFIG.waterHeaters[i].name,
      done: hours + "h",
      quota: quota + "h",
      remaining: remaining + "h",
      complete: STATE.dailyHeatingTime[i] >= (quota * 3600)
    });
  }
  
  log("STATUS: " + JSON.stringify(status));
  return status;
}

Timer.set(10 * 60 * 1000, true, function() {
  getStatus();
});

// ========== INITIALISATION ==========

log("========================================");
log("=== CONTRÔLEUR AVANCÉ DÉMARRÉ ===");
log("========================================");
log("Ballons configurés: " + CONFIG.waterHeaters.length);
log("Cycle de chauffe: " + (CONFIG.cycleHeatDuration / 3600) + "h");
log("Mode appoint: " + (CONFIG.backupHeating.enabled ? "ACTIVÉ" : "DÉSACTIVÉ"));
log("========================================");

loadState();
scheduleBackupCheck();

Timer.set(2000, false, function() {
  getStatus();
});
