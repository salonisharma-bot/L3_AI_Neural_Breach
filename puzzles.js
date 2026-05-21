const PuzzleGenerator = {

    // ── RIDDLE BANK (15 cyberpunk-flavored riddles) ───────────────────────
    riddles: [
        { q: "I have keys but no locks. I have a space but no room. You can enter, but never leave. What am I?", a: "keyboard" },
        { q: "The more of me there is, the less you see. What am I?", a: "darkness" },
        { q: "I am always hungry, I must always be fed. The finger I touch, will soon turn red. What am I?", a: "fire" },
        { q: "What can travel around the world while staying in a corner?", a: "stamp" },
        { q: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?", a: "echo" },
        { q: "I run without legs, carry data without hands, and die if you pull my power. What am I?", a: "server" },
        { q: "I protect you without a weapon, I watch you without eyes, I live in your machine but have no brain. What am I?", a: "firewall" },
        { q: "Hackers fear me, admins love me, and every system needs me. I am a series of letters, numbers, and symbols. What am I?", a: "password" },
        { q: "I can be cracked, mined, and stolen — yet I have no physical form. I make millionaires and bankrupts overnight. What am I?", a: "bitcoin" },
        { q: "I hold a billion secrets yet tell you nothing. Feed me a question and I'll give you a clue. What am I?", a: "database" },
        { q: "The more you take, the more you leave behind. What am I?", a: "footsteps" },
        { q: "I have cities, but no houses live there. I have mountains, but no trees grow there. I have water, but no fish swim there. I have roads, but no cars drive there. What am I?", a: "map" },
        { q: "Born in the lab, feared on the street. I multiply in silence and vanish without a trace. What am I?", a: "virus" },
        { q: "Every node whispers my name when they connect. Without me, the internet is blind. What am I?", a: "protocol" },
        { q: "I am invisible yet everywhere online. I watch what you click, read what you type, and sell it while you sleep. What am I?", a: "tracker" }
    ],

    // ── CIPHER ───────────────────────────────────────────────────────────
    generateCipher() {
        const words = ["PROTOCOL", "NETWORK", "GATEWAY", "FIREWALL", "TERMINAL",
                       "ENCRYPT", "PHANTOM", "BACKDOOR", "ROOTKIT", "EXPLOIT"];
        const word  = words[Math.floor(Math.random() * words.length)];
        const shift = Math.floor(Math.random() * 10) + 2;   // shift 2–11

        let encrypted = "";
        for (let i = 0; i < word.length; i++) {
            const code = word.charCodeAt(i);
            encrypted += String.fromCharCode(((code - 65 + shift) % 26) + 65);
        }

        // Build a mini alphabet hint: A→D, B→E … (3 examples)
        const exCount = 3;
        const examples = Array.from({ length: exCount }, (_, k) => {
            const from = String.fromCharCode(65 + k);
            const to   = String.fromCharCode(((k + shift) % 26) + 65);
            return `${from}→${to}`;
        }).join("  ");

        return {
            type: "CIPHER",
            hint: `DECRYPT THIS MESSAGE: ${encrypted}`,
            visual: `Caesar shift applied. Sample map: ${examples}\nType the original plaintext word.`,
            answer: word.toLowerCase(),
            description: "An encrypted data packet intercepted on the main uplink."
        };
    },

    // ── NUMBER SEQUENCE ──────────────────────────────────────────────────
    generateSequence() {
        const seqType = Math.floor(Math.random() * 5);
        let seq, answer, label;

        if (seqType === 0) {
            // Arithmetic: show 4 terms, answer is the 5th
            const start = Math.floor(Math.random() * 10) + 1;
            const diff  = Math.floor(Math.random() * 8) + 2;
            seq    = [start, start+diff, start+diff*2, start+diff*3];
            answer = start + diff * 4;
            label  = "ARITHMETIC PROGRESSION";

        } else if (seqType === 1) {
            // Fibonacci-like
            const a = Math.floor(Math.random() * 5) + 1;
            const b = Math.floor(Math.random() * 5) + 2;
            seq    = [a, b, a+b, a+2*b, 2*a+3*b];
            answer = 3*a + 5*b;
            label  = "FIBONACCI VARIANT";

        } else if (seqType === 2) {
            // Squares: show 4 terms, answer is the 5th
            const offset = Math.floor(Math.random() * 3) + 1;
            seq    = [offset**2, (offset+1)**2, (offset+2)**2, (offset+3)**2];
            answer = (offset+4)**2;
            label  = "SQUARE SERIES";

        } else if (seqType === 3) {
            // Alternating add/subtract
            const start = Math.floor(Math.random() * 20) + 10;
            const big = Math.floor(Math.random() * 6) + 5;
            const sml = Math.floor(Math.random() * 3) + 1;
            seq    = [start, start+big, start+big-sml, start+big*2-sml, start+big*2-sml*2];
            answer = start + big*3 - sml*2;
            label  = "ALTERNATING DELTA";

        } else {
            // Multiply then subtract
            const start = Math.floor(Math.random() * 3) + 2;
            seq    = [start, start*2-1, (start*2-1)*2-1, ((start*2-1)*2-1)*2-1];
            answer = seq[3]*2-1;
            label  = "DOUBLE-MINUS PATTERN";
        }

        // Show 4 terms, hide the 5th (or last if only 4)
        const shown  = seq.slice(0, 4);
        const visual = shown.join("  →  ") + "  →  [ ? ]";

        return {
            type: "SEQUENCE",
            hint: `PREDICT NEXT VALUE  [ ${label} ]`,
            visual,
            answer: answer.toString(),
            description: "A rhythmic pulse detected in the data stream. Find the missing cycle."
        };
    },

    // ── BINARY / HEX ────────────────────────────────────────────────────
    generateBinary() {
        const useHex = Math.random() > 0.5;

        if (useHex) {
            const num    = Math.floor(Math.random() * 200) + 20;
            const hexStr = num.toString(16).toUpperCase().padStart(2, '0');
            return {
                type: "HEX",
                hint: `CONVERT HEX TO DECIMAL: 0x${hexStr}`,
                visual: `Hex digits: 0-9 = 0-9,  A=10,  B=11,  C=12,  D=13,  E=14,  F=15\nValue = leftDigit × 16  +  rightDigit`,
                answer: num.toString(),
                description: "A raw hexadecimal fragment recovered from volatile memory."
            };
        } else {
            const num    = Math.floor(Math.random() * 60) + 4;
            const binary = num.toString(2);
            return {
                type: "BINARY",
                hint: `CONVERT BINARY TO DECIMAL: ${binary}`,
                visual: `Each bit position: ... 32  16  8  4  2  1\nRead right-to-left, sum the 1s.`,
                answer: num.toString(),
                description: "A raw binary fragment extracted from the core buffer."
            };
        }
    },

    // ── SYMBOL PATTERN ──────────────────────────────────────────────────
    generatePattern() {
        const patternDefs = [
            // AB repeating: A B A B A → A
            { icons: ["▲", "▼"], names: ["up", "down"],
              build: (ic, nm) => ({ v: `${ic[0]}  ${ic[1]}  ${ic[0]}  ${ic[1]}  ${ic[0]}  [ ? ]`, a: nm[1] }) },
            // AAB AAB: A A B A A → B
            { icons: ["◄", "►"], names: ["left", "right"],
              build: (ic, nm) => ({ v: `${ic[0]}  ${ic[0]}  ${ic[1]}  ${ic[0]}  ${ic[0]}  [ ? ]`, a: nm[1] }) },
            // Ascending size: small medium large small → medium
            { icons: ["·", "○", "●"], names: ["dot", "circle", "solid"],
              build: (ic, nm) => ({ v: `${ic[0]}  ${ic[1]}  ${ic[2]}  ${ic[0]}  [ ? ]`, a: nm[1] }) },
            // Pair swap: A B B A A → B
            { icons: ["▣", "▢"], names: ["solid", "hollow"],
              build: (ic, nm) => ({ v: `${ic[0]}  ${ic[1]}  ${ic[1]}  ${ic[0]}  ${ic[0]}  [ ? ]`, a: nm[1] }) },
            // Triple: A A A B B B A → A
            { icons: ["★", "☆"], names: ["star", "empty"],
              build: (ic, nm) => ({ v: `${ic[0]}  ${ic[0]}  ${ic[0]}  ${ic[1]}  ${ic[1]}  ${ic[1]}  [ ? ]`, a: nm[0] }) }
        ];

        const def  = patternDefs[Math.floor(Math.random() * patternDefs.length)];
        const built = def.build(def.icons, def.names);

        return {
            type: "PATTERN",
            hint: "IDENTIFY THE NEXT ELEMENT IN THE SEQUENCE:",
            visual: built.v + `\nValid answers: ${def.names.join(" / ")}`,
            answer: built.a,
            description: "A rhythmic data flow detected in the buffer. Reconstruct the pattern."
        };
    },

    // ── LOGIC GATE ──────────────────────────────────────────────────────
    generateLogicGate() {
        const gates = [
            {
                name: "AND",
                desc: "AND gate: output is 1 only when BOTH inputs are 1.",
                cases: [
                    { a: 1, b: 1, out: 1 }, { a: 1, b: 0, out: 0 },
                    { a: 0, b: 1, out: 0 }, { a: 0, b: 0, out: 0 }
                ]
            },
            {
                name: "OR",
                desc: "OR gate: output is 1 when AT LEAST ONE input is 1.",
                cases: [
                    { a: 1, b: 0, out: 1 }, { a: 0, b: 0, out: 0 },
                    { a: 1, b: 1, out: 1 }, { a: 0, b: 1, out: 1 }
                ]
            },
            {
                name: "XOR",
                desc: "XOR gate: output is 1 only when inputs are DIFFERENT.",
                cases: [
                    { a: 1, b: 1, out: 0 }, { a: 0, b: 0, out: 0 },
                    { a: 1, b: 0, out: 1 }, { a: 0, b: 1, out: 1 }
                ]
            },
            {
                name: "NAND",
                desc: "NAND gate: output is 0 only when BOTH inputs are 1.",
                cases: [
                    { a: 1, b: 1, out: 0 }, { a: 1, b: 0, out: 1 },
                    { a: 0, b: 1, out: 1 }, { a: 0, b: 0, out: 1 }
                ]
            }
        ];

        const gate  = gates[Math.floor(Math.random() * gates.length)];
        // Pick 2 shown rows, hide the 3rd
        const shown   = gate.cases.slice(0, 2);
        const mystery = gate.cases[2 + Math.floor(Math.random() * 2)];

        const rows = shown.map(c => `  A=${c.a}  B=${c.b}  →  OUT=${c.out}`).join("\n");
        const question = `  A=${mystery.a}  B=${mystery.b}  →  OUT=?`;

        return {
            type: "LOGIC",
            hint: `${gate.name} GATE TRUTH TABLE — what is the output?`,
            visual: `${gate.desc}\n\nKnown rows:\n${rows}\n\nSolve:\n${question}`,
            answer: mystery.out.toString(),
            description: "A logic circuit fragment recovered from the encryption core."
        };
    },

    // ── ANAGRAM ─────────────────────────────────────────────────────────
    generateAnagram() {
        const wordList = [
            { word: "HACKER",   clue: "someone who breaks into systems" },
            { word: "VIRUS",    clue: "malicious self-replicating code" },
            { word: "ROUTER",   clue: "a device that forwards data packets" },
            { word: "KERNEL",   clue: "the core of an operating system" },
            { word: "SOCKET",   clue: "an endpoint for network communication" },
            { word: "BUFFER",   clue: "temporary memory storage area" },
            { word: "PACKET",   clue: "unit of data transmitted over a network" },
            { word: "CIPHER",   clue: "an algorithm for encryption" },
            { word: "SCRIPT",   clue: "automated code sequence" },
            { word: "DAEMON",   clue: "a background process in Unix systems" }
        ];

        const entry = wordList[Math.floor(Math.random() * wordList.length)];
        // Shuffle the word's letters
        const scrambled = entry.word.split('').sort(() => Math.random() - 0.5).join('');

        return {
            type: "ANAGRAM",
            hint: `UNSCRAMBLE THIS WORD: ${scrambled}`,
            visual: `Clue: ${entry.clue}\n(Letters: ${entry.word.length})`,
            answer: entry.word.toLowerCase(),
            description: "A jumbled transmission received on an open channel."
        };
    },

    // ── RIDDLE WRAPPER ───────────────────────────────────────────────────
    generateRiddle() {
        const riddle = this.riddles[Math.floor(Math.random() * this.riddles.length)];
        return {
            type: "RIDDLE",
            hint: riddle.q,
            answer: riddle.a.toLowerCase(),
            description: "A cryptic message transmitted from the AI core."
        };
    },

    // ── ROOM BUILDER ─────────────────────────────────────────────────────
    createRoom(level) {
        const roomNames = ["DATA_NODE", "CORE_PROCESSOR", "MEMORY_BANK",
                           "FIREWALL_ZIGGURAT", "NEURAL_LINK", "SHADOW_NET",
                           "QUANTUM_VAULT", "ZERO_DAY_HUB"];
        const name = roomNames[level % roomNames.length] + "_" + Math.floor(Math.random() * 9999);

        const puzzles = [];
        // Ramp up: level 1 = 2 puzzles, level 3+ = up to 4
        const puzzleCount = Math.min(2 + Math.floor(level / 2), 4);

        const types = ["CIPHER", "SEQUENCE", "BINARY", "RIDDLE", "PATTERN", "LOGIC", "ANAGRAM"];
        const items = ["ENCRYPTED_KEY", "DATA_FRAGMENT", "SYSLOG_DECRYPTOR",
                       "CORE_ACCESS_CARD", "NEURAL_LINK_STABILIZER", "ZERO_DAY_EXPLOIT"];

        // Ensure no duplicate types in the same room
        const usedTypes = new Set();
        for (let i = 0; i < puzzleCount; i++) {
            let type;
            let attempts = 0;
            do {
                type = types[Math.floor(Math.random() * types.length)];
                attempts++;
            } while (usedTypes.has(type) && attempts < 20);
            usedTypes.add(type);

            let p;
            switch (type) {
                case "CIPHER":   p = this.generateCipher();    break;
                case "SEQUENCE": p = this.generateSequence();  break;
                case "BINARY":   p = this.generateBinary();    break;
                case "PATTERN":  p = this.generatePattern();   break;
                case "LOGIC":    p = this.generateLogicGate(); break;
                case "ANAGRAM":  p = this.generateAnagram();   break;
                default:         p = this.generateRiddle();    break;
            }

            p.id = `node_0x${(level * 10 + i).toString(16)}`;

            if (Math.random() > 0.5) {
                p.item = items[Math.floor(Math.random() * items.length)];
                p.description += ` Contains: [${p.item}].`;
            }

            puzzles.push(p);
        }

        return { name, puzzles, unlocked: false };
    }
};
