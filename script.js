document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const authSection = document.getElementById('authSection');
    const gallerySection = document.getElementById('gallerySection');
    const photosSection = document.getElementById('photosSection');

    const loginCard = document.getElementById('loginCard');
    const forgotPasswordCard = document.getElementById('forgotPasswordCard');
    
    const loginForm = document.getElementById('loginForm');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    
    // Auth Input Elements
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const errorMessage = document.getElementById('errorMessage');
    const loginBtn = document.getElementById('loginBtn');

    const secQ1Input = document.getElementById('secQ1');
    const secQ2Input = document.getElementById('secQ2');
    const secErrorMessage = document.getElementById('secErrorMessage');
    const verifySecBtn = document.getElementById('verifySecBtn');

    // Controls
    const forgotPasswordBtn = document.getElementById('forgotPasswordBtn');
    const backToLoginBtn = document.getElementById('backToLoginBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    // Gallery Elements
    const foldersGrid = document.getElementById('foldersGrid');
    
    // Photo View Elements
    const photosGrid = document.getElementById('photosGrid');
    const currentFolderName = document.getElementById('currentFolderName');
    const backToGalleryBtn = document.getElementById('backToGalleryBtn');
    const photoUpload = document.getElementById('photoUpload');

    // Array of beautiful quotes for the cards
    const shayaris = [
        "Aapki muskurahat meri sabse nayab daulat hai...",
        "Tum mili to laga jaise jeene ka naya bahana mil gaya.",
        "Har lamha tumhare sath jiyo, yahi meri dua hai.",
        "Mera dil sirf tumhare liye dhadakta hai 💖",
        "Chand bhi tumhare roop ke aage fika lagta hai.",
        "Mera sab kuch tum hi toh ho ✨",
        "Tumse hi meri har khushi mukammal hai.",
        "Jab dekha tujhe pehli dafa, waqt wahi thehar gaya."
    ];

    // Floating Particles
    function createParticles() {
        const container = document.getElementById('particles-container');
        if (!container) return;
        const emojis = ['✨', '⭐', '✦', '✧'];
        for(let i = 0; i < 25; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            p.style.left = Math.random() * 100 + 'vw';
            p.style.animationDuration = (Math.random() * 25 + 35) + 's'; /* Drastically slowed down stars */
            p.style.animationDelay = (Math.random() * 15) + 's';
            p.style.fontSize = (Math.random() * 14 + 12) + 'px';
            container.appendChild(p);
        }
    }
    createParticles();

    // Global State
    let currentFolderId = null;
    let foldersData = [];

    // --- Cloud Integrations (Supabase & Cloudinary) ---
    const { supabaseUrl, supabaseKey, cloudinaryCloudName, cloudinaryUploadPreset } = window.appConfig || {};
    const isCloudEnabled = supabaseUrl && supabaseUrl !== 'YOUR_SUPABASE_PROJECT_URL_HERE' && supabaseKey && supabaseKey !== 'YOUR_SUPABASE_ANON_KEY_HERE';
    let supabase = null;
    
    if (isCloudEnabled) {
        supabase = window.supabase.createClient(supabaseUrl, supabaseKey);
    }

    // --- Data Initialization ---
    async function loadGalleryData() {
        if (isCloudEnabled) {
            try {
                const { data, error } = await supabase.from('gallery_data').select('*').eq('id', 1).single();
                if (data && data.foldersData) {
                    foldersData = data.foldersData;
                } else {
                    initDefaultFolders();
                    await saveGalleryData();
                }
            } catch (err) {
                console.error("Supabase load error:", err);
                initDefaultFolders();
            }
        } else {
            const stored = localStorage.getItem('my_world_data');
            if (stored) {
                foldersData = JSON.parse(stored);
            } else {
                initDefaultFolders();
                saveGalleryData();
            }
        }
        
        // Schema migration support
        foldersData.forEach(f => {
            if (!f.theme) f.theme = 'prince';
            if (f.photos && !f.items) f.items = f.photos;
            if (!f.items) f.items = [];
        });
        if (!foldersData.find(f => f.theme === 'chat')) {
            foldersData.push({ id: 5, name: 'Our Chat', theme: 'chat', icon: 'heart', items: [] });
            saveGalleryData();
        }
    }

    function initDefaultFolders() {
        foldersData = [
            { id: 1, name: 'Prince', theme: 'prince', icon: 'crown', items: [] },
            { id: 2, name: 'Princess', theme: 'princess', icon: 'tiara', items: [] },
            { id: 3, name: 'Humari Kahani', theme: 'kahani', icon: 'infinity', items: [] },
            { id: 4, name: 'Suno', theme: 'suno', icon: 'microphone', items: [] },
            { id: 5, name: 'Our Chat', theme: 'chat', icon: 'heart', items: [] }
        ];
    }

    async function saveGalleryData() {
        if (isCloudEnabled && supabase) {
            try {
                await supabase.from('gallery_data').upsert({ id: 1, foldersData: foldersData });
            } catch(e) {
                console.error("Supabase save error", e);
            }
        }
        try {
            localStorage.setItem('my_world_data', JSON.stringify(foldersData));
        } catch (e) {
            if (e.name === 'QuotaExceededError') {
                alert("Storage limit reached! Please delete some items.");
            }
        }
    }

    // --- Master Credentials ---
    const MASTER_USER = "Fizza ka Abdullah";
    const MASTER_PASS = "Kharoos";
    const MASTER_ANS_1 = "red";
    const MASTER_ANS_2 = "2026"; // E.g. who is it for? -> change the question in html maybe.

    // --- Authentication Logic ---
    async function checkInitialization() {
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        
        document.body.classList.remove('gallery-theme');
        
        if (isLoggedIn) {
            authSection.style.display = 'none';
            document.body.classList.add('gallery-theme');
            await loadGalleryData();
            renderFolders();
            gallerySection.style.display = 'flex';
            photosSection.style.display = 'none';
        } else {
            authSection.style.display = 'block';
            gallerySection.style.display = 'none';
            photosSection.style.display = 'none';
            forgotPasswordCard.style.display = 'none';
            loginCard.style.display = 'block';
        }
    }
    
    checkInitialization();

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        
        if (!username || !password) {
            showError(errorMessage, loginCard, "Please enter both username and password.");
            return;
        }

        setLoadingState(loginBtn, "Verifying...");

        setTimeout(() => {
            if (username === MASTER_USER && password === MASTER_PASS) {
                document.body.classList.add('success-state');
                localStorage.setItem('isLoggedIn', 'true');
                setTimeout(() => {
                    resetLoadingState(loginBtn, "Unlock Gallery", '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>');
                    document.body.classList.remove('success-state');
                    usernameInput.value = '';
                    passwordInput.value = '';
                    
                    checkInitialization();
                }, 500);
            } else {
                resetLoadingState(loginBtn, "Unlock Gallery", '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>');
                showError(errorMessage, loginCard, "Invalid username or password!");
            }
        }, 800);
    });

    forgotPasswordBtn.addEventListener('click', () => {
        loginCard.style.display = 'none';
        forgotPasswordCard.style.display = 'block';
        secQ1Input.value = '';
        secQ2Input.value = '';
    });

    backToLoginBtn.addEventListener('click', () => {
        forgotPasswordCard.style.display = 'none';
        loginCard.style.display = 'block';
    });

    forgotPasswordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const ans1 = secQ1Input.value.trim().toLowerCase();
        const ans2 = secQ2Input.value.trim().toLowerCase();

        if (!ans1 || !ans2) {
            showError(secErrorMessage, forgotPasswordCard, "Please answer both questions.");
            return;
        }

        setLoadingState(verifySecBtn, "Verifying...");

        setTimeout(() => {
            resetLoadingState(verifySecBtn, "Verify Answers", '');
            if (ans1 === MASTER_ANS_1 && ans2 === MASTER_ANS_2) {
                alert(`Your password is: ${MASTER_PASS}`);
                forgotPasswordCard.style.display = 'none';
                loginCard.style.display = 'block';
            } else {
                showError(secErrorMessage, forgotPasswordCard, "Incorrect answers.");
            }
        }, 800);
    });

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            gallerySection.style.animation = 'fadeOutScale 0.4s forwards';
            setTimeout(() => {
                gallerySection.style.animation = 'fadeIn 0.6s ease-out forwards';
                localStorage.removeItem('isLoggedIn');
                checkInitialization();
            }, 400);
        });
    }

    // --- UI Render Methods ---
    function renderFolders() {
        foldersGrid.innerHTML = '';
        
        foldersData.forEach(folder => {
            const card = document.createElement('div');
            card.className = `folder-card folder-card-${folder.theme}`; // Dynamic border themes
            
            // Generate peek items (up to 3 images)
            let peekHTML = '';
            const images = folder.items ? folder.items.filter(i => i.startsWith('data:image')) : [];
            if (images.length > 0) {
                const count = Math.min(images.length, 3);
                peekHTML = '<div class="peek-photos">';
                for(let i=0; i<count; i++) {
                    peekHTML += `<div class="peek-photo peek-${i}" style="background-image: url('${images[i]}')"></div>`;
                }
                peekHTML += '</div>';
            }

            // Custom SVG Selection
            let svgContent = '';
            if (folder.icon === 'crown') svgContent = '<path d="M2 22h20M2 19L5 7l5 5 2-8 2 8 5-5 3 12H2z" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
            else if (folder.icon === 'tiara') svgContent = '<path d="M12 4l3 6 6-1-4 6 2 6-7-4-7 4 2-6-4-6 6 1 3-6z" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="4" r="1.5" fill="currentColor"/><circle cx="5" cy="9" r="1.5" fill="currentColor"/><circle cx="19" cy="9" r="1.5" fill="currentColor"/>';
            else if (folder.icon === 'infinity') svgContent = '<path d="M18.178 7.373c-2.43 0-5.467 4.093-6.178 5.627-.711-1.534-3.748-5.627-6.178-5.627-3.048 0-4.822 2.766-4.822 5.627 0 3.738 3.535 5.627 6.178 5.627 2.43 0 5.468-4.093 6.178-5.627.712 1.534 3.748 5.627 6.178 5.627 3.048 0 4.822-2.766 4.822-5.627 0-3.738-3.535-5.627-6.178-5.627z" stroke="currentColor" fill="none" stroke-width="2"/>';
            else if (folder.icon === 'microphone') svgContent = '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" fill="none" stroke="currentColor" stroke-width="2"/>';
            else if (folder.icon === 'heart') svgContent = '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
            else svgContent = '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" stroke="currentColor" fill="none" stroke-width="1.5"/>';

            card.innerHTML = `
                ${peekHTML}
                <div class="folder-icon-wrapper ${folder.theme}-glow">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">${svgContent}</svg>
                </div>
                <div class="folder-info">
                    <h3>${folder.name}</h3>
                    <p>${(folder.items || []).length} Items</p>
                </div>
            `;
            
            card.addEventListener('click', () => openFolder(folder.id));
            foldersGrid.appendChild(card);
        });

        const createCard = document.createElement('div');
        createCard.className = 'folder-card create-new';
        createCard.innerHTML = `
            <div class="folder-icon-wrapper dashed-border">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </div>
            <div class="folder-info">
                <h3>New Folder</h3>
                <p>Create</p>
            </div>
        `;
        createCard.addEventListener('click', createNewFolder);
        foldersGrid.appendChild(createCard);
    }

    function createNewFolder() {
        const folderName = prompt("Enter new folder name:");
        if (folderName && folderName.trim()) {
            const themes = ['prince', 'princess', 'kahani', 'suno', 'chat'];
            const icons = ['crown', 'tiara', 'infinity', 'microphone', 'heart'];
            const randomIdx = Math.floor(Math.random() * themes.length);
            
            const newFolder = {
                id: Date.now(),
                name: folderName.trim(),
                theme: themes[randomIdx],
                icon: icons[randomIdx],
                items: []
            };
            
            foldersData.push(newFolder);
            saveGalleryData();
            renderFolders();
        }
    }

    // --- Photo View Logic ---
    function openFolder(folderId) {
        currentFolderId = folderId;
        const folder = foldersData.find(f => f.id === folderId);
        
        currentFolderName.textContent = folder.name;
        
        gallerySection.style.display = 'none';
        photosSection.style.display = 'flex';
        
        renderPhotos();
    }

    backToGalleryBtn.addEventListener('click', () => {
        photosSection.style.display = 'none';
        gallerySection.style.display = 'flex';
        renderFolders(); // Update counts
    });

    function renderPhotos() {
        photosGrid.innerHTML = '';
        const folder = foldersData.find(f => f.id === currentFolderId);
        
        const uploadLabel = document.getElementById('uploadLabel');
        const chatInputArea = document.getElementById('chatInputArea');
        
        if (folder.theme === 'chat') {
            if(uploadLabel) uploadLabel.style.display = 'none';
            if(chatInputArea) chatInputArea.style.display = 'flex';
            photosGrid.classList.add('mode-chat');
        } else {
            if(uploadLabel) uploadLabel.style.display = 'flex';
            if(chatInputArea) chatInputArea.style.display = 'none';
            photosGrid.classList.remove('mode-chat');
        }

        if (!folder.items || folder.items.length === 0) {
            photosGrid.innerHTML = `<p style="color: var(--text-secondary); width: 100%; text-align: center; margin-top: 40px; grid-column: 1 / -1;">No entries in this folder yet.</p>`;
            return;
        }

        folder.items.forEach((itemData, index) => {
            const c = document.createElement('div');
            
            if (itemData.startsWith('text:')) {
                const parts = itemData.substring(5).split(':|:');
                const timestamp = parts[0];
                const message = parts[1];
                c.className = 'chat-bubble';
                c.innerHTML = `
                    <div class="chat-text">${message}</div>
                    <div class="chat-bubble-timestamp">${timestamp}</div>
                    <button class="delete-chat-btn" data-index="${index}" title="Remove Msg">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                `;
                photosGrid.appendChild(c);
            } else if (itemData.startsWith('data:audio')) {
                c.className = 'audio-card';
                c.innerHTML = `
                    <button class="delete-photo-btn delete-audio" data-index="${index}" title="Remove Audio">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                    <div class="waveform-container" id="wave-${index}">
                        <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
                    </div>
                    <div class="audio-controls">
                        <span class="audio-title">Whisper ${index + 1}</span>
                        <button class="play-pause-btn" data-audio-id="${index}">
                            <svg class="play-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                            <svg class="pause-icon" style="display:none;" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                        </button>
                        <audio id="audio-${index}" src="${itemData}"></audio>
                    </div>
                `;
                photosGrid.appendChild(c);
            } else {
                c.className = 'photo-card';
                const quote = shayaris[index % shayaris.length];
                
                // Add magical design elements 
                let extraFront = '';
                if (folder.theme === 'prince') extraFront = '<div class="corner-crown">👑</div>';
                if (folder.theme === 'princess') extraFront = '<div class="sparkles-overlay">🦋</div>';

                c.innerHTML = `
                    <div class="photo-inner">
                        <div class="photo-front theme-${folder.theme}">
                            ${extraFront}
                            <img src="${itemData}" alt="Uploaded via gallery" class="clickable-image" data-src="${itemData}">
                            <div class="photo-caption">Memory ${index + 1} ✨</div>
                            <button class="delete-photo-btn" data-index="${index}" title="Remove Photo">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            </button>
                        </div>
                        <div class="photo-back">
                            <div class="photo-quote">"${quote}"</div>
                        </div>
                    </div>
                `;
                photosGrid.appendChild(c);
            }
        });

        // Delete handlers logic for all item types
        document.querySelectorAll('.delete-photo-btn, .delete-chat-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.getAttribute('data-index'));
                if (confirm('Delete this entry?')) {
                    folder.items.splice(idx, 1);
                    saveGalleryData();
                    renderPhotos(); // Re-render logic
                }
            });
        });

        // Photo Lightbox handlers delegated globally below.

        // Audio Player Handlers
        document.querySelectorAll('.play-pause-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = btn.getAttribute('data-audio-id');
                const audioEl = document.getElementById(`audio-${idx}`);
                const waveCont = document.getElementById(`wave-${idx}`);
                const playIcon = btn.querySelector('.play-icon');
                const pauseIcon = btn.querySelector('.pause-icon');
                
                if (audioEl.paused) {
                    audioEl.play();
                    waveCont.classList.add('playing');
                    btn.classList.add('playing');
                    playIcon.style.display = 'none';
                    pauseIcon.style.display = 'block';
                } else {
                    audioEl.pause();
                    waveCont.classList.remove('playing');
                    btn.classList.remove('playing');
                    playIcon.style.display = 'block';
                    pauseIcon.style.display = 'none';
                }
                
                audioEl.onended = () => {
                    waveCont.classList.remove('playing');
                    btn.classList.remove('playing');
                    playIcon.style.display = 'block';
                    pauseIcon.style.display = 'none';
                };
            });
        });
    }

    const uploadBtn = document.getElementById('uploadBtn');
    if (uploadBtn) {
        uploadBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const folder = foldersData.find(f => f.id === currentFolderId);
            
            if (cloudinaryCloudName && cloudinaryCloudName !== 'YOUR_CLOUDINARY_CLOUD_NAME_HERE') {
                // Open Cloudinary Widget
                cloudinary.createUploadWidget({
                    cloudName: cloudinaryCloudName,
                    uploadPreset: cloudinaryUploadPreset,
                    sources: ['local', 'url', 'camera'],
                    multiple: true,
                    clientAllowedFormats: ['image', 'audio', 'video'],
                    maxImageFileSize: 10000000 // 10MB
                }, (error, result) => {
                    if (!error && result && result.event === "success") {
                        if (!folder.items) folder.items = [];
                        folder.items.push(result.info.secure_url);
                        saveGalleryData();
                        renderPhotos();
                    }
                }).open();
            } else {
                alert("Cloudinary keys are missing! Please set them in config.js to upload photos to the cloud.");
            }
        });
    }

    // --- Chat Diary Logic ---
    const sendMessageBtn = document.getElementById('sendMessageBtn');
    const chatMessage = document.getElementById('chatMessage');
    
    function sendChat() {
        if(!chatMessage) return;
        const text = chatMessage.value.trim();
        if (!text) return;
        const folder = foldersData.find(f => f.id === currentFolderId);
        if(!folder.items) folder.items = [];
        
        // Auto convert to local time string nicely formatted array element
        const now = new Date();
        const opts = { hour: '2-digit', minute: '2-digit' };
        const timeStr = now.toLocaleTimeString([], opts);
        
        folder.items.push(`text:${timeStr}:|:${text}`);
        
        saveGalleryData();
        renderPhotos();
        chatMessage.value = '';
        setTimeout(() => {
            photosGrid.scrollTo({ top: photosGrid.scrollHeight, behavior: 'smooth' });
        }, 100);
    }

    if (sendMessageBtn) {
        sendMessageBtn.addEventListener('click', sendChat);
        chatMessage.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendChat();
        });
    }

    // --- Helper Functions ---
    function showError(errorElement, cardElement, message) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
        
        cardElement.style.animation = 'none';
        cardElement.offsetHeight;
        cardElement.style.animation = 'shake 0.4s ease-in-out';
        
        setTimeout(() => {
            errorElement.classList.remove('show');
        }, 3000);
    }

    function setLoadingState(btn, text) {
        btn.dataset.originalInner = btn.innerHTML;
        btn.innerHTML = `
            <svg class="spinner" viewBox="0 0 50 50" style="width: 20px; height: 20px; animation: rotate 2s linear infinite;">
                <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-dasharray="90, 150" style="animation: dash 1.5s ease-in-out infinite;"></circle>
            </svg>
            <span>${text}</span>
        `;
        btn.style.opacity = '0.8';
        btn.style.pointerEvents = 'none';
    }

    function resetLoadingState(btn, text, svgIcon) {
        btn.innerHTML = `<span>${text}</span>${svgIcon}`;
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
    }

    // Dynamic styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes rotate { 100% { transform: rotate(360deg); } }
        @keyframes dash {
            0% { stroke-dasharray: 1, 200; stroke-dashoffset: 0; }
            50% { stroke-dasharray: 90, 200; stroke-dashoffset: -35px; }
            100% { stroke-dasharray: 90, 200; stroke-dashoffset: -124px; }
        }
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .spinner circle { stroke: white; }
        
        .setup-icon {
            background: linear-gradient(135deg, #e11d48 0%, #be123c 100%);
            box-shadow: 0 10px 20px -10px rgba(225, 29, 72, 0.5);
        }
        
        .setup-btn {
            background: linear-gradient(135deg, #e11d48 0%, #be123c 100%);
            box-shadow: 0 10px 20px -10px rgba(225, 29, 72, 0.5);
        }
        
        .setup-btn:hover {
            background: linear-gradient(135deg, #be123c 0%, #9f1239 100%);
            box-shadow: 0 15px 25px -10px rgba(225, 29, 72, 0.6);
        }

        .reset-link {
            text-align: center;
            margin-top: 24px;
            font-size: 13px;
            cursor: pointer;
            color: var(--text-secondary);
            transition: color 0.3s ease;
        }

        .reset-link:hover {
            color: var(--text-primary);
            text-decoration: underline;
        }

    `;
    document.head.appendChild(style);

    // --- Lightbox Global Events Controls ---
    const lbClose = document.getElementById('lightbox-close');
    const lb = document.getElementById('lightbox');
    if(lbClose && lb) {
        lbClose.addEventListener('click', () => {
            lb.style.display = 'none';
            document.getElementById('lightbox-img').src = '';
        });
        lb.addEventListener('click', (e) => {
            if(e.target === lb) {
                lb.style.display = 'none';
                document.getElementById('lightbox-img').src = '';
            }
        });
    }

    // Global Photo Card Click Delegate
    document.addEventListener('click', (e) => {
        const card = e.target.closest('.photo-card');
        if (card) {
            // Ignore delete button clicks
            if (e.target.closest('.delete-photo-btn')) return;

            const img = card.querySelector('.clickable-image');
            if (lb && img) {
                document.getElementById('lightbox-img').src = img.getAttribute('data-src');
                lb.style.display = 'block';
            }
        }
    });

});
