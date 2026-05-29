let currentTrack = null;
let allTracks = [];

const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resultsContainer = document.getElementById('resultsContainer');
const errorBox = document.getElementById('errorBox');
const audioPlayer = document.getElementById('audioPlayer');
const playBtn = document.getElementById('playBtn');
const stopBtn = document.getElementById('stopBtn');
const progressBar = document.getElementById('progressBar');
const volumeSlider = document.getElementById('volumeSlider');
const playerTitle = document.getElementById('playerTitle');
const playerArtist = document.getElementById('playerArtist');
const currentTimeDisplay = document.getElementById('currentTime');
const durationDisplay = document.getElementById('duration');

searchBtn.addEventListener('click', performSearch);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') performSearch();
});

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

function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove('hidden');
    setTimeout(() => {
        errorBox.classList.add('hidden');
    }, 5000);
}

async function performSearch() {
    const searchTerm = searchInput.value.trim();

    if (!searchTerm) {
        showError('Please enter a song, artist, or album name to search.');
        return;
    }

    resultsContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #b3b3b3;">Searching...</p>';
    errorBox.classList.add('hidden');

    try {
        const response = await fetch(
            `https://itunes.apple.com/search?term=${encodeURIComponent(searchTerm)}&media=music&entity=song&limit=20`
        );

        if (!response.ok) {
            throw new Error('API did not respond');
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            resultsContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #b3b3b3;">No results found. Try another search.</p>';
            return;
        }

        allTracks = data.results.filter(track => track.previewUrl);

        if (allTracks.length === 0) {
            resultsContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #b3b3b3;">No results with preview available.</p>';
            return;
        }

        displayTracks(allTracks);

    } catch (error) {
        showError(`Error: ${error.message}. Please try again later.`);
        resultsContainer.innerHTML = '';
    }
}

function displayTracks(tracks) {
    resultsContainer.innerHTML = '';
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

        resultsContainer.appendChild(card);
    });
}

function playTrack(trackId) {
    const track = allTracks.find(t => t.trackId === trackId);

    if (!track || !track.previewUrl) {
        showError('This song preview is not available.');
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
    } else {
        favorites.push(trackId);
        button.classList.add('liked');
    }

    localStorage.setItem('favorites', JSON.stringify(favorites));
}

function initializePage() {
    volumeSlider.value = 70;
    audioPlayer.volume = 0.7;
}

window.addEventListener('load', initializePage);