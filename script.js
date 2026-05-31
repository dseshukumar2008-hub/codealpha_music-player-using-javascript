// Playlist Data - Using Relative Local Paths for GitHub Compatibility
const playlist = [
    {
        title: "Neon Dreams",
        artist: "Synthwave Architect",
        audio: "assets/audio/track1.mp3",
        cover: "assets/images/cover1.jpg"
    },
    {
        title: "Midnight Drive",
        artist: "Lofi Chillers",
        audio: "assets/audio/track2.mp3",
        cover: "assets/images/cover2.jpg"
    },
    {
        title: "Ocean Breeze",
        artist: "Acoustic Vibes",
        audio: "assets/audio/track3.mp3",
        cover: "assets/images/cover3.jpg"
    },
    {
        title: "Skyline Lights",
        artist: "Night Runner",
        audio: "assets/audio/track4.mp3",
        cover: "assets/images/cover4.jpg"
    },
    {
        title: "Echoes of Tomorrow",
        artist: "Future Pulse",
        audio: "assets/audio/track5.mp3",
        cover: "assets/images/cover5.jpg"
    },
    {
        title: "Lost in the Stars",
        artist: "Cosmic Drift",
        audio: "assets/audio/track6.mp3",
        cover: "assets/images/cover6.jpg"
    },
    {
        title: "Summer Memories",
        artist: "Sunset Waves",
        audio: "assets/audio/track7.mp3",
        cover: "assets/images/cover7.jpg"
    },
    {
        title: "Electric Horizon",
        artist: "Neon Frequency",
        audio: "assets/audio/track8.mp3",
        cover: "assets/images/cover8.jpg"
    }
];

// DOM Elements
const audio = document.getElementById('audio-element');
const btnPlayPause = document.getElementById('btn-play-pause');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnShuffle = document.getElementById('btn-shuffle');
const btnRepeat = document.getElementById('btn-repeat');
const btnMute = document.getElementById('btn-mute');

const albumCover = document.getElementById('album-cover');
const trackTitle = document.getElementById('track-title');
const trackArtist = document.getElementById('track-artist');
const errorMessageEl = document.getElementById('error-message');
const loadingSpinnerEl = document.getElementById('loading-spinner');

const progressContainer = document.getElementById('progress-container');
const progressBar = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const totalDurationEl = document.getElementById('total-duration');

const volumeSliderContainer = document.getElementById('volume-slider-container');
const volumeSlider = document.getElementById('volume-slider');
const volumeIcon = document.getElementById('volume-icon');

const playlistList = document.getElementById('playlist-list');
const playlistCount = document.getElementById('playlist-count');

// State
let currentSongIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;

// Initialize
function init() {
    // Load saved settings from LocalStorage
    const savedIndex = localStorage.getItem('musicPlayer_currentSong');
    if (savedIndex !== null && savedIndex < playlist.length) {
        currentSongIndex = parseInt(savedIndex);
    }

    const savedVolume = localStorage.getItem('musicPlayer_volume');
    const initialVolume = savedVolume !== null ? parseFloat(savedVolume) : 0.5;

    playlistCount.innerText = `${playlist.length} songs`;
    renderPlaylist();
    loadSong(currentSongIndex);
    audio.volume = initialVolume;
    updateVolumeSlider(initialVolume);
}

// Load Song
function loadSong(index) {
    const song = playlist[index];
    
    // Save to local storage
    localStorage.setItem('musicPlayer_currentSong', index);
    
    // Reset UI states
    errorMessageEl.style.display = 'none';
    loadingSpinnerEl.style.display = 'block';
    
    audio.src = song.audio;
    audio.load(); // explicitly load the new src
    
    albumCover.src = song.cover;
    trackTitle.innerText = song.title;
    trackArtist.innerText = song.artist;
    
    // Fallback for missing images
    albumCover.onerror = function() {
        this.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMzMzMiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZm9udC1zaXplPSIyMCIgZmlsbD0iI2ZmZiIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+Tm8gQ292ZXI8L3RleHQ+PC9zdmc+';
    };

    // Update active state in playlist
    document.querySelectorAll('.playlist-item').forEach((item, idx) => {
        item.classList.remove('active');
        if (idx === index) {
            item.classList.add('active');
        }
    });

    // Reset progress
    progressBar.style.width = '0%';
    currentTimeEl.innerText = '0:00';
    totalDurationEl.innerText = '0:00';
}

// Audio Event Handlers for Reliability
audio.addEventListener('canplay', () => {
    loadingSpinnerEl.style.display = 'none';
    errorMessageEl.style.display = 'none';
});

audio.addEventListener('waiting', () => {
    loadingSpinnerEl.style.display = 'block';
});

audio.addEventListener('error', (e) => {
    loadingSpinnerEl.style.display = 'none';
    errorMessageEl.innerText = "Track unavailable. Please check if the audio file exists.";
    errorMessageEl.style.display = 'block';
    pauseSong();
});

// Play & Pause
function togglePlay() {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
}

function playSong() {
    // Check if ready to play or trying to load
    let playPromise = audio.play();
    
    if (playPromise !== undefined) {
        playPromise.then(_ => {
            isPlaying = true;
            btnPlayPause.innerHTML = '<i class="fa-solid fa-pause"></i>';
            btnPlayPause.title = "Pause";
            albumCover.classList.add('playing');
        })
        .catch(error => {
            console.error("Playback failed:", error);
            // Handle auto-play prevention or missing file
            isPlaying = false;
            btnPlayPause.innerHTML = '<i class="fa-solid fa-play"></i>';
            btnPlayPause.title = "Play";
            albumCover.classList.remove('playing');
        });
    }
}

function pauseSong() {
    isPlaying = false;
    audio.pause();
    btnPlayPause.innerHTML = '<i class="fa-solid fa-play"></i>';
    btnPlayPause.title = "Play";
    albumCover.classList.remove('playing');
}

// Next & Previous
function nextSong() {
    if (isShuffle) {
        let randomIndex = currentSongIndex;
        while (randomIndex === currentSongIndex && playlist.length > 1) {
            randomIndex = Math.floor(Math.random() * playlist.length);
        }
        currentSongIndex = randomIndex;
    } else {
        currentSongIndex = (currentSongIndex + 1) % playlist.length;
    }
    loadSong(currentSongIndex);
    if (isPlaying) playSong();
}

function prevSong() {
    currentSongIndex = (currentSongIndex - 1 + playlist.length) % playlist.length;
    loadSong(currentSongIndex);
    if (isPlaying) playSong();
}

// Progress Bar Updates
function updateProgress(e) {
    if (isDraggingProgress) return; // Prevent jitter while dragging
    
    const { duration, currentTime } = e.srcElement;
    
    if (duration) {
        const progressPercent = (currentTime / duration) * 100;
        progressBar.style.width = `${progressPercent}%`;
        
        const currentMinutes = Math.floor(currentTime / 60);
        let currentSeconds = Math.floor(currentTime % 60);
        if (currentSeconds < 10) currentSeconds = `0${currentSeconds}`;
        currentTimeEl.innerText = `${currentMinutes}:${currentSeconds}`;

        const totalMinutes = Math.floor(duration / 60);
        let totalSeconds = Math.floor(duration % 60);
        if (totalSeconds < 10) totalSeconds = `0${totalSeconds}`;
        totalDurationEl.innerText = `${totalMinutes}:${totalSeconds}`;
    }
}

// Set Progress Bar via click or touch
let targetDragTime = 0;

function setProgress(e) {
    const rect = progressContainer.getBoundingClientRect();
    const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    let clickX = clientX - rect.left;
    if (clickX < 0) clickX = 0;
    if (clickX > rect.width) clickX = rect.width;
    
    const duration = audio.duration;
    if(duration && !isNaN(duration)) {
        targetDragTime = (clickX / rect.width) * duration;
        
        // Update UI instantly
        progressBar.style.width = `${(clickX / rect.width) * 100}%`;
        const currentMinutes = Math.floor(targetDragTime / 60);
        let currentSeconds = Math.floor(targetDragTime % 60);
        if (currentSeconds < 10) currentSeconds = `0${currentSeconds}`;
        currentTimeEl.innerText = `${currentMinutes}:${currentSeconds}`;
    }
}

// Set Volume via click or touch
function setVolume(e) {
    const rect = volumeSliderContainer.getBoundingClientRect();
    const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    let clickX = clientX - rect.left;
    let volume = clickX / rect.width;
    if (volume < 0) volume = 0;
    if (volume > 1) volume = 1;
    
    audio.volume = volume;
    updateVolumeSlider(volume);
}

function updateVolumeSlider(volume) {
    localStorage.setItem('musicPlayer_volume', volume); // Save volume
    volumeSlider.style.width = `${volume * 100}%`;
    if (volume === 0) {
        volumeIcon.className = 'fa-solid fa-volume-xmark';
    } else if (volume < 0.5) {
        volumeIcon.className = 'fa-solid fa-volume-low';
    } else {
        volumeIcon.className = 'fa-solid fa-volume-high';
    }
}

function toggleMute() {
    if (audio.volume > 0) {
        audio.setAttribute('data-volume', audio.volume);
        audio.volume = 0;
        updateVolumeSlider(0);
    } else {
        const prevVolume = audio.getAttribute('data-volume') || 0.5;
        audio.volume = prevVolume;
        updateVolumeSlider(prevVolume);
    }
}

// Render Playlist
function renderPlaylist() {
    playlistList.innerHTML = '';
    playlist.forEach((song, index) => {
        const li = document.createElement('li');
        li.classList.add('playlist-item');
        li.innerHTML = `
            <img src="${song.cover}" alt="${song.title}" class="playlist-item-img" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMzMzMiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZm9udC1zaXplPSIyMCIgZmlsbD0iI2ZmZiIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+Tm8gQ292ZXI8L3RleHQ+PC9zdmc+'">
            <div class="playlist-item-info">
                <div class="playlist-item-title">${song.title}</div>
                <div class="playlist-item-artist">${song.artist}</div>
            </div>
            <div class="playing-indicator">
                <div class="bar"></div>
                <div class="bar"></div>
                <div class="bar"></div>
            </div>
        `;
        li.addEventListener('click', () => {
            currentSongIndex = index;
            loadSong(currentSongIndex);
            playSong();
        });
        playlistList.appendChild(li);
    });
}

// Event Listeners
btnPlayPause.addEventListener('click', togglePlay);
btnNext.addEventListener('click', nextSong);
btnPrev.addEventListener('click', prevSong);
audio.addEventListener('timeupdate', updateProgress);
btnMute.addEventListener('click', toggleMute);

audio.addEventListener('ended', () => {
    if (isRepeat) {
        loadSong(currentSongIndex);
        playSong();
    } else {
        nextSong();
    }
});

btnShuffle.addEventListener('click', () => {
    isShuffle = !isShuffle;
    btnShuffle.classList.toggle('active');
    btnShuffle.title = isShuffle ? "Shuffle On" : "Shuffle Off";
});

btnRepeat.addEventListener('click', () => {
    isRepeat = !isRepeat;
    btnRepeat.classList.toggle('active');
    btnRepeat.title = isRepeat ? "Repeat On" : "Repeat Off";
});

// Drag progress/volume
let isDraggingProgress = false;
let isDraggingVolume = false;

function handleProgressMove(e) {
    if (isDraggingProgress && audio.duration && !isNaN(audio.duration)) {
        const rect = progressContainer.getBoundingClientRect();
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        let clickX = clientX - rect.left;
        if(clickX < 0) clickX = 0;
        if(clickX > rect.width) clickX = rect.width;
        
        targetDragTime = (clickX / rect.width) * audio.duration;
        
        // Update UI immediately for smooth dragging
        progressBar.style.width = `${(clickX / rect.width) * 100}%`;
        const currentMinutes = Math.floor(targetDragTime / 60);
        let currentSeconds = Math.floor(targetDragTime % 60);
        if (currentSeconds < 10) currentSeconds = `0${currentSeconds}`;
        currentTimeEl.innerText = `${currentMinutes}:${currentSeconds}`;
        
        // DO NOT set audio.currentTime here. It causes mass buffering/restarts on many browsers.
    }
}

function handleProgressEnd() {
    if (isDraggingProgress) {
        isDraggingProgress = false;
        if (audio.duration && !isNaN(audio.duration)) {
            // Commit the time exactly once upon release
            audio.currentTime = targetDragTime;
        }
    }
}

function handleVolumeMove(e) {
    if (isDraggingVolume) {
        setVolume(e);
    }
}

// Mouse & Touch events for progress
progressContainer.addEventListener('mousedown', (e) => {
    isDraggingProgress = true;
    setProgress(e);
});
progressContainer.addEventListener('touchstart', (e) => {
    isDraggingProgress = true;
    setProgress(e);
}, {passive: true});

window.addEventListener('mouseup', handleProgressEnd);
window.addEventListener('touchend', handleProgressEnd);

window.addEventListener('mousemove', handleProgressMove);
window.addEventListener('touchmove', handleProgressMove, {passive: true});

// Mouse & Touch events for volume
volumeSliderContainer.addEventListener('mousedown', (e) => {
    isDraggingVolume = true;
    setVolume(e);
});
volumeSliderContainer.addEventListener('touchstart', (e) => {
    isDraggingVolume = true;
    setVolume(e);
}, {passive: true});

window.addEventListener('mouseup', () => isDraggingVolume = false);
window.addEventListener('touchend', () => isDraggingVolume = false);

window.addEventListener('mousemove', handleVolumeMove);
window.addEventListener('touchmove', handleVolumeMove, {passive: true});

// Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        togglePlay();
    } else if (e.code === 'ArrowRight') {
        nextSong();
    } else if (e.code === 'ArrowLeft') {
        prevSong();
    }
});

// Start
init();
