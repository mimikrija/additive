import { gameTokenKey, requestGame } from './game-api.js';
import { initializeGameLanguage, setGameText } from './game-language.js?v=2';

const status = document.querySelector('#leaderboard-status');
const leaderboard = document.querySelector('#leaderboard');
const entries = document.querySelector('#leaderboard-entries');
const nickname = document.querySelector('#nickname');
const nicknameLine = document.querySelector('#nickname-line');
const sortButtons = document.querySelectorAll('[data-sort]');
let pendingSort;

async function loadLeaderboard(sort = 'BEST_STREAK') {
    pendingSort?.abort();
    const request = new AbortController();
    pendingSort = request;
    leaderboard.setAttribute('aria-busy', 'true');

    try {
        const players = await requestGame(`/leaderboard?sort=${sort}`, undefined, { signal: request.signal });
        if (request.signal.aborted) return;

        entries.replaceChildren();
        if (players.length === 0) {
            leaderboard.hidden = true;
            status.hidden = false;
            setGameText(status, 'emptyLeaderboard');
            return;
        }
        for (const player of players) {
            const row = entries.insertRow();
            const rank = row.insertCell();
            rank.className = 'px-1 py-3 tabular-nums sm:px-2';
            rank.textContent = player.rank;
            const name = row.insertCell();
            name.className = 'px-1 py-3 sm:px-2';
            name.lang = 'en';
            name.textContent = player.nickname;
            const current = row.insertCell();
            current.className = 'px-1 py-3 text-right tabular-nums sm:px-2';
            current.textContent = player.currentStreak;
            const score = row.insertCell();
            score.className = 'px-1 py-3 text-right font-semibold tabular-nums sm:px-2';
            score.textContent = player.bestStreak;
            const rewards = row.insertCell();
            rewards.className = 'px-1 py-3 text-right tabular-nums sm:px-2';
            const rewardCount = document.createElement('span');
            rewardCount.setAttribute('aria-hidden', 'true');
            rewardCount.textContent = `${player.icecreams}× 🍦`;
            const rewardLabel = document.createElement('span');
            rewardLabel.className = 'sr-only';
            setGameText(rewardLabel, 'icecreamCount', player.icecreams);
            rewards.append(rewardCount, rewardLabel);
        }
        for (const button of sortButtons) {
            if (button.dataset.sort === sort) {
                button.parentElement.setAttribute('aria-sort', 'descending');
            } else {
                button.parentElement.removeAttribute('aria-sort');
            }
        }
        leaderboard.hidden = false;
        status.hidden = true;
    } catch {
        if (!request.signal.aborted) {
            status.hidden = false;
            setGameText(status, 'leaderboardUnavailable');
        }
    } finally {
        if (pendingSort === request) {
            pendingSort = undefined;
            leaderboard.removeAttribute('aria-busy');
        }
    }
}

async function loadNickname() {
    const token = localStorage.getItem(gameTokenKey);
    if (!token) return;

    const game = await requestGame('/me/progress', token).catch(() => null);
    if (game) {
        nickname.textContent = game.nickname;
        nicknameLine.hidden = false;
    }
}

initializeGameLanguage();
for (const button of sortButtons) {
    button.addEventListener('click', () => loadLeaderboard(button.dataset.sort));
}
loadLeaderboard();
loadNickname();
