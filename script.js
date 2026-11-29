let globalWins = 0;
function addGlobalWin() {
	globalWins++;
	document.getElementById("global-wins").textContent = globalWins;
}

const catalog = new Array(
	{
		id: 1,
		icon: "💣",
		name: "1. Уклонение от гранаты",
		desc: "Уворачивайся от отскакивающей гранаты 15 секунд!",
	},
	{
		id: 2,
		icon: "🧠",
		name: "2. Крестики-нолики с ИИ",
		desc: "Тактическая битва 3×3 против умного алгоритма.",
	},
	{
		id: 3,
		icon: "🛡️",
		name: "3. Волна роботов",
		desc: "Сбей 15 наступающих роботов и защити базу.",
	},
	{
		id: 4,
		icon: "✊",
		name: "4. Камень-ножницы-бумага",
		desc: "Обыграй бота в классической дуэли до 3 очков.",
	},
	{
		id: 5,
		icon: "🔫",
		name: "5. Кибер-дуэль",
		desc: "Выстрели по зелёному сигналу быстрее сенсоров бота.",
	},
	{
		id: 6,
		icon: "🔐",
		name: "6. Взлом кода бота",
		desc: "Угадай секретное число от 1 до 100 по подсказкам.",
	},
	{
		id: 7,
		icon: "🔨",
		name: "7. Ударь крото-бота",
		desc: "Попади по 12 выпрыгивающим роботам за 20 секунд.",
	},
	{
		id: 8,
		icon: "💪",
		name: "8. Перетягивание каната",
		desc: "Перекликай гидравлический привод робота.",
	},
	{
		id: 9,
		icon: "💣",
		name: "9. Вирус-сапёр",
		desc: "Открой 12 безопасных секторов и не задень вирус.",
	},
);

const catalogGrid = document.getElementById("catalog-grid");
for (let i = 0; i < catalog.length; i++) {
	const item = catalog.at(i);
	const card = document.createElement("div");
	card.className = "card";
	const ic = document.createElement("div");
	ic.className = "card-icon";
	ic.textContent = item.icon;
	const h = document.createElement("h3");
	h.textContent = item.name;
	const p = document.createElement("p");
	p.textContent = item.desc;
	const a = document.createElement("a");
	a.href = "#arena-anchor";
	a.className = "btn-action";
	a.textContent = "Играть";
	a.onclick = () => switchGame(item.id);
	card.appendChild(ic);
	card.appendChild(h);
	card.appendChild(p);
	card.appendChild(a);
	catalogGrid.appendChild(card);
}

let tWaveSpawn = null,
	tWaveMove = null,
	tReact = null,
	tMoleSec = null,
	tMoleJump = null,
	tRopeBot = null,
	tGrenade = null;

function clearAllIntervals() {
	clearInterval(tWaveSpawn);
	clearInterval(tWaveMove);
	clearTimeout(tReact);
	clearInterval(tMoleSec);
	clearInterval(tMoleJump);
	clearInterval(tRopeBot);
	clearInterval(tGrenade);
}

function switchGame(id) {
	clearAllIntervals();
	for (let i = 1; i <= 9; i++) {
		document.getElementById("panel-" + i).classList.add("hidden");
	}
	document.getElementById("panel-" + id).classList.remove("hidden");
	const current = catalog.at(id - 1);
	document.getElementById("active-title").textContent = current.name;
	document.getElementById("active-desc").textContent = current.desc;
	if (id === 1) initHunt();
	if (id === 2) initTTT();
	if (id === 4) initRPS();
	if (id === 6) initCode();
	if (id === 7) buildMoleGrid();
	if (id === 8) initRope();
	if (id === 9) initVirus();
}

/* === ИГРА 1: УКЛОНЕНИЕ ОТ ГРАНАТ (ВЫБОР КОЛИЧЕСТВА) === */
let pX = 60,
	pY = 130,
	targetX = 60,
	targetY = 130;
let grenades = new Array();
let dodgeTime = 15,
	dodgeActive = false;

function initHunt() {
	clearInterval(tGrenade);
	const box = document.getElementById("hunt-box");
	const player = document.getElementById("player-unit");
	const info = document.getElementById("hunt-info");
	const countSelect = document.getElementById("bomb-count");

	if (!box || !player) return;

	// Удаляем старые бомбы с поля
	box.querySelectorAll(".grenade-unit").forEach(el => el.remove());
	grenades = new Array();

	const w = box.clientWidth || 500;
	const h = box.clientHeight || 300;

	pX = 60;
	pY = h / 2 - 19;
	targetX = pX;
	targetY = pY;

	player.textContent = "😎";
	player.style.left = pX + "px";
	player.style.top = pY + "px";

	// Создаём выбранное количество бомб
	const bombCount = countSelect ? Number(countSelect.value) : 1;
	for (let i = 0; i < bombCount; i++) {
		const el = document.createElement("div");
		el.className = "grenade-unit";
		el.textContent = "💣";

		const startX = w - 60 - (i % 2) * 40;
		const startY = 30 + ((i * 55) % Math.max(60, h - 60));
		const angle = Math.PI * 0.75 + i * 0.45;
		const speed = 13;

		el.style.left = startX + "px";
		el.style.top = startY + "px";
		box.appendChild(el);

		grenades.push({
			el: el,
			x: startX,
			y: startY,
			vx: Math.cos(angle) * speed,
			vy: Math.sin(angle) * speed,
		});
	}

	dodgeTime = 15.0;
	dodgeActive = true;
	info.textContent = "Продержись: 15.0 сек (бомб: " + bombCount + ")";

	function updateTarget(clientX, clientY) {
		const rect = box.getBoundingClientRect();
		targetX = clientX - rect.left - 19;
		targetY = clientY - rect.top - 19;
	}

	box.onmousemove = e => updateTarget(e.clientX, e.clientY);

	box.ontouchstart = e => {
		if (e.touches.length > 0) {
			updateTarget(e.touches[0].clientX, e.touches[0].clientY);
		}
	};

	box.ontouchmove = e => {
		e.preventDefault();
		if (e.touches.length > 0) {
			updateTarget(e.touches[0].clientX, e.touches[0].clientY);
		}
	};

	tGrenade = setInterval(() => {
		if (!dodgeActive) return;

		const maxW = (box.clientWidth || 500) - 38;
		const maxH = (box.clientHeight || 300) - 38;

		// Движение игрока за мышкой
		pX += (targetX - pX) * 0.5;
		pY += (targetY - pY) * 0.5;
		pX = Math.max(0, Math.min(maxW, pX));
		pY = Math.max(0, Math.min(maxH, pY));

		player.style.left = pX + "px";
		player.style.top = pY + "px";

		// Обновляем каждую бомбу
		for (let i = 0; i < grenades.length; i++) {
			const b = grenades.at(i);

			const dx = pX - b.x;
			const dy = pY - b.y;
			const dist = Math.hypot(dx, dy) || 1;
			b.vx += (dx / dist) * 0.42;
			b.vy += (dy / dist) * 0.42;

			const speed = Math.hypot(b.vx, b.vy);
			const maxSpeed = 16.5;
			if (speed > maxSpeed) {
				b.vx = (b.vx / speed) * maxSpeed;
				b.vy = (b.vy / speed) * maxSpeed;
			}

			b.x += b.vx;
			b.y += b.vy;

			if (b.x <= 0) {
				b.x = 0;
				b.vx = Math.abs(b.vx);
			} else if (b.x >= maxW) {
				b.x = maxW;
				b.vx = -Math.abs(b.vx);
			}

			if (b.y <= 0) {
				b.y = 0;
				b.vy = Math.abs(b.vy);
			} else if (b.y >= maxH) {
				b.y = maxH;
				b.vy = -Math.abs(b.vy);
			}

			b.el.style.left = b.x + "px";
			b.el.style.top = b.y + "px";

			// Проверка столкновения с игроком
			if (Math.hypot(pX - b.x, pY - b.y) < 28) {
				dodgeActive = false;
				clearInterval(tGrenade);
				player.textContent = "😵";
				b.el.textContent = "💥";
				info.textContent =
					"💥 Взрыв! Оставалось: " + dodgeTime.toFixed(1) + " сек";
				return;
			}
		}

		dodgeTime -= 0.025;
		if (dodgeTime <= 0) {
			dodgeActive = false;
			clearInterval(tGrenade);
			for (let i = 0; i < grenades.length; i++) {
				grenades.at(i).el.textContent = "💨";
			}
			info.textContent =
				"🏆 Победа! Ты увернулся от " + grenades.length + " бомб!";
			addGlobalWin();
		} else {
			info.textContent = "Продержись: " + dodgeTime.toFixed(1) + " сек";
		}
	}, 25);
}

let tttData = new Array(9).fill("");
let tttActive = true;
const tttLines = new Array(
	new Array(0, 1, 2),
	new Array(3, 4, 5),
	new Array(6, 7, 8),
	new Array(0, 3, 6),
	new Array(1, 4, 7),
	new Array(2, 5, 8),
	new Array(0, 4, 8),
	new Array(2, 4, 6),
);
function initTTT() {
	tttData = new Array(9).fill("");
	tttActive = true;
	document.getElementById("ttt-info").textContent = "Твой ход (❌)";
	renderTTT();
}
function renderTTT() {
	const grid = document.getElementById("ttt-grid");
	grid.innerHTML = "";
	for (let i = 0; i < 9; i++) {
		const cell = document.createElement("button");
		cell.className = "ttt-cell";
		cell.textContent = tttData.at(i);
		cell.onclick = () => stepTTT(i);
		grid.appendChild(cell);
	}
}
function checkTTT(sym) {
	for (let i = 0; i < tttLines.length; i++) {
		const l = tttLines.at(i);
		if (
			tttData.at(l.at(0)) === sym &&
			tttData.at(l.at(1)) === sym &&
			tttData.at(l.at(2)) === sym
		)
			return true;
	}
	return false;
}
function findBestTTT(sym) {
	for (let i = 0; i < tttLines.length; i++) {
		const l = tttLines.at(i);
		const vals = new Array(
			tttData.at(l.at(0)),
			tttData.at(l.at(1)),
			tttData.at(l.at(2)),
		);
		if (vals.filter(v => v === sym).length === 2 && vals.includes(""))
			return l.at(vals.indexOf(""));
	}
	return null;
}
function stepTTT(idx) {
	if (!tttActive || tttData.at(idx) !== "") return;
	tttData[idx] = "❌";
	renderTTT();
	if (checkTTT("❌")) {
		tttActive = false;
		document.getElementById("ttt-info").textContent = "🏆 Ты обыграл ИИ!";
		addGlobalWin();
		return;
	}
	if (!tttData.includes("")) {
		tttActive = false;
		document.getElementById("ttt-info").textContent = "🤝 Ничья!";
		return;
	}
	tttActive = false;
	document.getElementById("ttt-info").textContent = "🤖 Бот думает...";
	setTimeout(() => {
		let move = findBestTTT("⭕");
		if (move === null) move = findBestTTT("❌");
		if (move === null && tttData.at(4) === "") move = 4;
		if (move === null) {
			const free = new Array();
			for (let i = 0; i < 9; i++) if (tttData.at(i) === "") free.push(i);
			move = free.at(Math.floor(Math.random() * free.length));
		}
		tttData[move] = "⭕";
		renderTTT();
		if (checkTTT("⭕")) {
			document.getElementById("ttt-info").textContent = "🤖 Победил бот!";
			return;
		}
		if (!tttData.includes("")) {
			document.getElementById("ttt-info").textContent = "🤝 Ничья!";
			return;
		}
		tttActive = true;
		document.getElementById("ttt-info").textContent = "Твой ход (❌)";
	}, 300);
}

let waveHits = 0,
	waveHearts = 3,
	waveOn = false;
function startWave() {
	clearAllIntervals();
	document.querySelectorAll(".invader").forEach(el => el.remove());
	waveHits = 0;
	waveHearts = 3;
	waveOn = true;
	updateWaveText();
	tWaveSpawn = setInterval(() => {
		if (!waveOn) return;
		const box = document.getElementById("wave-box");
		const inv = document.createElement("button");
		inv.className = "invader";
		inv.textContent = new Array("👾", "🤖", "🛸").at(
			Math.floor(Math.random() * 3),
		);
		inv.style.top = "0px";
		inv.style.left =
			Math.floor(Math.random() * ((box.clientWidth || 480) - 60)) + 10 + "px";
		inv.onclick = () => {
			if (!waveOn) return;
			waveHits++;
			inv.remove();
			if (waveHits >= 15) {
				waveOn = false;
				clearAllIntervals();
				document.querySelectorAll(".invader").forEach(el => el.remove());
				document.getElementById("wave-info").textContent =
					"🏆 Волна отражена! Победа!";
				addGlobalWin();
			} else updateWaveText();
		};
		box.appendChild(inv);
	}, 850);
	tWaveMove = setInterval(() => {
		if (!waveOn) return;
		const box = document.getElementById("wave-box");
		const bottomLimit = (box.clientHeight || 300) - 52;
		document.querySelectorAll(".invader").forEach(inv => {
			const nextY = (parseFloat(inv.style.top) || 0) + 2.4;
			inv.style.top = nextY + "px";
			if (nextY >= bottomLimit) {
				inv.remove();
				waveHearts--;
				updateWaveText();
				if (waveHearts <= 0) {
					waveOn = false;
					clearAllIntervals();
					document.getElementById("wave-info").textContent =
						"💥 База прорвана!";
				}
			}
		});
	}, 40);
}
function updateWaveText() {
	const h = "❤️".repeat(Math.max(0, waveHearts)) || "💔";
	document.getElementById("wave-info").textContent =
		"Сбито: " + waveHits + " / 15 | Жизни: " + h;
}

let rpsMeScore = 0,
	rpsAiScore = 0,
	rpsOver = false;
function initRPS() {
	rpsMeScore = 0;
	rpsAiScore = 0;
	rpsOver = false;
	document.getElementById("rps-me").textContent = "❓";
	document.getElementById("rps-ai").textContent = "🤖";
	document.getElementById("rps-info").textContent =
		"Счёт до 3 побед: Ты 0 — 0 Бот";
}
function playRPS(choice) {
	if (rpsOver) return;
	const ai = new Array("✊", "✌️", "🖐️").at(Math.floor(Math.random() * 3));
	document.getElementById("rps-me").textContent = choice;
	document.getElementById("rps-ai").textContent = ai;
	let res = "Ничья в раунде!";
	if (
		(choice === "✊" && ai === "✌️") ||
		(choice === "✌️" && ai === "🖐️") ||
		(choice === "🖐️" && ai === "✊")
	) {
		rpsMeScore++;
		res = "Ты взял раунд!";
	} else if (choice !== ai) {
		rpsAiScore++;
		res = "Бот взял раунд!";
	}
	if (rpsMeScore >= 3) {
		rpsOver = true;
		document.getElementById("rps-info").textContent =
			"🏆 Ты победил (" + rpsMeScore + ":" + rpsAiScore + ")!";
		addGlobalWin();
	} else if (rpsAiScore >= 3) {
		rpsOver = true;
		document.getElementById("rps-info").textContent =
			"🤖 Бот победил (" + rpsMeScore + ":" + rpsAiScore + ")!";
	} else
		document.getElementById("rps-info").textContent =
			res + " Счёт: Ты " + rpsMeScore + " — " + rpsAiScore + " Бот";
}

let reactStage = "idle",
	reactStart = 0;
function startReaction() {
	clearTimeout(tReact);
	const pad = document.getElementById("react-pad");
	pad.className = "reaction-pad pad-wait";
	pad.textContent = "ЖДИ ЗЕЛЁНЫЙ СИГНАЛ...";
	reactStage = "wait";
	tReact = setTimeout(
		() => {
			reactStage = "go";
			reactStart = Date.now();
			pad.className = "reaction-pad pad-go";
			pad.textContent = "🔥 ОГОНЬ! ЖМИ СЕЙЧАС! 🔥";
		},
		Math.floor(Math.random() * 2500) + 1200,
	);
}
function pressReaction() {
	const pad = document.getElementById("react-pad");
	if (reactStage === "wait") {
		clearTimeout(tReact);
		reactStage = "idle";
		pad.className = "reaction-pad pad-idle";
		pad.textContent = "❌ Фальстарт! Нажал раньше сигнала.";
	} else if (reactStage === "go") {
		const myTime = ((Date.now() - reactStart) / 1000).toFixed(3);
		const botTime = (0.29 + Math.random() * 0.13).toFixed(3);
		reactStage = "idle";
		pad.className = "reaction-pad pad-idle";
		if (parseFloat(myTime) < parseFloat(botTime)) {
			pad.textContent =
				"🏆 ПОБЕДА! Твоё время: " + myTime + "с (Бот: " + botTime + "с)";
			addGlobalWin();
		} else
			pad.textContent =
				"🤖 БОТ БЫСТРЕЕ! Твоё время: " + myTime + "с (Бот: " + botTime + "с)";
	}
}

let codeSecret = 42,
	codeTries = 7;
function initCode() {
	codeSecret = Math.floor(Math.random() * 100) + 1;
	codeTries = 7;
	document.getElementById("code-input").value = "";
	document.getElementById("code-info").textContent = "Осталось попыток: 7";
}
function submitCode() {
	if (codeTries <= 0) return;
	const val = Number(document.getElementById("code-input").value);
	if (!val || val < 1 || val > 100) {
		document.getElementById("code-info").textContent =
			"Введи число от 1 до 100!";
		return;
	}
	codeTries--;
	const info = document.getElementById("code-info");
	if (val === codeSecret) {
		codeTries = 0;
		info.textContent = "🏆 Код " + codeSecret + " взломан!";
		addGlobalWin();
	} else if (codeTries === 0)
		info.textContent = "💥 Попытки кончились! Было число " + codeSecret;
	else if (val < codeSecret)
		info.textContent = "⬆️ БОЛЬШЕ чем " + val + ". Попыток: " + codeTries;
	else info.textContent = "⬇️ МЕНЬШЕ чем " + val + ". Попыток: " + codeTries;
}

let moleHits = 0,
	moleSec = 20,
	moleCurrent = -1,
	moleOn = false;
function buildMoleGrid() {
	const grid = document.getElementById("mole-grid");
	grid.innerHTML = "";
	for (let i = 0; i < 9; i++) {
		const hole = document.createElement("button");
		hole.className = "mole-btn";
		hole.id = "mole-" + i;
		hole.textContent = "🕳️";
		hole.onclick = () => hitMole(i);
		grid.appendChild(hole);
	}
}
function startMole() {
	clearAllIntervals();
	buildMoleGrid();
	moleHits = 0;
	moleSec = 20;
	moleOn = true;
	document.getElementById("mole-info").textContent =
		"Попаданий: 0 / 12 | Время: 20с";
	tMoleJump = setInterval(() => {
		if (!moleOn) return;
		for (let i = 0; i < 9; i++)
			document.getElementById("mole-" + i).textContent = "🕳️";
		moleCurrent = Math.floor(Math.random() * 9);
		document.getElementById("mole-" + moleCurrent).textContent = "🤖";
	}, 650);
	tMoleSec = setInterval(() => {
		if (!moleOn) return;
		moleSec--;
		document.getElementById("mole-info").textContent =
			"Попаданий: " + moleHits + " / 12 | Время: " + moleSec + "с";
		if (moleSec <= 0) {
			moleOn = false;
			clearAllIntervals();
			document.getElementById("mole-info").textContent =
				"⏱️ Время вышло! Счёт: " + moleHits;
		}
	}, 1000);
}
function hitMole(idx) {
	if (!moleOn || idx !== moleCurrent) return;
	moleHits++;
	moleCurrent = -1;
	document.getElementById("mole-" + idx).textContent = "💥";
	if (moleHits >= 12) {
		moleOn = false;
		clearAllIntervals();
		document.getElementById("mole-info").textContent = "🏆 12 роботов поймано!";
		addGlobalWin();
	} else
		document.getElementById("mole-info").textContent =
			"Попаданий: " + moleHits + " / 12 | Время: " + moleSec + "с";
}

let ropeVal = 50,
	ropeOn = false;
function initRope() {
	clearInterval(tRopeBot);
	ropeVal = 50;
	ropeOn = false;
	document.getElementById("rope-bar").style.width = "50%";
	document.getElementById("rope-info").textContent =
		"Нажми кнопку, чтобы начать!";
}
function pullRope() {
	if (!ropeOn && ropeVal === 50) {
		ropeOn = true;
		document.getElementById("rope-info").textContent = "Кликай быстрее!";
		tRopeBot = setInterval(() => {
			if (ropeOn) {
				ropeVal -= 2.3;
				renderRope();
			}
		}, 120);
	}
	if (ropeOn) {
		ropeVal += 4.6;
		renderRope();
	}
}
function renderRope() {
	ropeVal = Math.max(0, Math.min(100, ropeVal));
	document.getElementById("rope-bar").style.width = ropeVal + "%";
	if (ropeVal >= 100) {
		ropeOn = false;
		clearInterval(tRopeBot);
		document.getElementById("rope-info").textContent =
			"🏆 Ты перетянул робота!";
		addGlobalWin();
	} else if (ropeVal <= 0) {
		ropeOn = false;
		clearInterval(tRopeBot);
		document.getElementById("rope-info").textContent = "🤖 Робот сильнее!";
	}
}

let virusBombs = new Array(),
	virusOpened = 0,
	virusOver = false;
function initVirus() {
	virusBombs = new Array();
	virusOpened = 0;
	virusOver = false;
	while (virusBombs.length < 4) {
		const r = Math.floor(Math.random() * 16);
		if (!virusBombs.includes(r)) virusBombs.push(r);
	}
	const grid = document.getElementById("virus-grid");
	grid.innerHTML = "";
	for (let i = 0; i < 16; i++) {
		const cell = document.createElement("button");
		cell.className = "virus-cell";
		cell.textContent = "❓";
		cell.onclick = () => stepVirus(i, cell);
		grid.appendChild(cell);
	}
	document.getElementById("virus-info").textContent =
		"Открой 12 чистых ячеек (спрятано 4 вируса)";
}
function stepVirus(idx, cell) {
	if (virusOver || cell.disabled) return;
	cell.disabled = true;
	if (virusBombs.includes(idx)) {
		virusOver = true;
		cell.textContent = "🦠";
		cell.classList.add("v-bad");
		document.getElementById("virus-info").textContent =
			"💥 Вирус активирован! Поражение.";
	} else {
		virusOpened++;
		cell.textContent = "✅";
		cell.classList.add("v-ok");
		if (virusOpened >= 12) {
			virusOver = true;
			document.getElementById("virus-info").textContent =
				"🏆 Все 12 чистых ячеек открыты!";
			addGlobalWin();
		} else
			document.getElementById("virus-info").textContent =
				"Открыто: " + virusOpened + " / 12";
	}
}
