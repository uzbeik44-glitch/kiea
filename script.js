// Game Data Structure
const gameData = {
  user: null,
  currentLevel: 1,
  maxLevel: 100,
  unlockedLevels: 1,
  dailyReward: {
    lastClaimed: null,
    coins: 0,
  },
  gameState: {
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    totalPairs: 0,
    timer: 0,
    timerInterval: null,
  },
  animeCharacters: [
    "🦊",
    "🐱",
    "🐼",
    "🐯",
    "🦁",
    "🐨",
    "🐰",
    "🐸",
    "🦄",
    "🐲",
    "⭐",
    "🌟",
    "💫",
    "✨",
    "🔥",
    "💧",
    "🌸",
    "🍃",
    "❄️",
    "⚡",
  ],
}

// Initialize game
document.addEventListener("DOMContentLoaded", () => {
  loadGameData()
  setupEventListeners()
  checkAuth()
})

// Event Listeners
function setupEventListeners() {
  // Auth tabs
  document.querySelectorAll(".auth-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchAuthTab(tab.dataset.tab))
  })

  // Avatar upload
  document.getElementById("avatarInput").addEventListener("change", previewAvatar)
  document.getElementById("profileAvatarInput").addEventListener("change", updateProfileAvatar)
}

// Auth Functions
function switchAuthTab(tab) {
  document.querySelectorAll(".auth-tab").forEach((t) => t.classList.remove("active"))
  document.querySelectorAll(".auth-form").forEach((f) => f.classList.remove("active"))

  document.querySelector(`[data-tab="${tab}"]`).classList.add("active")
  document.getElementById(`${tab}Form`).classList.add("active")
}

function previewAvatar(e) {
  const file = e.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (event) => {
      document.getElementById("avatarPreview").innerHTML = `<img src="${event.target.result}" alt="Avatar">`
    }
    reader.readAsDataURL(file)
  }
}

function handleLogin() {
  const nickname = document.getElementById("loginNickname").value.trim()

  if (!nickname) {
    alert("Please enter your nickname")
    return
  }

  const users = JSON.parse(localStorage.getItem("animeMatchUsers") || "[]")
  const user = users.find((u) => u.nickname.toLowerCase() === nickname.toLowerCase())

  if (user) {
    gameData.user = user
    gameData.currentLevel = user.currentLevel || 1
    gameData.unlockedLevels = user.unlockedLevels || 1
    saveGameData()
    showMainMenu()
  } else {
    alert("User not found. Please register first.")
  }
}

function handleRegister() {
  const nickname = document.getElementById("registerNickname").value.trim()

  if (!nickname) {
    alert("Please choose a nickname")
    return
  }

  const avatarInput = document.getElementById("avatarInput")
  let avatarData = null

  if (avatarInput.files[0]) {
    const reader = new FileReader()
    reader.onload = (event) => {
      avatarData = event.target.result
      completeRegistration(nickname, avatarData)
    }
    reader.readAsDataURL(avatarInput.files[0])
  } else {
    completeRegistration(nickname, null)
  }
}

function completeRegistration(nickname, avatarData) {
  const users = JSON.parse(localStorage.getItem("animeMatchUsers") || "[]")

  if (users.find((u) => u.nickname.toLowerCase() === nickname.toLowerCase())) {
    alert("This nickname is already taken")
    return
  }

  const newUser = {
    nickname,
    avatar: avatarData,
    currentLevel: 1,
    unlockedLevels: 1,
    achievements: [],
    heroUnlocked: null,
    registeredAt: Date.now(),
  }

  users.push(newUser)
  localStorage.setItem("animeMatchUsers", JSON.stringify(users))

  gameData.user = newUser
  gameData.currentLevel = 1
  gameData.unlockedLevels = 1
  saveGameData()
  showMainMenu()
}

function checkAuth() {
  const lastUser = localStorage.getItem("lastUser")
  if (lastUser) {
    const users = JSON.parse(localStorage.getItem("animeMatchUsers") || "[]")
    const user = users.find((u) => u.nickname === lastUser)
    if (user) {
      gameData.user = user
      gameData.currentLevel = user.currentLevel || 1
      gameData.unlockedLevels = user.unlockedLevels || 1
      showMainMenu()
      return
    }
  }
  showScreen("authScreen")
}

function logout() {
  localStorage.removeItem("lastUser")
  gameData.user = null
  showScreen("authScreen")
}

// Screen Navigation
function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"))
  document.getElementById(screenId).classList.add("active")
}

function showMainMenu() {
  updateUserDisplay()
  updateProgressBar()
  updateDailyRewardStatus()
  showScreen("mainMenu")
}

function showLevelSelection() {
  generateLevelPath()
  showScreen("levelSelection")
}

function showProfile() {
  updateProfileDisplay()
  showScreen("profileScreen")
}

// User Display Updates
function updateUserDisplay() {
  const avatar = gameData.user.avatar || "👤"
  const nickname = gameData.user.nickname
  const level = gameData.currentLevel

  // Menu
  document.getElementById("menuAvatar").innerHTML = gameData.user.avatar
    ? `<img src="${gameData.user.avatar}" alt="Avatar">`
    : avatar
  document.getElementById("menuNickname").textContent = nickname
  document.getElementById("menuLevel").textContent = `Level ${level}`

  // Game
  document.getElementById("gameAvatar").innerHTML = gameData.user.avatar
    ? `<img src="${gameData.user.avatar}" alt="Avatar">`
    : avatar
}

function updateProgressBar() {
  const progress = (gameData.unlockedLevels / gameData.maxLevel) * 100
  document.getElementById("progressFill").style.width = `${progress}%`
  document.getElementById("progressText").textContent =
    `${gameData.unlockedLevels} / ${gameData.maxLevel} Levels Unlocked`
}

// Level Selection
function generateLevelPath() {
  const levelPath = document.getElementById("levelPath")
  levelPath.innerHTML = ""

  for (let i = 1; i <= gameData.maxLevel; i++) {
    const node = document.createElement("div")
    node.className = "level-node"

    if (i < gameData.unlockedLevels) {
      node.classList.add("completed")
    } else if (i === gameData.unlockedLevels) {
      node.classList.add("current")
    } else if (i === gameData.unlockedLevels + 1) {
      node.classList.add("unlocked")
    } else {
      node.classList.add("locked")
    }

    node.innerHTML = `
            <div class="level-number">${i}</div>
            <div class="level-status">${i < gameData.unlockedLevels ? "✓" : i === gameData.unlockedLevels ? "▶" : "🔒"}</div>
        `

    if (i <= gameData.unlockedLevels) {
      node.addEventListener("click", () => startLevel(i))
    }

    levelPath.appendChild(node)
  }
}

// Game Logic
function startLevel(level) {
  gameData.currentLevel = level
  document.getElementById("gameLevel").textContent = `Level ${level}`

  // Determine difficulty
  let pairCount
  if (level <= 5) pairCount = 3
  else if (level <= 30) pairCount = 6
  else if (level <= 70) pairCount = 8
  else pairCount = 10

  initializeGame(pairCount)
  showScreen("gameScreen")
  startTimer()
}

function initializeGame(pairCount) {
  gameData.gameState.matchedPairs = 0
  gameData.gameState.totalPairs = pairCount
  gameData.gameState.flippedCards = []
  gameData.gameState.timer = 0

  // Generate cards
  const characters = gameData.animeCharacters.slice(0, pairCount)
  const cards = [...characters, ...characters]
    .sort(() => Math.random() - 0.5)
    .map((char, index) => ({ id: index, character: char, matched: false }))

  gameData.gameState.cards = cards
  renderGameBoard()
}

function renderGameBoard() {
  const board = document.getElementById("gameBoard")
  const cardCount = gameData.gameState.cards.length

  // Adjust grid columns based on card count
  let columns
  if (cardCount <= 6) columns = 3
  else if (cardCount <= 12) columns = 4
  else columns = 5

  board.style.gridTemplateColumns = `repeat(${columns}, 1fr)`
  board.innerHTML = ""

  gameData.gameState.cards.forEach((card, index) => {
    const cardElement = document.createElement("div")
    cardElement.className = "game-card"
    cardElement.dataset.index = index
    cardElement.innerHTML = `
            <div class="card-back">?</div>
            <div class="card-front">${card.character}</div>
        `
    cardElement.addEventListener("click", () => flipCard(index))
    board.appendChild(cardElement)
  })
}

function flipCard(index) {
  const card = gameData.gameState.cards[index]
  const cardElement = document.querySelector(`[data-index="${index}"]`)

  if (card.matched || gameData.gameState.flippedCards.length >= 2 || cardElement.classList.contains("flipped")) {
    return
  }

  cardElement.classList.add("flipped")
  gameData.gameState.flippedCards.push({ index, character: card.character, element: cardElement })

  if (gameData.gameState.flippedCards.length === 2) {
    checkMatch()
  }
}

function checkMatch() {
  const [card1, card2] = gameData.gameState.flippedCards

  setTimeout(() => {
    if (card1.character === card2.character) {
      // Match found
      card1.element.classList.add("matched")
      card2.element.classList.add("matched")
      gameData.gameState.cards[card1.index].matched = true
      gameData.gameState.cards[card2.index].matched = true
      gameData.gameState.matchedPairs++

      if (gameData.gameState.matchedPairs === gameData.gameState.totalPairs) {
        winGame()
      }
    } else {
      // No match
      card1.element.classList.add("wrong")
      card2.element.classList.add("wrong")

      setTimeout(() => {
        card1.element.classList.remove("flipped", "wrong")
        card2.element.classList.remove("flipped", "wrong")
      }, 500)
    }

    gameData.gameState.flippedCards = []
  }, 600)
}

function startTimer() {
  gameData.gameState.timer = 0
  clearInterval(gameData.gameState.timerInterval)

  gameData.gameState.timerInterval = setInterval(() => {
    gameData.gameState.timer++
    const minutes = Math.floor(gameData.gameState.timer / 60)
    const seconds = gameData.gameState.timer % 60
    document.getElementById("gameTimer").textContent = `⏱️ ${minutes}:${seconds.toString().padStart(2, "0")}`
  }, 1000)
}

function winGame() {
  clearInterval(gameData.gameState.timerInterval)

  const minutes = Math.floor(gameData.gameState.timer / 60)
  const seconds = gameData.gameState.timer % 60

  document.getElementById("winStats").innerHTML = `
        <p>Time: ${minutes}:${seconds.toString().padStart(2, "0")}</p>
        <p>Level ${gameData.currentLevel} Completed!</p>
    `

  // Unlock next level
  if (gameData.currentLevel === gameData.unlockedLevels && gameData.unlockedLevels < gameData.maxLevel) {
    gameData.unlockedLevels++
  }

  // Check for level 100 completion
  if (gameData.currentLevel === 100 && !gameData.user.heroUnlocked) {
    unlockRandomHero()
  }

  saveGameData()
  document.getElementById("winModal").classList.add("active")
}

function nextLevel() {
  document.getElementById("winModal").classList.remove("active")
  if (gameData.currentLevel < gameData.maxLevel) {
    startLevel(gameData.currentLevel + 1)
  } else {
    showLevelSelection()
  }
}

function retryLevel() {
  document.getElementById("loseModal").classList.remove("active")
  startLevel(gameData.currentLevel)
}

function exitGame() {
  clearInterval(gameData.gameState.timerInterval)
  showLevelSelection()
}

function exitToLevelSelection() {
  document.getElementById("loseModal").classList.remove("active")
  showLevelSelection()
}

// Profile Functions
function updateProfileDisplay() {
  const avatar = gameData.user.avatar || "👤"

  document.getElementById("profileAvatar").innerHTML = gameData.user.avatar
    ? `<img src="${gameData.user.avatar}" alt="Avatar">`
    : avatar
  document.getElementById("profileNickname").value = gameData.user.nickname
  document.getElementById("profileLevel").textContent =
    `Level ${gameData.currentLevel} • ${gameData.unlockedLevels}/${gameData.maxLevel} Unlocked`
  document.getElementById("profileTitle").textContent = getTitle()

  renderAchievements()

  if (gameData.user.heroUnlocked) {
    document.getElementById("heroCard").classList.remove("hidden")
    document.getElementById("heroDisplay").textContent = gameData.user.heroUnlocked
  }
}

function getTitle() {
  const level = gameData.unlockedLevels
  if (level >= 100) return "👑 Legendary Weeb"
  if (level >= 70) return "🌟 Otaku Master"
  if (level >= 30) return "⭐ Anime Explorer"
  return "🎮 Beginner Otaku"
}

function renderAchievements() {
  const achievements = [
    {
      id: "first_win",
      icon: "🏆",
      title: "First Victory",
      desc: "Complete Level 1",
      unlocked: gameData.unlockedLevels >= 2,
    },
    { id: "explorer", icon: "🗺️", title: "Explorer", desc: "Unlock 10 levels", unlocked: gameData.unlockedLevels >= 10 },
    {
      id: "dedicated",
      icon: "💪",
      title: "Dedicated",
      desc: "Unlock 30 levels",
      unlocked: gameData.unlockedLevels >= 30,
    },
    { id: "master", icon: "🎯", title: "Master", desc: "Unlock 50 levels", unlocked: gameData.unlockedLevels >= 50 },
    {
      id: "legend",
      icon: "👑",
      title: "Legend",
      desc: "Complete all 100 levels",
      unlocked: gameData.unlockedLevels > 100,
    },
  ]

  const grid = document.getElementById("achievementsGrid")
  grid.innerHTML = ""

  achievements.forEach((ach) => {
    const card = document.createElement("div")
    card.className = `achievement-card ${ach.unlocked ? "unlocked" : ""}`
    card.innerHTML = `
            <span class="achievement-icon">${ach.icon}</span>
            <div class="achievement-title">${ach.title}</div>
            <div class="achievement-desc">${ach.desc}</div>
        `
    grid.appendChild(card)
  })
}

function updateNickname() {
  const newNickname = document.getElementById("profileNickname").value.trim()

  if (!newNickname) {
    alert("Nickname cannot be empty")
    return
  }

  gameData.user.nickname = newNickname
  saveGameData()
  alert("Nickname updated successfully!")
}

function updateProfileAvatar(e) {
  const file = e.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (event) => {
      gameData.user.avatar = event.target.result
      saveGameData()
      updateProfileDisplay()
    }
    reader.readAsDataURL(file)
  }
}

function unlockRandomHero() {
  const heroes = ["🦸", "🦹", "🧙", "🧚", "🧛", "🧜", "🧝"]
  const randomHero = heroes[Math.floor(Math.random() * heroes.length)]
  gameData.user.heroUnlocked = randomHero
  saveGameData()
}

// Daily Reward System
function updateDailyRewardStatus() {
  const lastClaimed = localStorage.getItem("lastDailyReward")
  const now = Date.now()
  const oneDay = 24 * 60 * 60 * 1000

  if (!lastClaimed || now - Number.parseInt(lastClaimed) >= oneDay) {
    document.getElementById("rewardStatus").textContent = "Available! 🎁"
    document.getElementById("rewardStatus").style.color = "var(--accent)"
  } else {
    document.getElementById("rewardStatus").textContent = "Come back tomorrow"
    document.getElementById("rewardStatus").style.color = "var(--text-muted)"
  }
}

function showDailyReward() {
  const lastClaimed = localStorage.getItem("lastDailyReward")
  const now = Date.now()
  const oneDay = 24 * 60 * 60 * 1000

  const rewardContent = document.getElementById("rewardContent")

  if (!lastClaimed || now - Number.parseInt(lastClaimed) >= oneDay) {
    const coins = Math.floor(Math.random() * 50) + 50
    rewardContent.innerHTML = `
            <div class="reward-item reward-available">
                <h3>Daily Reward Available!</h3>
                <p style="font-size: 3rem; margin: 1rem 0;">💰</p>
                <p>You earned ${coins} coins!</p>
                <button class="btn btn-primary" onclick="claimDailyReward(${coins})">Claim Reward</button>
            </div>
        `
  } else {
    const timeLeft = oneDay - (now - Number.parseInt(lastClaimed))
    const hoursLeft = Math.floor(timeLeft / (60 * 60 * 1000))
    const minutesLeft = Math.floor((timeLeft % (60 * 60 * 1000)) / (60 * 1000))

    rewardContent.innerHTML = `
            <div class="reward-item reward-claimed">
                <h3>Reward Already Claimed</h3>
                <p style="font-size: 3rem; margin: 1rem 0;">⏰</p>
                <p>Come back in ${hoursLeft}h ${minutesLeft}m</p>
            </div>
        `
  }

  document.getElementById("rewardModal").classList.add("active")
}

function claimDailyReward(coins) {
  localStorage.setItem("lastDailyReward", Date.now().toString())
  gameData.dailyReward.coins += coins
  saveGameData()

  document.getElementById("rewardContent").innerHTML = `
        <div class="reward-item reward-available">
            <h3>Reward Claimed!</h3>
            <p style="font-size: 3rem; margin: 1rem 0;">✨</p>
            <p>You received ${coins} coins!</p>
            <p>Total Coins: ${gameData.dailyReward.coins}</p>
        </div>
    `

  updateDailyRewardStatus()
}

function closeRewardModal() {
  document.getElementById("rewardModal").classList.remove("active")
}

// Data Persistence
function saveGameData() {
  if (!gameData.user) return

  gameData.user.currentLevel = gameData.currentLevel
  gameData.user.unlockedLevels = gameData.unlockedLevels

  const users = JSON.parse(localStorage.getItem("animeMatchUsers") || "[]")
  const userIndex = users.findIndex((u) => u.nickname === gameData.user.nickname)

  if (userIndex !== -1) {
    users[userIndex] = gameData.user
    localStorage.setItem("animeMatchUsers", JSON.stringify(users))
  }

  localStorage.setItem("lastUser", gameData.user.nickname)
  localStorage.setItem(
    "gameData",
    JSON.stringify({
      dailyReward: gameData.dailyReward,
    }),
  )
}

function loadGameData() {
  const savedData = localStorage.getItem("gameData")
  if (savedData) {
    const data = JSON.parse(savedData)
    gameData.dailyReward = data.dailyReward || { lastClaimed: null, coins: 0 }
  }
}
