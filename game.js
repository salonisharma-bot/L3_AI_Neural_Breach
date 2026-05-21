console.log("NEURAL BREACH CORE: Initializing...");

class Game {
    constructor() {
        this.level = 1;
        this.currentRoom = null;
        this.inventory = new Set();
        this.solvedPuzzles = new Set();
        this.startTime = Date.now();
        this.focusedPuzzle = null;
        this.discoveredClues = new Set();

        // DOM Elements
        this.terminalOutput = document.getElementById('terminal-output');
        this.terminalInput  = document.getElementById('terminal-input');
        this.roomViewport   = document.getElementById('room-objects');
        this.roomNameEl     = document.getElementById('room-name');
        this.timerEl        = document.getElementById('game-timer');
        this.inventoryList  = document.getElementById('inventory-list');
        this.hintEl         = document.getElementById('hint-text');
        this.threatEl       = document.getElementById('threat-level');
        this.errorFlash     = document.getElementById('error-flash');

        this.init();
    }

    init() {
        try {
            this.loadProgress();
            this.setupEventListeners();
            this.startTimer();
            this.loadRoom();
            this.writeToTerminal("NEURAL LINK ESTABLISHED.", "cyan");
            this.writeToTerminal("Objective: Breach the system core. Solve all nodes to proceed.");
        } catch (err) {
            console.error(err);
            this.writeToTerminal("CRITICAL ERROR: " + err.message, "error");
        }
    }

    setupEventListeners() {
        this.terminalInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const cmd = this.terminalInput.value.trim();
                this.handleCommand(cmd);
                this.terminalInput.value = '';
            }
        });

        document.addEventListener('click', () => this.terminalInput.focus());
    }

    startTimer() {
        setInterval(() => {
            const elapsed = Date.now() - this.startTime;
            const h = Math.floor(elapsed / 3600000).toString().padStart(2, '0');
            const m = Math.floor((elapsed % 3600000) / 60000).toString().padStart(2, '0');
            const s = Math.floor((elapsed % 60000) / 1000).toString().padStart(2, '0');
            this.timerEl.innerText = `${h}:${m}:${s}`;
        }, 1000);
    }

    loadRoom() {
        this.currentRoom = PuzzleGenerator.createRoom(this.level);
        this.solvedPuzzles.clear();
        this.focusedPuzzle = null;
        this.roomNameEl.innerText = this.currentRoom.name;
        this.setThreatLevel('LOW');
        this.renderRoomObjects();
        this.writeToTerminal(`Entering room: ${this.currentRoom.name}...`, "magenta");
        if (window.digitalCore) window.digitalCore.updateCore(1, 0xff6b35);
    }

    generatePosition() {
        return {
            x: 8 + Math.random() * 72,
            y: 8 + Math.random() * 72
        };
    }

    renderRoomObjects() {
        this.roomViewport.innerHTML = '';
        this.currentRoom.puzzles.forEach((p, index) => {
            const obj = document.createElement('div');
            obj.className = 'room-object';
            obj.id = p.id;

            const pos = this.generatePosition();
            obj.style.left = `${pos.x}%`;
            obj.style.top  = `${pos.y}%`;

            // Corner bracket bottom-right
            const cornerBR = document.createElement('span');
            cornerBR.className = 'corner-br';
            obj.appendChild(cornerBR);

            const label  = document.createElement('div');
            label.className = 'node-label';
            label.innerText = `0x0${index}`;

            const status = document.createElement('div');
            status.className = 'node-status';
            status.innerText = '⬡';

            obj.appendChild(label);
            obj.appendChild(status);

            obj.onclick = (e) => {
                e.stopPropagation();
                this.inspectObject(p.id);
            };

            this.roomViewport.appendChild(obj);
        });
    }

    writeToTerminal(text, type = "") {
        const line = document.createElement('div');
        line.className = `line ${type}`;
        this.terminalOutput.appendChild(line);

        // Typewriter effect
        let i = 0;
        const speed = type === 'error' ? 15 : 18;
        const interval = setInterval(() => {
            line.innerText += text[i];
            i++;
            if (i >= text.length) {
                clearInterval(interval);
                this.terminalOutput.scrollTop = this.terminalOutput.scrollHeight;
            }
        }, speed);

        this.playSound(type === "error" ? 150 : (type === "cyan" ? 520 : 440), 0.05);
    }

    handleCommand(rawCmd) {
        const parts = rawCmd.toLowerCase().split(' ');
        const cmd   = parts[0];
        const arg   = parts.slice(1).join(' ');

        this.writeToTerminal(`> ${rawCmd}`, "dim");

        switch (cmd) {
            case 'help':
                this.writeToTerminal("Commands: help, scan, inspect [id], solve [ans], unlock, reset, clear");
                break;
            case 'scan':
                this.writeToTerminal(`Detected ${this.currentRoom.puzzles.length} anomalies:`, "cyan");
                this.scanFlashNodes();
                this.currentRoom.puzzles.forEach(p => {
                    const status = this.solvedPuzzles.has(p.id) ? "✓ CLEARED" : "✗ LOCKED";
                    const type   = this.solvedPuzzles.has(p.id) ? "green" : "yellow";
                    this.writeToTerminal(` — ${p.id}: ${status}`, type);
                });
                this.setThreatLevel('MEDIUM');
                break;
            case 'inspect':
                this.inspectObject(arg);
                break;
            case 'solve':
                this.solvePuzzle(arg);
                break;
            case 'unlock':
                this.attemptExit();
                break;
            case 'reset':
                if (confirm("REBOOT SYSTEM? ALL PROGRESS WILL BE PURGED.")) {
                    localStorage.removeItem('neuralBreachProgress');
                    location.reload();
                }
                break;
            case 'clear':
                this.terminalOutput.innerHTML = '';
                break;
            default:
                this.writeToTerminal(`Unknown command: '${cmd}'. Type 'help'.`, "error");
                this.triggerErrorFlash();
        }
    }

    inspectObject(id) {
        const puzzle = this.currentRoom.puzzles.find(p => p.id === id);
        if (!puzzle) {
            this.writeToTerminal(`Object '${id}' not found. Use 'scan' to list nodes.`, "error");
            this.triggerErrorFlash();
            return;
        }

        this.focusedPuzzle = puzzle;
        this.writeToTerminal(`Inspecting ${id}...`, "cyan");
        this.writeToTerminal(puzzle.description);

        if (puzzle.item && !this.inventory.has(puzzle.item)) {
            this.addToInventory(puzzle.item);
        }

        if (this.solvedPuzzles.has(id)) {
            this.writeToTerminal("Node status: DECRYPTED ✓", "green");
        } else {
            this.writeToTerminal(`CHALLENGE: ${puzzle.hint}`, "yellow");
            if (puzzle.visual) {
                this.writeToTerminal(puzzle.visual, "visual-box");
            }
            this.hintEl.innerText = `INPUT ANSWER FOR ${id.toUpperCase()}`;
        }
    }

    addToInventory(item) {
        this.inventory.add(item);
        this.writeToTerminal(`[SYSTEM] Added to Storage Bank: ${item}`, "magenta");
        this.updateInventoryUI();
        this.playSound(680, 0.12);
        this.saveProgress();
    }

    updateInventoryUI() {
        this.inventoryList.innerHTML = '';
        if (this.inventory.size === 0) {
            this.inventoryList.innerHTML = '<li class="empty-slot">EMPTY</li>';
            return;
        }
        this.inventory.forEach(item => {
            const li = document.createElement('li');
            li.className = 'inventory-item';
            li.innerText = item;
            this.inventoryList.appendChild(li);
        });
    }

    solvePuzzle(answer) {
        if (!this.focusedPuzzle) {
            this.writeToTerminal("No node focused. Use 'inspect [id]' first.", "error");
            this.triggerErrorFlash();
            return;
        }

        if (this.solvedPuzzles.has(this.focusedPuzzle.id)) {
            this.writeToTerminal("This node is already cleared.", "cyan");
            return;
        }

        if (answer === this.focusedPuzzle.answer) {
            this.solvedPuzzles.add(this.focusedPuzzle.id);
            this.writeToTerminal("✓ DECRYPTION SUCCESSFUL.", "green");
            this.playSound(880, 0.2);

            // Ripple + solved styling on node
            const obj = document.getElementById(this.focusedPuzzle.id);
            if (obj) {
                obj.classList.add('solved', 'ripple');
                const statusEl = obj.querySelector('.node-status');
                if (statusEl) statusEl.innerText = '✓';
                setTimeout(() => obj.classList.remove('ripple'), 600);
            }

            const remaining = this.currentRoom.puzzles.length - this.solvedPuzzles.size;
            if (remaining > 0) {
                this.writeToTerminal(`${remaining} node(s) remaining.`, "dim");
            }

            if (this.solvedPuzzles.size === this.currentRoom.puzzles.length) {
                this.writeToTerminal("ALL NODES CLEARED. Type 'unlock' to breach the next sector.", "magenta");
                this.setThreatLevel('HIGH');
                if (window.digitalCore) window.digitalCore.updateCore(3, 0xb537f2);
            }
        } else {
            this.writeToTerminal("✗ ACCESS DENIED. Incorrect sequence.", "error");
            this.playSound(100, 0.3);
            this.triggerErrorFlash();
        }
    }

    attemptExit() {
        if (this.solvedPuzzles.size === this.currentRoom.puzzles.length) {
            this.showCredits();
            this.level++;
            this.saveProgress();
            setTimeout(() => {
                this.loadRoom();
                document.getElementById('credits-screen').classList.add('hidden');
            }, 5000);
        } else {
            const remaining = this.currentRoom.puzzles.length - this.solvedPuzzles.size;
            this.writeToTerminal(`LOCKED: ${remaining} anomalies must be cleared before exit.`, "error");
            this.triggerErrorFlash();
        }
    }

    showCredits() {
        this.writeToTerminal("─── SECTOR BREACHED ───", "magenta");
        this.writeToTerminal("Lead Operative: USER", "cyan");
        this.writeToTerminal("AI Architect:   ANTIGRAVITY", "cyan");
        this.writeToTerminal("Status: EVOLUTION IN PROGRESS", "green");

        const credits = document.getElementById('credits-screen');
        credits.classList.remove('hidden');
        this.playSound(200, 0.5);
    }

    saveProgress() {
        localStorage.setItem('neuralBreachProgress', JSON.stringify({
            level: this.level,
            inventory: Array.from(this.inventory)
        }));
    }

    loadProgress() {
        const saved = localStorage.getItem('neuralBreachProgress');
        if (saved) {
            const data = JSON.parse(saved);
            this.level     = data.level || 1;
            this.inventory = new Set(data.inventory || []);
            this.writeToTerminal(`RESTORING SESSION: LEVEL ${this.level}`, "cyan");
            this.updateInventoryUI();
        } else {
            this.level     = 1;
            this.inventory = new Set();
        }
        this.solvedPuzzles = new Set();
    }

    // ─── Visual Feedback ───
    triggerErrorFlash() {
        if (!this.errorFlash) return;
        this.errorFlash.classList.add('active');
        setTimeout(() => this.errorFlash.classList.remove('active'), 280);
    }

    scanFlashNodes() {
        const nodes = this.roomViewport.querySelectorAll('.room-object');
        nodes.forEach((node, i) => {
            setTimeout(() => {
                node.classList.add('scan-flash');
                setTimeout(() => node.classList.remove('scan-flash'), 300);
            }, i * 120);
        });
    }

    setThreatLevel(level) {
        if (!this.threatEl) return;
        this.threatEl.innerText = level;
        this.threatEl.className = 'value pulse';
        if (level === 'LOW')    this.threatEl.classList.add('threat-low');
        if (level === 'MEDIUM') this.threatEl.classList.add('threat-medium');
        if (level === 'HIGH')   this.threatEl.classList.add('threat-high');
    }

    playSound(freq, duration) {
        try {
            const ctx  = new (window.AudioContext || window.webkitAudioContext)();
            const osc  = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, ctx.currentTime);

            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();
            osc.stop(ctx.currentTime + duration);
        } catch (e) {
            // Audio context blocked
        }
    }
}

// ─── Start ───
window.onload = () => { new Game(); };
