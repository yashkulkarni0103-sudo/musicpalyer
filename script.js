// script.js - Harmony Flow: Professional Music Player with Complete Audio Controls
// Features: Play/Pause, Next/Prev, Shuffle, Repeat, Volume, Progress Bar, Playlist, Search, Like/Favorite, Autoplay, Keyboard Shortcuts

class HarmonyFlowPlayer {
    constructor() {
        // Audio element
        this.audio = new Audio();
        
        // Playlist data (realistic tracks with metadata)
        this.playlist = [
            {
                id: 1,
                title: "Midnight Dreams",
                artist: "Aurora Waves",
                src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
                cover: "https://picsum.photos/id/104/400/400",
                liked: false,
                duration: 0
            },
            {
                id: 2,
                title: "Electric Echoes",
                artist: "Neon Pulse",
                src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
                cover: "https://picsum.photos/id/107/400/400",
                liked: false,
                duration: 0
            },
            {
                id: 3,
                title: "Starlight Serenade",
                artist: "Luna Bliss",
                src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
                cover: "https://picsum.photos/id/119/400/400",
                liked: false,
                duration: 0
            },
            {
                id: 4,
                title: "Velvet Skies",
                artist: "Deep Chords",
                src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
                cover: "https://picsum.photos/id/155/400/400",
                liked: false,
                duration: 0
            },
            {
                id: 5,
                title: "Neon Rain",
                artist: "Synthwave Dreams",
                src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
                cover: "https://picsum.photos/id/169/400/400",
                liked: false,
                duration: 0
            },
            {
                id: 6,
                title: "Ocean of Stars",
                artist: "Celestial Beats",
                src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
                cover: "https://picsum.photos/id/29/400/400",
                liked: false,
                duration: 0
            },
            {
                id: 7,
                title: "Urban Symphony",
                artist: "City Lights",
                src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
                cover: "https://picsum.photos/id/42/400/400",
                liked: false,
                duration: 0
            },
            {
                id: 8,
                title: "Whispering Pines",
                artist: "Forest Echo",
                src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
                cover: "https://picsum.photos/id/96/400/400",
                liked: false,
                duration: 0
            }
        ];
        
        // Player state
        this.currentIndex = 0;
        this.isPlaying = false;
        this.isShuffle = false;
        this.isRepeat = false;
        this.volume = 0.8;
        this.filteredPlaylist = [...this.playlist];
        this.searchQuery = "";
        
        // DOM Elements
        this.albumArt = document.getElementById('albumArt');
        this.songTitle = document.getElementById('songTitle');
        this.artistName = document.getElementById('artistName');
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.repeatBtn = document.getElementById('repeatBtn');
        this.progressBg = document.getElementById('progressBg');
        this.progressFill = document.getElementById('progressFill');
        this.progressThumb = document.getElementById('progressThumb');
        this.currentTimeSpan = document.getElementById('currentTime');
        this.totalTimeSpan = document.getElementById('totalTime');
        this.volumeBg = document.getElementById('volumeBg');
        this.volumeFill = document.getElementById('volumeFill');
        this.volumeThumb = document.getElementById('volumeThumb');
        this.volumeIcon = document.getElementById('volumeIcon');
        this.likeBtn = document.getElementById('likeBtn');
        this.waveform = document.getElementById('waveform');
        this.playlistSidebar = document.getElementById('playlistSidebar');
        this.playlistBtn = document.getElementById('playlistBtn');
        this.closeSidebar = document.getElementById('closeSidebar');
        this.playlistList = document.getElementById('playlistList');
        this.searchInput = document.getElementById('searchInput');
        
        // Initialize
        this.init();
    }
    
    init() {
        this.loadSong(this.currentIndex);
        this.setupEventListeners();
        this.renderPlaylist();
        this.setVolume(this.volume);
        this.updateButtonStates();
        
        // Load liked songs from localStorage
        this.loadLikedStatus();
        
        // Autoplay attempt (with user interaction fallback)
        setTimeout(() => {
            this.play();
        }, 500);
    }
    
    loadSong(index) {
        const song = this.filteredPlaylist[index];
        if (!song) return;
        
        // Update UI
        this.songTitle.textContent = song.title;
        this.artistName.textContent = song.artist;
        this.albumArt.src = song.cover;
        this.albumArt.alt = `${song.title} cover`;
        
        // Set audio source
        this.audio.src = song.src;
        this.audio.load();
        
        // Reset progress
        this.progressFill.style.width = "0%";
        this.progressThumb.style.left = "0%";
        this.currentTimeSpan.textContent = "0:00";
        
        // Update like button
        this.updateLikeButton(song.liked);
        
        // Update active playlist item
        this.updatePlaylistActive();
        
        // Load duration when metadata loaded
        this.audio.addEventListener('loadedmetadata', () => {
            song.duration = this.audio.duration;
            this.totalTimeSpan.textContent = this.formatTime(this.audio.duration);
        }, { once: true });
        
        // If was playing, resume
        if (this.isPlaying) {
            this.audio.play().catch(e => {
                console.log("Autoplay blocked, waiting for user interaction");
                this.isPlaying = false;
                this.updatePlayButton();
            });
        }
    }
    
    play() {
        this.audio.play()
            .then(() => {
                this.isPlaying = true;
                this.updatePlayButton();
                this.waveform.classList.add('playing');
            })
            .catch(err => {
                console.log("Playback prevented:", err);
                this.isPlaying = false;
                this.updatePlayButton();
            });
    }
    
    pause() {
        this.audio.pause();
        this.isPlaying = false;
        this.updatePlayButton();
        this.waveform.classList.remove('playing');
    }
    
    togglePlayPause() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
    
    nextSong() {
        if (this.filteredPlaylist.length === 0) return;
        
        if (this.isShuffle) {
            let newIndex;
            do {
                newIndex = Math.floor(Math.random() * this.filteredPlaylist.length);
            } while (newIndex === this.currentIndex && this.filteredPlaylist.length > 1);
            this.currentIndex = newIndex;
        } else {
            this.currentIndex = (this.currentIndex + 1) % this.filteredPlaylist.length;
        }
        
        this.loadSong(this.currentIndex);
        if (this.isPlaying) {
            this.play();
        }
    }
    
    prevSong() {
        if (this.filteredPlaylist.length === 0) return;
        
        // If current time > 3 seconds, restart song instead of going previous
        if (this.audio.currentTime > 3) {
            this.audio.currentTime = 0;
            return;
        }
        
        if (this.isShuffle) {
            let newIndex;
            do {
                newIndex = Math.floor(Math.random() * this.filteredPlaylist.length);
            } while (newIndex === this.currentIndex && this.filteredPlaylist.length > 1);
            this.currentIndex = newIndex;
        } else {
            this.currentIndex = (this.currentIndex - 1 + this.filteredPlaylist.length) % this.filteredPlaylist.length;
        }
        
        this.loadSong(this.currentIndex);
        if (this.isPlaying) {
            this.play();
        }
    }
    
    updateProgress() {
        if (this.audio.duration && !isNaN(this.audio.duration)) {
            const percent = (this.audio.currentTime / this.audio.duration) * 100;
            this.progressFill.style.width = `${percent}%`;
            this.progressThumb.style.left = `${percent}%`;
            this.currentTimeSpan.textContent = this.formatTime(this.audio.currentTime);
        }
    }
    
    setProgress(e) {
        const rect = this.progressBg.getBoundingClientRect();
        let x = e.clientX - rect.left;
        let width = rect.width;
        let percent = Math.min(100, Math.max(0, (x / width) * 100));
        
        if (this.audio.duration) {
            this.audio.currentTime = (percent / 100) * this.audio.duration;
        }
    }
    
    setVolume(value) {
        this.volume = Math.min(1, Math.max(0, value));
        this.audio.volume = this.volume;
        const percent = this.volume * 100;
        this.volumeFill.style.width = `${percent}%`;
        this.volumeThumb.style.left = `${percent}%`;
        
        // Update volume icon
        if (this.volume === 0) {
            this.volumeIcon.className = "fas fa-volume-mute";
        } else if (this.volume < 0.5) {
            this.volumeIcon.className = "fas fa-volume-down";
        } else {
            this.volumeIcon.className = "fas fa-volume-up";
        }
    }
    
    handleVolumeChange(e) {
        const rect = this.volumeBg.getBoundingClientRect();
        let x = e.clientX - rect.left;
        let width = rect.width;
        let percent = Math.min(100, Math.max(0, (x / width) * 100));
        this.setVolume(percent / 100);
    }
    
    toggleMute() {
        if (this.volume > 0) {
            this.lastVolume = this.volume;
            this.setVolume(0);
        } else {
            this.setVolume(this.lastVolume || 0.8);
        }
    }
    
    toggleShuffle() {
        this.isShuffle = !this.isShuffle;
        this.updateButtonStates();
    }
    
    toggleRepeat() {
        this.isRepeat = !this.isRepeat;
        this.audio.loop = this.isRepeat;
        this.updateButtonStates();
    }
    
    toggleLike() {
        const song = this.filteredPlaylist[this.currentIndex];
        if (song) {
            song.liked = !song.liked;
            // Also update in original playlist
            const originalSong = this.playlist.find(s => s.id === song.id);
            if (originalSong) originalSong.liked = song.liked;
            this.updateLikeButton(song.liked);
            this.renderPlaylist(); // Re-render to show updated like status
            this.saveLikedStatus();
            
            // Animation effect
            this.likeBtn.classList.add('liked');
            setTimeout(() => {
                if (!song.liked) this.likeBtn.classList.remove('liked');
            }, 300);
        }
    }
    
    updateLikeButton(liked) {
        const icon = this.likeBtn.querySelector('i');
        if (liked) {
            icon.className = "fas fa-heart";
            this.likeBtn.classList.add('liked');
        } else {
            icon.className = "far fa-heart";
            this.likeBtn.classList.remove('liked');
        }
    }
    
    handleSongEnd() {
        if (this.isRepeat) {
            this.audio.currentTime = 0;
            this.play();
        } else {
            this.nextSong();
        }
    }
    
    formatTime(seconds) {
        if (isNaN(seconds) || !isFinite(seconds)) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    renderPlaylist() {
        this.playlistList.innerHTML = '';
        const songsToShow = this.filteredPlaylist;
        
        if (songsToShow.length === 0) {
            const emptyMsg = document.createElement('li');
            emptyMsg.textContent = "No songs found";
            emptyMsg.style.justifyContent = "center";
            emptyMsg.style.color = "#9a94c4";
            this.playlistList.appendChild(emptyMsg);
            return;
        }
        
        songsToShow.forEach((song, idx) => {
            const li = document.createElement('li');
            li.setAttribute('data-index', idx);
            
            const isCurrent = (idx === this.currentIndex);
            
            li.innerHTML = `
                <img src="${song.cover}" alt="${song.title}">
                <div class="playlist-song-info">
                    <div class="title">${this.escapeHtml(song.title)}</div>
                    <div class="artist">${this.escapeHtml(song.artist)}</div>
                </div>
                ${song.liked ? '<i class="fas fa-heart" style="color:#ff3b6f"></i>' : ''}
                ${isCurrent ? '<i class="fas fa-play-circle playing-indicator"></i>' : ''}
            `;
            
            li.addEventListener('click', () => {
                this.currentIndex = idx;
                this.loadSong(this.currentIndex);
                this.play();
                this.closePlaylistSidebar();
            });
            
            this.playlistList.appendChild(li);
        });
    }
    
    updatePlaylistActive() {
        const items = this.playlistList.querySelectorAll('li');
        items.forEach((item, idx) => {
            const indicator = item.querySelector('.playing-indicator');
            if (idx === this.currentIndex) {
                if (!indicator) {
                    const icon = document.createElement('i');
                    icon.className = "fas fa-play-circle playing-indicator";
                    item.appendChild(icon);
                }
                item.classList.add('active');
            } else {
                if (indicator) indicator.remove();
                item.classList.remove('active');
            }
        });
    }
    
    updateButtonStates() {
        if (this.isShuffle) {
            this.shuffleBtn.classList.add('active');
        } else {
            this.shuffleBtn.classList.remove('active');
        }
        
        if (this.isRepeat) {
            this.repeatBtn.classList.add('active');
        } else {
            this.repeatBtn.classList.remove('active');
        }
    }
    
    updatePlayButton() {
        const icon = this.playBtn.querySelector('i');
        if (this.isPlaying) {
            icon.className = "fas fa-pause";
        } else {
            icon.className = "fas fa-play";
        }
    }
    
    searchSongs() {
        this.searchQuery = this.searchInput.value.toLowerCase();
        if (this.searchQuery === "") {
            this.filteredPlaylist = [...this.playlist];
        } else {
            this.filteredPlaylist = this.playlist.filter(song => 
                song.title.toLowerCase().includes(this.searchQuery) ||
                song.artist.toLowerCase().includes(this.searchQuery)
            );
        }
        
        // Reset current index if out of bounds
        if (this.currentIndex >= this.filteredPlaylist.length) {
            this.currentIndex = 0;
        }
        
        this.renderPlaylist();
        
        // Reload current song if it's still in filtered list
        const currentSongInFiltered = this.filteredPlaylist.some(s => s.id === this.playlist[this.currentIndex]?.id);
        if (!currentSongInFiltered && this.filteredPlaylist.length > 0) {
            this.currentIndex = 0;
            this.loadSong(this.currentIndex);
        } else if (this.filteredPlaylist.length > 0) {
            // Keep current song loaded but update display
            this.updatePlaylistActive();
        }
    }
    
    togglePlaylistSidebar() {
        this.playlistSidebar.classList.toggle('open');
        // Create overlay if not exists
        if (!this.overlay) {
            this.overlay = document.createElement('div');
            this.overlay.className = 'sidebar-overlay';
            document.body.appendChild(this.overlay);
            this.overlay.addEventListener('click', () => this.closePlaylistSidebar());
        }
        if (this.playlistSidebar.classList.contains('open')) {
            this.overlay.classList.add('active');
        } else {
            this.overlay.classList.remove('active');
        }
    }
    
    closePlaylistSidebar() {
        this.playlistSidebar.classList.remove('open');
        if (this.overlay) {
            this.overlay.classList.remove('active');
        }
    }
    
    saveLikedStatus() {
        const likedIds = this.playlist.filter(song => song.liked).map(song => song.id);
        localStorage.setItem('harmonyFlowLiked', JSON.stringify(likedIds));
    }
    
    loadLikedStatus() {
        const saved = localStorage.getItem('harmonyFlowLiked');
        if (saved) {
            const likedIds = JSON.parse(saved);
            this.playlist.forEach(song => {
                song.liked = likedIds.includes(song.id);
            });
            this.filteredPlaylist = [...this.playlist];
            this.renderPlaylist();
            if (this.filteredPlaylist[this.currentIndex]) {
                this.updateLikeButton(this.filteredPlaylist[this.currentIndex].liked);
            }
        }
    }
    
    escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }
    
    setupEventListeners() {
        // Audio events
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.handleSongEnd());
        this.audio.addEventListener('loadedmetadata', () => {
            if (this.filteredPlaylist[this.currentIndex]) {
                this.filteredPlaylist[this.currentIndex].duration = this.audio.duration;
            }
        });
        
        // Control buttons
        this.playBtn.addEventListener('click', () => this.togglePlayPause());
        this.prevBtn.addEventListener('click', () => this.prevSong());
        this.nextBtn.addEventListener('click', () => this.nextSong());
        this.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
        this.repeatBtn.addEventListener('click', () => this.toggleRepeat());
        this.likeBtn.addEventListener('click', () => this.toggleLike());
        
        // Progress bar
        this.progressBg.addEventListener('click', (e) => this.setProgress(e));
        
        // Volume control
        this.volumeBg.addEventListener('click', (e) => this.handleVolumeChange(e));
        this.volumeIcon.addEventListener('click', () => this.toggleMute());
        
        // Playlist
        this.playlistBtn.addEventListener('click', () => this.togglePlaylistSidebar());
        this.closeSidebar.addEventListener('click', () => this.closePlaylistSidebar());
        
        // Search
        this.searchInput.addEventListener('input', () => this.searchSongs());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.togglePlayPause();
            } else if (e.code === 'ArrowRight') {
                this.nextSong();
            } else if (e.code === 'ArrowLeft') {
                this.prevSong();
            } else if (e.code === 'KeyS' && e.ctrlKey) {
                e.preventDefault();
                this.toggleShuffle();
            } else if (e.code === 'KeyR' && e.ctrlKey) {
                e.preventDefault();
                this.toggleRepeat();
            } else if (e.code === 'Escape') {
                this.closePlaylistSidebar();
            }
        });
        
        // Handle visibility change (continue playing in background)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.isPlaying) {
                // Audio continues playing naturally
            }
        });
    }
}

// Initialize player when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.player = new HarmonyFlowPlayer();
});