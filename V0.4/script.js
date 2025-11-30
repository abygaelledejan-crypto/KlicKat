// --- VARIABLES GLOBALES DU JEU ---
let klickitCats = 0;
let klickitCatsPerSecond = 0;
let kcPerClick = 1;
let globalMultiplier = 1; 
let lastSaveTime = "Jamais"; 

// --- RÉFÉRENCES AUX ÉLÉMENTS HTML ---
const catsDisplay = document.getElementById('klickitCats');
const kcPerSecondDisplay = document.getElementById('klickitCatsPerSecond');
const catClicker = document.getElementById('catClicker'); // Le chat cliquable principal (Toujours Chat 0)
const catClickerContainer = document.querySelector('.game-area'); // Le conteneur
const generatorsPanel = document.getElementById('generators');
const saveStatusDisplay = document.getElementById('saveStatus');
const messageBox = document.getElementById('messageBox');
const resetModal = document.getElementById('resetModal');
const confirmResetBtn = document.getElementById('confirmResetBtn');
const cancelResetBtn = document.getElementById('cancelResetBtn');

// --- DÉFINITION DES GÉNÉRATEURS ---
const generators = [
    { name: "Gamelle", baseCost: 15, baseKCS: 0.2, count: 0, id: "gamelle" },
    { name: "Griffoir", baseCost: 100, baseKCS: 2, count: 0, id: "griffoir" },
    { name: "Jouet Laser", baseCost: 1100, baseKCS: 16, count: 0, id: "laser" }
];

// --- DÉFINITION DES AMÉLIORATIONS (UPGRADES) ---
const upgrades = [
    {
        name: "Gants de Vitesse", description: "+1 KC par clic de base.", baseCost: 50, currentCost: 50, count: 0, maxCount: 10, id: "speedGloves", effect: 1, isClick: true, category: "Amélioration du Clic"
    },
    {
        name: "Patte de Vitesse", description: "Double la puissance de clic.", baseCost: 1000, currentCost: 1000, count: 0, maxCount: 5, id: "speedPaw", effect: 2, isClick: true, isClickMultiplier: true, category: "Amélioration du Clic"
    },
    {
        name: "Pelote de Laine Géante", description: "Double la production des Gamelles.", baseCost: 800, currentCost: 800, count: 0, maxCount: 10, id: "woolBall", targetGeneratorId: "gamelle", multiplier: 2, category: "Jouet pour Chat"
    },
    {
        name: "Arbre à Chat XXL", description: "Double la production des Griffoirs.", baseCost: 4000, currentCost: 4000, count: 0, maxCount: 10, id: "catTree", targetGeneratorId: "griffoir", multiplier: 2, category: "Jouet pour Chat"
    },
    {
        name: "Le Chat Cosmique",
        description: "Multiplie TOUTE la production par 2 ! Un nouveau chat rejoint la bande.",
        baseCost: 25000,
        currentCost: 25000,
        count: 0,
        maxCount: 11,
        id: "cosmicCat",
        isMultiplier: true,
        category: "Amélioration du Chat"
    }
];

// --- DÉFINITION DES CODES DE TRICHE ---
const CHEAT_CODES = { "GIMME1000KC": 1000, "GIMME10000KC": 10000, "GIMME1M": 1000000 };

// --- IMAGES DES CHATS COSMIQUES ---
const cosmicImages = [
    "https://www.site.ac-aix-marseille.fr/clg-boudon/spip/sites/www.site/clg-boudon/spip/IMG/png/chat_1_klickac.png", // Index 0 (Base)
    "https://www.site.ac-aix-marseille.fr/clg-boudon/spip/sites/www.site/clg-boudon/spip/IMG/png/chat_2_klickac.png", // Index 1
    "https://www.site.ac-aix-marseille.fr/clg-boudon/spip/sites/www.site/clg-boudon/spip/IMG/png/ch_3_klickac.png", // Index 2
    "https://www.site.ac-aix-marseille.fr/clg-boudon/spip/sites/www.site/clg-boudon/spip/IMG/png/chat_4_klickac_.png", // Index 3
    "https://www.site.ac-aix-marseille.fr/clg-boudon/spip/sites/www.site/clg-boudon/spip/IMG/png/chat_5_klickac_.png", // Index 4
    "https://www.site.ac-aix-marseille.fr/clg-boudon/spip/sites/www.site/clg-boudon/spip/IMG/png/chat_6_klickac_.png", // Index 5
    "https://www.site.ac-aix-marseille.fr/clg-boudon/spip/sites/www.site/clg-boudon/spip/IMG/png/chat_7_klickac_.png", // Index 6
    "https://www.site.ac-aix-marseille.fr/clg-boudon/spip/sites/www.site/clg-boudon/spip/IMG/png/chat_8_klickac.png", // Index 7
    "https://www.site.ac-aix-marseille.fr/clg-boudon/spip/sites/www.site/clg-boudon/spip/IMG/png/chat_non_9_klickac.png", // Index 8
    "https://www.site.ac-aix-marseille.fr/clg-boudon/spip/sites/www.site/clg-boudon/spip/IMG/png/chat_10_klickac.png", // Index 9
    "https://www.site.ac-aix-marseille.fr/clg-boudon/spip/sites/www.site/clg-boudon/spip/IMG/png/chat_11_klickac_.png", // Index 10
    "https://www.site.ac-aix-marseille.fr/clg-boudon/spip/sites/www.site/clg-boudon/spip/IMG/png/chat_non_mai_c_est_le_roi_12_klickac.png" // Index 11
];

// --- UTILITIES ---
function showMessageBox(message, type = 'success') {
    messageBox.textContent = message;
    messageBox.className = `message-box show ${type}`;
    setTimeout(() => { messageBox.classList.remove('show'); }, 3000);
}

// --- 1. FONCTIONS DE BASE ---
function updateDisplay() {
    catsDisplay.textContent = Math.floor(klickitCats); 
    kcPerSecondDisplay.textContent = (klickitCatsPerSecond * globalMultiplier).toFixed(1); 
    saveStatusDisplay.textContent = `Sauvegarde : ${lastSaveTime}`;
}

function clickCat(event) {
    klickitCats += kcPerClick * globalMultiplier; 
    
    // Animation de clic
    if (event && event.target.classList.contains('cat')) {
        const target = event.target;
        target.style.transform = 'scale(0.9)';
        setTimeout(() => { target.style.transform = 'scale(1)'; }, 100);
    }
    updateDisplay();
}

function calculateKCS() {
    let totalKCS = 0;
    for (const gen of generators) {
        let genMultiplier = 1;
        for (const upg of upgrades) {
            if (upg.targetGeneratorId === gen.id) {
                genMultiplier *= Math.pow(upg.multiplier, upg.count);
            }
        }
        totalKCS += gen.count * gen.baseKCS * genMultiplier;
    }
    klickitCatsPerSecond = totalKCS;
    updateDisplay();
    updateGeneratorButtons();
}

function recalculateClickPower() {
    let baseClick = 1; 
    let clickMultiplier = 1; 
    for (const upg of upgrades) {
        if (upg.isClick) {
            if (upg.isClickMultiplier) {
                clickMultiplier *= Math.pow(upg.effect, upg.count);
            } else {
                baseClick += upg.count * upg.effect;
            }
        }
    }
    kcPerClick = baseClick * clickMultiplier;
    updateDisplay(); 
}

// --- FONCTION CLÉ MISE À JOUR : AFFICHAGE DES CHATS ---
function updateCosmicCats(level) {
    // 1. Le chat principal (catClicker) est TOUJOURS le chat de base (index 0)
    catClicker.src = cosmicImages[0];
    
    // 2. Nettoyage des anciens chats ajoutés
    document.querySelectorAll('.cat:not(#catClicker)').forEach(el => el.remove());

    // 3. Ajout des nouveaux chats (Un chat pour chaque niveau acheté)
    // Si level = 1 (1 achat), on boucle de 1 à 1 => Ajoute Image[1]
    // Si level = 2 (2 achats), on boucle de 1 à 2 => Ajoute Image[1] et Image[2]
    for (let i = 1; i <= level; i++) {
        const newCat = document.createElement('img');
        newCat.src = cosmicImages[i]; 
        newCat.alt = `Chat Cosmique Niveau ${i}`;
        newCat.className = 'cat cosmic-cat';
        newCat.id = `cosmicCat${i}`;
        
        // IMPORTANT : Rend le nouveau chat cliquable
        newCat.addEventListener('click', clickCat);

        catClickerContainer.appendChild(newCat);
    }
}

// --- 2. GESTION DES ACHATS ---
function drawGenerators() {
    generatorsPanel.innerHTML = '<h2>🛒 Générateurs et Améliorations</h2>'; 
    const categorizedUpgrades = upgrades.reduce((acc, upg) => {
        acc[upg.category] = acc[upg.category] || [];
        acc[upg.category].push(upg);
        return acc;
    }, {});

    // Générateurs
    const genTitle = document.createElement('h3');
    genTitle.textContent = "⚙️ Générateurs Automatiques";
    generatorsPanel.appendChild(genTitle);
    
    for (const gen of generators) {
        const currentCost = Math.floor(gen.baseCost * Math.pow(1.10, gen.count)); 
        const itemDiv = document.createElement('div');
        itemDiv.className = 'generator-item';
        
        let genMultiplier = 1;
        for (const upg of upgrades) {
            if (upg.targetGeneratorId === gen.id) {
                genMultiplier *= Math.pow(upg.multiplier, upg.count);
            }
        }
        const currentKCS = (gen.baseKCS * genMultiplier).toFixed(1);

        itemDiv.innerHTML = `
            <div>
                <strong>${gen.name}</strong> (Possédés: ${gen.count})<br>
                <span>Coût: ${currentCost} KC</span> - Production unitaire: ${currentKCS} KC/s
            </div>
            <button id="buy-${gen.id}" onclick="buyGenerator('${gen.id}', ${currentCost})">Acheter</button>
        `;
        generatorsPanel.appendChild(itemDiv);
    }
    
    // Améliorations
    for (const category in categorizedUpgrades) {
        const categoryTitle = document.createElement('h3');
        categoryTitle.textContent = `✨ ${category}`;
        generatorsPanel.appendChild(categoryTitle);

        for (const upg of categorizedUpgrades[category]) {
            if (upg.count >= upg.maxCount) continue;
            const itemDiv = document.createElement('div');
            itemDiv.className = 'generator-item upgrade-item';
            let costFactor = upg.isClick ? 1.5 : (upg.isMultiplier ? 5 : 2);
            upg.currentCost = Math.floor(upg.baseCost * Math.pow(costFactor, upg.count)); 

            let currentEffect;
            if (upg.isMultiplier) currentEffect = `Production x${upg.multiplier * 2}`;
            else if (upg.isClickMultiplier) currentEffect = `Clic x${upg.effect}`;
            else if (upg.isClick) currentEffect = `Clic +${upg.effect} KC`;
            else if (upg.targetGeneratorId) currentEffect = `Prod. ${upg.targetGeneratorId} x${upg.multiplier}`;

            let currentLevel = upg.id === "cosmicCat" ? ` (Niveau ${upg.count}/${upg.maxCount})` : ` (Niveau ${upg.count + 1}/${upg.maxCount})`;

            itemDiv.innerHTML = `
                <div>
                    <strong>${upg.name} ${currentLevel}</strong><br>
                    <em>${upg.description}</em><br>
                    <span>Effet : ${currentEffect}</span><br>
                    <span>Coût: ${upg.currentCost} KC</span>
                </div>
                <button id="buy-${upg.id}" onclick="buyUpgrade('${upg.id}', ${upg.currentCost})">Acheter</button>
            `;
            generatorsPanel.appendChild(itemDiv);
        }
    }
    updateGeneratorButtons();
}

function buyGenerator(id, cost) {
    const gen = generators.find(g => g.id === id);
    if (klickitCats >= cost) {
        klickitCats -= cost;
        gen.count += 1;
        drawGenerators(); 
        calculateKCS();  
        showMessageBox(`Achat réussi : ${gen.name} !`); 
    } else {
        showMessageBox("Pas assez de Klickit Cats !", 'error');
    }
}

function buyUpgrade(id, cost) {
    const upg = upgrades.find(u => u.id === id);
    let costFactor = upg.isClick ? 1.5 : (upg.isMultiplier ? 5 : 2);

    if (klickitCats >= cost) {
        klickitCats -= cost;
        upg.count += 1;
        upg.currentCost = Math.floor(upg.baseCost * Math.pow(costFactor, upg.count)); 

        if (upg.isMultiplier) {
            globalMultiplier *= 2; 
            updateCosmicCats(upg.count); 
            showMessageBox(`Amélioration réussie : ${upg.name} (x${globalMultiplier} global) !`);
        }
        
        if (upg.isClick) {
            recalculateClickPower();
            showMessageBox(`Amélioration réussie : ${upg.name} !`, 'success');
        }

        if (upg.targetGeneratorId) {
             calculateKCS();
             drawGenerators();
             showMessageBox(`Amélioration réussie : ${upg.name} !`, 'success');
        }
        drawGenerators();
        calculateKCS();
    } else {
        showMessageBox("Pas assez de Klickit Cats !", 'error'); 
    }
}

function updateGeneratorButtons() {
    for (const gen of generators) {
        const currentCost = Math.floor(gen.baseCost * Math.pow(1.10, gen.count));
        const button = document.getElementById(`buy-${gen.id}`);
        if (button) {
            button.disabled = klickitCats < currentCost;
            button.textContent = button.disabled ? `Manque ${Math.ceil(currentCost - klickitCats)} KC` : `Acheter (${currentCost} KC)`;
        }
    }
    for (const upg of upgrades) {
        const button = document.getElementById(`buy-${upg.id}`);
        if (button) {
            let costFactor = upg.isClick ? 1.5 : (upg.isMultiplier ? 5 : 2);
            upg.currentCost = Math.floor(upg.baseCost * Math.pow(costFactor, upg.count)); 
            if (upg.count >= upg.maxCount) {
                button.disabled = true;
                button.textContent = "Max Atteint";
            } else {
                 button.disabled = klickitCats < upg.currentCost;
                 button.textContent = button.disabled ? `Manque ${Math.ceil(upg.currentCost - klickitCats)} KC` : `Acheter (${upg.currentCost} KC)`;
            }
        }
    }
}

// --- 3. GESTION SAUVEGARDE/IMPORT/EXPORT ---
function saveGame() {
    const saveData = {
        cats: klickitCats,
        multi: globalMultiplier,
        kcPerClick: kcPerClick, 
        generators: generators.map(g => ({ id: g.id, count: g.count })),
        upgrades: upgrades.map(u => ({ id: u.id, count: u.count })),
    };
    try {
        localStorage.setItem('klickitCatSave', JSON.stringify(saveData));
        lastSaveTime = new Date().toLocaleTimeString();
        updateDisplay();
    } catch (e) { console.error("Erreur sauvegarde : ", e); }
}

function loadGame() {
    try {
        const savedData = localStorage.getItem('klickitCatSave');
        if (!savedData) return;
        const data = JSON.parse(savedData);
        
        klickitCats = data.cats || 0;
        globalMultiplier = data.multi || 1;
        
        for (const savedGen of data.generators) {
            const gen = generators.find(g => g.id === savedGen.id);
            if (gen) gen.count = savedGen.count;
        }
        for (const savedUpg of data.upgrades) {
            const upg = upgrades.find(u => u.id === savedUpg.id);
            if (upg) upg.count = savedUpg.count;
        }
        
        recalculateClickPower(); 
        updateCosmicCats(upgrades.find(u => u.id === "cosmicCat").count); 
        calculateKCS();
        drawGenerators();
        showMessageBox("Jeu chargé avec succès.", 'success');
    } catch (e) { showMessageBox("Nouvelle partie.", 'error'); }
}

function exportGame() {
    const saveData = localStorage.getItem('klickitCatSave');
    if (!saveData) { showMessageBox("Jouez un peu avant d'exporter !", 'error'); return; }
    const encodedData = btoa(saveData); 
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(encodedData));
    element.setAttribute('download', 'klickit_cat_sauvegarde.txt');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showMessageBox("Sauvegarde exportée !");
}

function handleImport(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const encodedData = e.target.result;
            const decodedData = atob(encodedData);
            const testData = JSON.parse(decodedData);
            if (typeof testData.cats !== 'number') throw new Error("Invalide");
            localStorage.setItem('klickitCatSave', decodedData);
            loadGame();
            showMessageBox("Sauvegarde importée !", 'success');
        } catch (error) { showMessageBox("Fichier invalide.", 'error'); }
         event.target.value = null;
    };
    reader.readAsText(file);
}

function showResetModal() { resetModal.style.display = 'block'; }
window.showResetModal = showResetModal;

function resetGame() {
    localStorage.removeItem('klickitCatSave');
    klickitCats = 0; klickitCatsPerSecond = 0; kcPerClick = 1; globalMultiplier = 1; lastSaveTime = "Jamais"; 
    for (const gen of generators) { gen.count = 0; }
    for (const upg of upgrades) { upg.count = 0; }
    resetModal.style.display = 'none';
    recalculateClickPower();
    loadGame(); 
    updateCosmicCats(0); 
    showMessageBox("Jeu réinitialisé !", 'success');
}

function applyCheatCode() {
    const codeInput = document.getElementById('cheatCodeInput');
    const code = codeInput.value.toUpperCase().trim();
    codeInput.value = '';
    if (CHEAT_CODES.hasOwnProperty(code)) {
        const amount = CHEAT_CODES[code];
        klickitCats += amount;
        updateDisplay();
        drawGenerators(); 
        showMessageBox(`${amount} Klickit Cats ajoutés !`, 'success');
        saveGame();
    } else { showMessageBox(`Code invalide.`, 'error'); }
}
window.applyCheatCode = applyCheatCode;

function gameLoop() {
    klickitCats += (klickitCatsPerSecond * globalMultiplier) / 10;
    updateDisplay();
    updateGeneratorButtons();
}

document.addEventListener('DOMContentLoaded', () => {
    confirmResetBtn.addEventListener('click', resetGame);
    cancelResetBtn.addEventListener('click', () => { resetModal.style.display = 'none'; });
    catClickerContainer.addEventListener('click', (event) => {
        if (event.target.classList.contains('cat')) { clickCat(event); }
    });
    loadGame();
    drawGenerators();
    setInterval(gameLoop, 100); 
    setInterval(saveGame, 10000);
});