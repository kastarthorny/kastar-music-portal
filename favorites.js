let allFavoriteTracks = [];
let currentTrack = null;

const favoritesContainer = document.getElementById('favoritesContainer');
const emptyMessage = document.getElementById('emptyMessage');
const audioPlayer = document.getElementById('audioPlayer');
const playBtn = document.getElementById('playBtn');
const stopBtn = document.getElementById('stopBtn');
const progressBar = document.getElementById('progressBar');
const volumeSlider = document.getElementById('volumeSlider');
const playerTitle = document.getElementById('playerTitle');
const playerArtist = document.getElementById('playerArtist');
const currentTimeDisplay = document.getElementById('currentTime');
const durationDisplay = document.getElementById('duration');

playBtn.addEventListener('click', () => {
    if (audioPlayer.src) audioPlayer.play();
});

stopBtn.addEventListener('click', () => {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
});

progressBar.addEventListener('change', (e) => {
    audioPlayer.currentTime = (e.target.value / 100) * audioPlayer.duration;
});

audioPlayer.addEventListener('timeupdate', () => {
    if (audioPlayer.duration) {
        progressBar.value = (audioPlayer.currentTime / audioPlayer.duration) * 100;
        currentTimeDisplay.textContent = formatTime(audioPlayer.currentTime);
    }
});

audioPlayer.addEventListener('loadedmetadata', () => {
    durationDisplay.textContent = formatTime(audioPlayer.duration);
    progressBar.value = 0;
});

volumeSlider.addEventListener('change', (e) => {
    audioPlayer.volume = e.target.value / 100;
});

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

async function fetchFavoriteDetails(trackIds) {
    if (trackIds.length === 0) return [];

    const ids = trackIds.join(',');

    try {
        const response = await fetch(
            `https://itunes.apple.com/lookup?id=${ids}&entity=song`
        );

        if (!response.ok) {
            throw new Error('API did not respond');
        }

        const data = await response.json();
        return data.results ? data.results.filter(r => r.previewUrl) : [];

    } catch (error) {
        console.error('Error loading favorite songs:', error);
        return [];
    }
}

function displayFavoriteTracks(tracks) {
    if (tracks.length === 0) {
        favoritesContainer.innerHTML = '';
        emptyMessage.classList.remove('hidden');
        return;
    }

    emptyMessage.classList.add('hidden');
    favoritesContainer.innerHTML = '';
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];

    tracks.forEach(track => {
        const card = document.createElement('div');
        card.className = 'music-card';

        const isFavorited = favorites.includes(track.trackId);

        card.innerHTML = `
            <img src="${track.artworkUrl100}" alt="${track.trackName}" class="card-image">
            <div class="card-content">
                <div class="card-title">${track.trackName}</div>
                <div class="card-artist">${track.artistName}</div>
                <div class="card-buttons">
                    <button class="btn-play" onclick="playTrack(${track.trackId})">▶ Play</button>
                    <button class="btn-heart ${isFavorited ? 'liked' : ''}" onclick="toggleFavorite(${track.trackId}, this)">♥</button>
                </div>
            </div>
        `;

        favoritesContainer.appendChild(card);
    });
}

function playTrack(trackId) {
    const track = allFavoriteTracks.find(t => t.trackId === trackId);

    if (!track || !track.previewUrl) {
        return;
    }

    currentTrack = track;
    audioPlayer.src = track.previewUrl;
    playerTitle.textContent = track.trackName;
    playerArtist.textContent = track.artistName;
    audioPlayer.play();
}

function toggleFavorite(trackId, button) {
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

    if (favorites.includes(trackId)) {
        favorites = favorites.filter(id => id !== trackId);
        button.classList.remove('liked');

        allFavoriteTracks = allFavoriteTracks.filter(t => t.trackId !== trackId);
        displayFavoriteTracks(allFavoriteTracks);
    } else {
        favorites.push(trackId);
        button.classList.add('liked');
    }

    localStorage.setItem('favorites', JSON.stringify(favorites));
}

async function initializePage() {
    volumeSlider.value = 70;
    audioPlayer.volume = 0.7;

    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];

    if (favorites.length === 0) {
        emptyMessage.classList.remove('hidden');
        return;
    }

    allFavoriteTracks = await fetchFavoriteDetails(favorites);
    displayFavoriteTracks(allFavoriteTracks);
}

window.addEventListener('load', initializePage);