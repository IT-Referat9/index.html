document.addEventListener('DOMContentLoaded', () => {
    const candidates = ["Anja", "Artur", "Dominik", "Norman", "Eddy", "Bärbel", "Julia", "Christian", "Timo"];

    // Select elements
    const phaseWaiting = document.getElementById('phase-waiting');
    const phaseVoting = document.getElementById('phase-voting');
    const phaseResult = document.getElementById('phase-result');
    const candidatesGrid = document.getElementById('candidates-grid');
    const resultsList = document.getElementById('results-list');
    const alreadyVotedMsg = document.getElementById('already-voted-msg');
    const dateDisplay = document.getElementById('current-date');
    const winnerName = document.getElementById('winner-name');

    // Countdown elements
    const elDays = document.getElementById('days');
    const elHours = document.getElementById('hours');
    const elMinutes = document.getElementById('minutes');
    const elSeconds = document.getElementById('seconds');

    // Initialize state
    let state = {
        votes: JSON.parse(localStorage.getItem('itReferatVotes')) || candidates.reduce((acc, c) => ({ ...acc, [c]: 0 }), {}),
        lastWinner: localStorage.getItem('itReferatLastWinner') || null,
        votedThisMonth: localStorage.getItem('itReferatVotedMonth') === getCurrentMonthYear(),
        totalVotes: 0
    };

    function getCurrentMonthYear() {
        const d = new Date();
        return `${d.getMonth()}-${d.getFullYear()}`;
    }

    function calculateTotalVotes() {
        return Object.values(state.votes).reduce((a, b) => a + b, 0);
    }

    function determinePhase() {
        const now = new Date();
        const day = now.getDate();
        const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

        // Phase logic:
        // Voting: Last 3 days of month (e.g. 29th-31st)
        // Result: First 3 days of next month (1st-3rd)
        // Waiting: Otherwise

        if (day > lastDayOfMonth - 3) {
            return 'VOTING';
        } else if (day <= 3) {
            return 'RESULT';
        } else {
            return 'WAITING';
        }
    }

    function updatePhaseDisplay() {
        const phase = determinePhase();
        phaseWaiting.classList.add('hidden');
        phaseVoting.classList.add('hidden');
        phaseResult.classList.add('hidden');

        if (phase === 'WAITING') {
            phaseWaiting.classList.remove('hidden');
            startCountdown();
        } else if (phase === 'VOTING') {
            phaseVoting.classList.remove('hidden');
            renderCandidates();
        } else if (phase === 'RESULT') {
            phaseResult.classList.remove('hidden');
            renderResults();
        }

        dateDisplay.textContent = new Date().toLocaleDateString('de-DE', { month: 'long', year: 'numeric', day: 'numeric' });
    }

    function renderCandidates() {
        candidatesGrid.innerHTML = '';
        if (state.votedThisMonth) {
            alreadyVotedMsg.classList.remove('hidden');
            candidatesGrid.classList.add('hidden');
            return;
        }

        candidates.forEach(name => {
            const card = document.createElement('div');
            card.className = 'candidate-card';
            card.innerHTML = `
                <div class="avatar">${name[0]}</div>
                <h4>${name}</h4>
                <button class="vote-btn" data-name="${name}">Stimmen</button>
            `;
            card.querySelector('.vote-btn').addEventListener('click', () => submitVote(name));
            candidatesGrid.appendChild(card);
        });
    }

    function submitVote(name) {
        state.votes[name]++;
        state.votedThisMonth = true;
        localStorage.setItem('itReferatVotes', JSON.stringify(state.votes));
        localStorage.setItem('itReferatVotedMonth', getCurrentMonthYear());
        renderCandidates();
    }

    function renderResults() {
        const total = calculateTotalVotes();
        resultsList.innerHTML = '';

        if (total === 0) {
            resultsList.innerHTML = '<p class="center">Keine Stimmen für diesen Monat abgegeben.</p>';
            winnerName.textContent = "Niemand";
            return;
        }

        // Find winner
        let maxVotes = -1;
        let winner = "";

        candidates.forEach(name => {
            const count = state.votes[name];
            if (count > maxVotes) {
                maxVotes = count;
                winner = name;
            }

            const percent = ((count / total) * 100).toFixed(1);

            const row = document.createElement('div');
            row.className = 'result-row';
            row.innerHTML = `
                <div class="result-info">
                    <span>${name}</span>
                    <span>${percent}% (${count} Stimmen)</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: 0%"></div>
                </div>
            `;
            resultsList.appendChild(row);

            // Animate progress bar
            setTimeout(() => {
                row.querySelector('.progress-bar-fill').style.width = percent + '%';
            }, 100);
        });

        winnerName.textContent = winner;
    }

    function startCountdown() {
        function update() {
            const now = new Date();
            const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            const votingStart = new Date(now.getFullYear(), now.getMonth(), lastDayOfMonth.getDate() - 2);
            votingStart.setHours(0, 0, 0, 0);

            const diff = votingStart - now;

            if (diff <= 0) {
                updatePhaseDisplay();
                return;
            }

            const d = Math.floor(diff / (1000 * 60 * 60 * 24));
            const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const s = Math.floor((diff % (1000 * 60)) / 1000);

            elDays.textContent = String(d).padStart(2, '0');
            elHours.textContent = String(h).padStart(2, '0');
            elMinutes.textContent = String(m).padStart(2, '0');
            elSeconds.textContent = String(s).padStart(2, '0');
        }

        setInterval(update, 1000);
        update();
    }

    // Handle Reset for new month in background
    function checkMonthReset() {
        const lastMonth = localStorage.getItem('itReferatDataMonth');
        const currentMonth = getCurrentMonthYear();

        // If it's a new month and we are past the result phase (day > 3), reset votes
        const day = new Date().getDate();
        if (lastMonth !== currentMonth && day > 3) {
            localStorage.setItem('itReferatVotes', JSON.stringify(candidates.reduce((acc, c) => ({ ...acc, [c]: 0 }), {})));
            localStorage.setItem('itReferatDataMonth', currentMonth);
        }
    }

    checkMonthReset();
    updatePhaseDisplay();
});
