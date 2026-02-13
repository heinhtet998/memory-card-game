document.addEventListener('DOMContentLoaded', () => {
    // Game elements
    const gameBoard = document.getElementById('game-board');
    const movesElement = document.getElementById('moves');
    const matchesElement = document.getElementById('matches');
    const timerElement = document.getElementById('timer');
    const startBtn = document.getElementById('start-btn');
    const resetBtn = document.getElementById('reset-btn');
    const messageElement = document.getElementById('message');

    // Game variables
    let cards = [];
    let flippedCards = [];
    let matchedPairs = 0;
    let moves = 0;
    let gameStarted = false;
    let startTime = 0;
    let timerInterval = null;
    let elapsedTime = 0;

    // Card symbols
    const cardSymbols = ['🎵', '🎮', '🎨', '🎭', '🎪', '🎯', '🎲', '🎳'];
    
    // Duplicate symbols for pairs
    const gameCards = [...cardSymbols, ...cardSymbols];

    // Initialize game
    function initGame() {
        resetGame();
        shuffleCards();
        createCards();
    }

    // Reset game state
    function resetGame() {
        cards = [];
        flippedCards = [];
        matchedPairs = 0;
        moves = 0;
        gameStarted = false;
        elapsedTime = 0;
        
        // Clear game board
        gameBoard.innerHTML = '';
        
        // Reset UI
        movesElement.textContent = '0';
        matchesElement.textContent = '0/6';
        timerElement.textContent = '0s';
        
        // Stop timer
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
        
        // Reset button text
        startBtn.innerHTML = '<i class="fas fa-play"></i> Start Game';
        
        // Hide message
        hideMessage();
    }

    // Shuffle cards using Fisher-Yates algorithm
    function shuffleCards() {
        for (let i = gameCards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [gameCards[i], gameCards[j]] = [gameCards[j], gameCards[i]];
        }
    }

    // Create card elements
    function createCards() {
        gameCards.forEach((symbol, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.dataset.index = index;
            card.dataset.symbol = symbol;
            
            card.innerHTML = `
                <div class="card-back">
                    <i class="fas fa-question"></i>
                </div>
                <div class="card-front">
                    ${symbol}
                </div>
            `;
            
            card.addEventListener('click', () => flipCard(card));
            gameBoard.appendChild(card);
            cards.push(card);
        });
    }

    // Flip card
    function flipCard(card) {
        // Don't flip if game hasn't started, card is already flipped, or two cards are already flipped
        if (!gameStarted || card.classList.contains('flipped') || flippedCards.length >= 2) {
            return;
        }
        
        // Don't flip matched cards
        if (card.classList.contains('matched')) {
            return;
        }
        
        // Flip the card
        card.classList.add('flipped');
        flippedCards.push(card);
        
        // If two cards are flipped, check for match
        if (flippedCards.length === 2) {
            moves++;
            movesElement.textContent = moves;
            
            const card1 = flippedCards[0];
            const card2 = flippedCards[1];
            
            if (card1.dataset.symbol === card2.dataset.symbol) {
                // Match found
                setTimeout(() => {
                    card1.classList.add('matched');
                    card2.classList.add('matched');
                    flippedCards = [];
                    
                    matchedPairs++;
                    matchesElement.textContent = `${matchedPairs}/6`;
                    
                    // Check for win
                    if (matchedPairs === 6) {
                        endGame();
                    }
                }, 500);
            } else {
                // No match - flip back after 1 second
                setTimeout(() => {
                    card1.classList.remove('flipped');
                    card2.classList.remove('flipped');
                    flippedCards = [];
                }, 1000);
            }
        }
    }

    // Start the game
    function startGame() {
        if (!gameStarted) {
            gameStarted = true;
            startTime = Date.now();
            
            // Update button
            startBtn.innerHTML = '<i class="fas fa-pause"></i> Game Running';
            startBtn.style.background = 'linear-gradient(135deg, #f56565 0%, #e53e3e 100%)';
            
            // Start timer
            timerInterval = setInterval(updateTimer, 1000);
            
            // Show message
            showMessage('Game started! Find all matching pairs.', 'info');
        }
    }

    // Update timer
    function updateTimer() {
        elapsedTime = Math.floor((Date.now() - startTime) / 1000);
        timerElement.textContent = `${elapsedTime}s`;
    }

    // End the game
    function endGame() {
        gameStarted = false;
        
        // Stop timer
        if (timerInterval) {
            clearInterval(timerInterval);
        }
        
        // Calculate score
        const score = Math.max(1000 - (moves * 10) - (elapsedTime * 5), 100);
        
        // Show win message
        showMessage(
            `🎉 Congratulations! You won!<br>
            Time: ${elapsedTime}s | Moves: ${moves}<br>
            Score: ${score} points`,
            'success'
        );
        
        // Update button
        startBtn.innerHTML = '<i class="fas fa-trophy"></i> Game Won!';
        startBtn.style.background = 'linear-gradient(135deg, #f6e05e 0%, #d69e2e 100%)';
    }

    // Show message
    function showMessage(text, type) {
        messageElement.innerHTML = text;
        messageElement.className = `message show ${type}`;
        
        // Auto-hide message after 5 seconds (except for win message)
        if (type !== 'success') {
            setTimeout(hideMessage, 5000);
        }
    }

    // Hide message
    function hideMessage() {
        messageElement.className = 'message';
    }

    // Event Listeners
    startBtn.addEventListener('click', startGame);
    
    resetBtn.addEventListener('click', () => {
        initGame();
        showMessage('Game reset. Click "Start Game" to begin!', 'info');
    });

    // Initialize the game
    initGame();
});