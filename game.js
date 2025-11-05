document.addEventListener('DOMContentLoaded', () => {
    // Game state
    const gameState = {
        deck: [],
        playerHand: [],
        dealerHand: [],
        playerScore: 0,
        dealerScore: 0,
        balance: 1000,
        currentBet: 10,
        minBet: 10,
        maxBet: 500,
        gameInProgress: false
    };

    // DOM Elements
    const dealerCardsEl = document.getElementById('dealer-cards');
    const playerCardsEl = document.getElementById('player-cards');
    const dealerScoreEl = document.getElementById('dealer-score');
    const playerScoreEl = document.getElementById('player-score');
    const balanceEl = document.getElementById('balance');
    const betAmountEl = document.getElementById('bet-amount');
    const currentBetEl = document.getElementById('current-bet');
    const messageEl = document.getElementById('message');
    
    // Buttons
    const dealBtn = document.getElementById('deal');
    const hitBtn = document.getElementById('hit');
    const standBtn = document.getElementById('stand');
    const doubleBtn = document.getElementById('double');
    const increaseBetBtn = document.getElementById('increase-bet');
    const decreaseBetBtn = document.getElementById('decrease-bet');

    // Card suits and values
    const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
    const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

    // Initialize the game
    function init() {
        createDeck();
        updateUI();
        setupEventListeners();
    }

    // Create a new deck of cards
    function createDeck() {
        gameState.deck = [];
        for (let suit of suits) {
            for (let value of values) {
                gameState.deck.push({ suit, value });
            }
        }
        shuffleDeck();
    }

    // Shuffle the deck using Fisher-Yates algorithm
    function shuffleDeck() {
        for (let i = gameState.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [gameState.deck[i], gameState.deck[j]] = [gameState.deck[j], gameState.deck[i]];
        }
    }

    // Deal initial cards
    function dealInitialCards() {
        if (gameState.balance < gameState.currentBet) {
            showMessage("Not enough balance to place bet!", 'lose');
            return;
        }

        // Reset game state
        gameState.playerHand = [];
        gameState.dealerHand = [];
        gameState.playerScore = 0;
        gameState.dealerScore = 0;
        gameState.gameInProgress = true;
        
        // Clear the table
        dealerCardsEl.innerHTML = '';
        playerCardsEl.innerHTML = '';
        
        // Update UI
        updateUI();
        
        // Deal initial cards (player, dealer, player, dealer)
        dealCard(gameState.playerHand, playerCardsEl);
        dealCard(gameState.dealerHand, dealerCardsEl, true); // First dealer card is hidden
        dealCard(gameState.playerHand, playerCardsEl);
        dealCard(gameState.dealerHand, dealerCardsEl);
        
        // Update scores
        gameState.playerScore = calculateScore(gameState.playerHand);
        gameState.dealerScore = calculateScore([gameState.dealerHand[1]]); // Only show dealer's second card
        
        // Check for blackjack
        if (gameState.playerScore === 21) {
            setTimeout(() => {
                stand(); // Player has blackjack, dealer's turn
            }, 1000);
        }
        
        updateUI();
    }

    // Deal a card to a hand
    function dealCard(hand, container, isHidden = false) {
        if (gameState.deck.length === 0) {
            createDeck(); // Reshuffle if deck is empty
        }
        
        const card = gameState.deck.pop();
        hand.push(card);
        
        if (!isHidden) {
            const cardEl = createCardElement(card);
            container.appendChild(cardEl);
            // Add animation class
            setTimeout(() => {
                cardEl.classList.add('deal');
            }, 10);
        } else {
            const cardBack = document.createElement('div');
            cardBack.className = 'card card-back';
            container.appendChild(cardBack);
        }
        
        return card;
    }

    // Create card element with anime style
    function createCardElement(card) {
        const cardEl = document.createElement('div');
        cardEl.className = `card ${getSuitClass(card.suit)}`;
        
        // Add corner elements
        const topLeft = createCornerElement(card.value, card.suit, 'top-left');
        const bottomRight = createCornerElement(card.value, card.suit, 'bottom-right');
        
        // Add center symbol (larger for number cards, special for face cards)
        const centerSymbol = document.createElement('div');
        centerSymbol.className = 'card-center';
        
        // For face cards, add special symbols
        if (['J', 'Q', 'K', 'A'].includes(card.value)) {
            const faceSymbol = document.createElement('div');
            faceSymbol.className = `face-symbol ${card.value.toLowerCase()}`;
            centerSymbol.appendChild(faceSymbol);
        } else {
            // For number cards, show the suit in the center
            const suitEl = document.createElement('div');
            suitEl.className = 'card-suit large';
            suitEl.innerHTML = getSuitSymbol(card.suit);
            centerSymbol.appendChild(suitEl);
            
            // Add small decorative elements
            const decor1 = document.createElement('div');
            decor1.className = 'decorative-element';
            decor1.style.top = '30%';
            decor1.style.left = '40%';
            decor1.style.transform = 'rotate(45deg)';
            centerSymbol.appendChild(decor1);
            
            const decor2 = document.createElement('div');
            decor2.className = 'decorative-element';
            decor2.style.bottom = '30%';
            decor2.style.right = '40%';
            decor2.style.transform = 'rotate(-45deg)';
            centerSymbol.appendChild(decor2);
        }
        
        // Add glow effect on hover
        const glow = document.createElement('div');
        glow.className = 'card-glow';
        
        // Add sparkle effect
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        
        cardEl.appendChild(topLeft);
        cardEl.appendChild(bottomRight);
        cardEl.appendChild(centerSymbol);
        cardEl.appendChild(glow);
        cardEl.appendChild(sparkle);
        
        // Add subtle rotation on hover
        cardEl.addEventListener('mousemove', (e) => {
            const rect = cardEl.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const angleX = (y - centerY) / 20;
            const angleY = (centerX - x) / 20;
            
            cardEl.style.transform = `perspective(1000px) rotateX(${angleX}deg) rotateY(${angleY}deg) translateY(-10px)`;
            
            // Update glow position
            glow.style.background = `radial-gradient(circle at ${x}px ${y}px, 
                rgba(255,255,255,0.8) 0%, 
                rgba(255,255,255,0.1) 50%, 
                transparent 70%)`;
        });
        
        cardEl.addEventListener('mouseleave', () => {
            cardEl.style.transform = 'translateY(-5px)';
            glow.style.background = 'transparent';
        });
        
        return cardEl;
    }
    
    // Helper function to create corner elements
    function createCornerElement(value, suit, position) {
        const corner = document.createElement('div');
        corner.className = `corner ${position}`;
        
        const valueEl = document.createElement('div');
        valueEl.className = 'corner-value';
        valueEl.textContent = value;
        
        const suitEl = document.createElement('div');
        suitEl.className = 'corner-suit';
        suitEl.innerHTML = getSuitSymbol(suit);
        
        if (position === 'top-left') {
            corner.appendChild(valueEl);
            corner.appendChild(suitEl);
        } else {
            corner.appendChild(suitEl);
            corner.appendChild(valueEl);
        }
        
        return corner;
    }

    // Get suit symbol
    function getSuitSymbol(suit) {
        const symbols = {
            'hearts': '♥',
            'diamonds': '♦',
            'clubs': '♣',
            'spades': '♠'
        };
        return symbols[suit] || '';
    }

    // Get CSS class for card suit
    function getSuitClass(suit) {
        return (suit === 'hearts' || suit === 'diamonds') ? 'red' : 'black';
    }

    // Calculate hand score
    function calculateScore(hand) {
        let score = 0;
        let aces = 0;
        
        for (let card of hand) {
            if (card.value === 'A') {
                aces += 1;
                score += 11;
            } else if (['K', 'Q', 'J'].includes(card.value)) {
                score += 10;
            } else {
                score += parseInt(card.value);
            }
        }
        
        // Adjust for aces if score is over 21
        while (score > 21 && aces > 0) {
            score -= 10;
            aces -= 1;
        }
        
        return score;
    }

    // Player hits (takes another card)
    function hit() {
        if (!gameState.gameInProgress) return;
        
        const card = dealCard(gameState.playerHand, playerCardsEl);
        gameState.playerScore = calculateScore(gameState.playerHand);
        
        // Check for bust
        if (gameState.playerScore > 21) {
            endGame('lose');
        } else if (gameState.playerScore === 21) {
            stand(); // Automatically stand on 21
        }
        
        updateUI();
    }

    // Player stands (ends their turn)
    function stand() {
        if (!gameState.gameInProgress) return;
        
        // Reveal dealer's first card
        dealerCardsEl.innerHTML = '';
        for (let i = 0; i < gameState.dealerHand.length; i++) {
            const card = gameState.dealerHand[i];
            const cardEl = createCardElement(card);
            dealerCardsEl.appendChild(cardEl);
            
            // Add animation with delay for each card
            setTimeout(() => {
                cardEl.classList.add('deal');
            }, i * 200);
        }
        
        // Dealer's turn
        gameState.dealerScore = calculateScore(gameState.dealerHand);
        
        // Dealer hits on 16, stands on 17
        const dealerTurn = () => {
            if (gameState.dealerScore < 17) {
                setTimeout(() => {
                    const card = dealCard(gameState.dealerHand, dealerCardsEl);
                    gameState.dealerScore = calculateScore(gameState.dealerHand);
                    updateUI();
                    
                    if (gameState.dealerScore < 17) {
                        dealerTurn();
                    } else if (gameState.dealerScore > 21) {
                        endGame('win');
                    } else {
                        // Compare scores
                        if (gameState.dealerScore > gameState.playerScore) {
                            endGame('lose');
                        } else if (gameState.dealerScore < gameState.playerScore) {
                            endGame('win');
                        } else {
                            endGame('push');
                        }
                    }
                }, 1000);
            } else if (gameState.dealerScore > 21) {
                endGame('win');
            } else {
                // Compare scores
                if (gameState.dealerScore > gameState.playerScore) {
                    endGame('lose');
                } else if (gameState.dealerScore < gameState.playerScore) {
                    endGame('win');
                } else {
                    endGame('push');
                }
            }
        };
        
        dealerTurn();
    }

    // Double down
    function doubleDown() {
        if (!gameState.gameInProgress || gameState.playerHand.length !== 2) return;
        
        // Double the bet
        if (gameState.balance >= gameState.currentBet) {
            gameState.currentBet *= 2;
            updateUI();
            
            // Take one more card and stand
            hit();
            if (gameState.playerScore <= 21) {
                stand();
            }
        } else {
            showMessage("Not enough balance to double down!", 'lose');
        }
    }

    // End the game and determine the winner
    function endGame(result) {
        gameState.gameInProgress = false;
        
        // Reveal dealer's cards if not already shown
        dealerCardsEl.innerHTML = '';
        for (let card of gameState.dealerHand) {
            const cardEl = createCardElement(card);
            dealerCardsEl.appendChild(cardEl);
        }
        
        // Update scores
        gameState.dealerScore = calculateScore(gameState.dealerHand);
        gameState.playerScore = calculateScore(gameState.playerHand);
        
        // Determine the result
        let message = '';
        let messageClass = '';
        
        if (result === 'win') {
            const winnings = gameState.currentBet * (gameState.playerScore === 21 && gameState.playerHand.length === 2 ? 2.5 : 2);
            gameState.balance += winnings;
            message = `You win $${winnings - gameState.currentBet}!`;
            messageClass = 'win';
        } else if (result === 'lose') {
            gameState.balance -= gameState.currentBet;
            if (gameState.playerScore > 21) {
                message = 'Bust! You lose.';
            } else if (gameState.dealerScore > 21) {
                message = 'Dealer busts! You win!';
                messageClass = 'win';
                gameState.balance += gameState.currentBet * 2;
            } else {
                message = 'Dealer wins!';
            }
            messageClass = messageClass || 'lose';
        } else if (result === 'push') {
            message = 'Push! It\'s a tie.';
            messageClass = '';
        }
        
        // Update UI
        updateUI();
        showMessage(message, messageClass);
        
        // Reset bet if balance is low
        if (gameState.balance < gameState.currentBet) {
            gameState.currentBet = Math.min(gameState.currentBet, gameState.balance);
        }
        
        // Check if player is out of money
        if (gameState.balance === 0) {
            setTimeout(() => {
                if (confirm('Game over! Would you like to start over with $1000?')) {
                    gameState.balance = 1000;
                    gameState.currentBet = 10;
                    updateUI();
                }
            }, 1000);
        }
    }

    // Show message
    function showMessage(msg, type = '') {
        messageEl.textContent = msg;
        messageEl.className = 'message';
        if (type) {
            messageEl.classList.add(type);
        }
        messageEl.classList.add('show');
        
        // Hide message after delay
        setTimeout(() => {
            messageEl.classList.remove('show');
        }, 3000);
    }

    // Update the UI
    function updateUI() {
        // Update scores
        dealerScoreEl.textContent = gameState.gameInProgress && gameState.dealerHand.length > 1 ? 
            calculateScore([gameState.dealerHand[1]]) : 
            (gameState.dealerScore || '?');
            
        playerScoreEl.textContent = gameState.playerScore;
        
        // Update balance and bet
        balanceEl.textContent = gameState.balance;
        betAmountEl.textContent = gameState.currentBet;
        currentBetEl.textContent = gameState.currentBet;
        
        // Update button states
        dealBtn.disabled = gameState.gameInProgress;
        hitBtn.disabled = !gameState.gameInProgress;
        standBtn.disabled = !gameState.gameInProgress;
        doubleBtn.disabled = !gameState.gameInProgress || 
                            gameState.playerHand.length !== 2 || 
                            gameState.balance < gameState.currentBet * 2;
        
        // Update bet buttons
        increaseBetBtn.disabled = gameState.currentBet >= gameState.maxBet || 
                                 gameState.gameInProgress ||
                                 gameState.currentBet >= gameState.balance;
        decreaseBetBtn.disabled = gameState.currentBet <= gameState.minBet || 
                                 gameState.gameInProgress;
    }

    // Set up event listeners
    function setupEventListeners() {
        // Game buttons
        dealBtn.addEventListener('click', dealInitialCards);
        hitBtn.addEventListener('click', hit);
        standBtn.addEventListener('click', stand);
        doubleBtn.addEventListener('click', doubleDown);
        
        // Bet controls
        increaseBetBtn.addEventListener('click', () => {
            const newBet = Math.min(gameState.currentBet + 10, gameState.maxBet, gameState.balance);
            if (newBet !== gameState.currentBet) {
                gameState.currentBet = newBet;
                updateUI();
            }
        });
        
        decreaseBetBtn.addEventListener('click', () => {
            const newBet = Math.max(gameState.currentBet - 10, gameState.minBet);
            if (newBet !== gameState.currentBet) {
                gameState.currentBet = newBet;
                updateUI();
            }
        });
        
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyH' && !hitBtn.disabled) {
                hit();
            } else if (e.code === 'KeyS' && !standBtn.disabled) {
                stand();
            } else if (e.code === 'KeyD' && !doubleBtn.disabled) {
                doubleDown();
            } else if (e.code === 'KeyN' && !gameState.gameInProgress) {
                dealInitialCards();
            } else if (e.code === 'ArrowUp' && !increaseBetBtn.disabled) {
                increaseBetBtn.click();
            } else if (e.code === 'ArrowDown' && !decreaseBetBtn.disabled) {
                decreaseBetBtn.click();
            }
        });
    }

    // Start the game
    init();
});
