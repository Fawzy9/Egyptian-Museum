// Mobile Navigation Toggle
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');

if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        navToggle.innerHTML = navLinks.classList.contains('active') 
            ? '<i class="fas fa-times"></i>' 
            : '<i class="fas fa-bars"></i>';
    });

    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            navToggle.innerHTML = '<i class="fas fa-bars"></i>';
        });
    });
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            // Close mobile menu if open
            if (navLinks && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                navToggle.innerHTML = '<i class="fas fa-bars"></i>';
            }
            
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

// Video Camera Access
const video = document.getElementById("video");
let currentStream = null;
let facingMode = 'environment'; // 'environment' for back camera, 'user' for front

// تشغيل الكاميرا
async function startCamera() {
    try {
        // Stop any existing stream
        if (currentStream) {
            currentStream.getTracks().forEach(track => track.stop());
        }
        
        const constraints = {
            video: {
                facingMode: facingMode,
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        };
        
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = stream;
        currentStream = stream;
        
        // Play video
        video.play().catch(e => console.log("Video play error:", e));
        
    } catch (err) {
        console.error('Error accessing camera:', err);
        if (document.getElementById('result-info')) {
            document.getElementById('result-info').innerHTML = 
                'Camera access denied. Please allow camera access to use the recognition feature.';
        }
        alert("Camera access denied!");
    }
}

// Toggle between front and back camera
function toggleCamera() {
    facingMode = facingMode === 'environment' ? 'user' : 'environment';
    startCamera();
}

// Initialize camera on page load
window.addEventListener('load', () => {
    if (video) {
        // Check if device is mobile
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        
        // Start with back camera on mobile, user camera on desktop
        facingMode = isMobile ? 'environment' : 'user';
        
        startCamera();
    }
});

// التعرف على التمثال
async function identify() {
    // التحقق من توفر الكاميرا
    if (!currentStream) {
        alert("Camera not available. Please allow camera access.");
        return;
    }

    // إظهار مؤشر تحميل للجوالات
    const identifyBtn = document.getElementById('identify-btn');
    const originalText = identifyBtn.innerHTML;
    identifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Scanning...';
    identifyBtn.disabled = true;

    try {
        let canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        let ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0);

        let blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg"));
        let formData = new FormData();
        formData.append("image", blob, "frame.jpg");

        // إضافة timeout للطلبات على الجوال
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);

        let response = await fetch("http://127.0.0.1:5000/predict", {
            method: "POST",
            body: formData,
            signal: controller.signal
        }).finally(() => clearTimeout(timeoutId));

        let data = await response.json();

        const title = document.getElementById("result-title");
        const info = document.getElementById("result-info");

        title.classList.remove("result-animated");
        info.classList.remove("result-animated");

        setTimeout(() => {
            title.innerHTML = data.label;
            info.innerHTML = data.info.replace(/\n/g, "<br>");
            title.classList.add("result-animated");
            info.classList.add("result-animated");

            // إزالة أي زر View3D موجود مسبقًا
            let existingBtn = document.getElementById("view3d-btn");
            if (existingBtn) existingBtn.remove();

            // قائمة التماثيل المتوفرة (طابق الاسم مع فولدرك بالضبط بدون فراغات)
            const folderNames = [
                "Nefertiti",
                "MaskofTutankhamun",
                "bustoframessesii",
                "Akhenaten"
            ];

            // تنظيف الاسم المرسل من السيرفر
            let name = data.label.trim().replace(/\s+/g, '');

            console.log("Label from server:", data.label);
            console.log("Cleaned name:", name);

            // إضافة الزر فقط إذا التمثال موجود
            if (folderNames.includes(name)) {
                const container = document.querySelector(".button-container");

                const btn = document.createElement("button");
                btn.id = "view3d-btn";
                btn.innerHTML = '<i class="fas fa-cube"></i> View 3D Model';
                btn.className = "btn";
                btn.style.background = "linear-gradient(to right, #8B7355, #A0522D)";
                btn.style.color = "white";
                btn.style.border = "2px solid #DAA520";

                btn.onclick = () => {
                    // إضافة تأثير تحميل للجوال
                    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
                    setTimeout(() => {
                        window.location.href = `${name}/index2.html`;
                    }, 300);
                };

                container.appendChild(btn);
                
                // Scroll to button on mobile
                if (window.innerWidth < 768) {
                    btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        }, 10);

    } catch (error) {
        console.error("Recognition error:", error);
        alert("Recognition failed. Please try again.");
    } finally {
        // استعادة حالة الزر
        identifyBtn.innerHTML = originalText;
        identifyBtn.disabled = false;
    }
}

// تحويل الاسم إلى حروف فرعونية
function convertName() {
    const mapping = {
        a: "Ꜣ", b: "𓃀", c: "𓎡", d: "𓂧",
        e: "𓇋", f: "𓆑", g: "𓎼", h: "𓉔",
        i: "𓇋", j: "𓆓", k: "𓎡", l: "𓃭",
        m: "𓅓", n: "𓈖", o: "𓍯", p: "𓊪",
        q: "𓏘", r: "𓂋", s: "𓋴", t: "𓏏",
        u: "𓅱", v: "𓆑", w: "𓅱", x: "𓐍",
        y: "𓇋", z: "𓊃"
    };
    
    let name = document.getElementById("pharaoh-input").value.toLowerCase();
    if (!name.trim()) {
        alert("Please enter a name first!");
        return;
    }
    
    let output = "";
    for (let char of name) { 
        output += mapping[char] || char; 
    }
    
    const resultElement = document.getElementById("pharaoh-result");
    resultElement.innerHTML = "<span style='font-size:26px;color:gold;'>" + output + "</span>";
    resultElement.classList.add('result-animated');
    
    // إظهار زر التنزيل
    document.getElementById("download-btn").style.display = "inline-block";
    
    // إخفاء الرسوم المتحركة بعد انتهائها
    setTimeout(() => {
        resultElement.classList.remove('result-animated');
    }, 500);
    
    // Scroll to result on mobile
    if (window.innerWidth < 768) {
        resultElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// تنزيل النتيجة كصورة PNG
function downloadName() {
    const resultElem = document.getElementById("pharaoh-result");
    let text = resultElem.innerText.trim();
    
    if (!text) { 
        alert("Please convert your name first!"); 
        return; 
    }

    // إظهار مؤشر تحميل للجوالات
    const downloadBtn = document.getElementById('download-btn');
    const originalText = downloadBtn.innerHTML;
    downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
    downloadBtn.disabled = true;

    setTimeout(() => {
        const canvas = document.createElement("canvas");
        // تعديل حجم الكانفاس بناءً على حجم الشاشة
        const isMobile = window.innerWidth < 768;
        canvas.width = isMobile ? 600 : 900;
        canvas.height = isMobile ? 400 : 500;
        const ctx = canvas.getContext("2d");

        // خلفية رملية
        ctx.fillStyle = "#f5deb3";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // إطار ذهبي
        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 14;
        ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

        // تحديد حجم الخط المناسب
        let fontSize = isMobile ? 50 : 80;
        ctx.font = `bold ${fontSize}px 'Noto Sans Egyptian Hieroglyphs', serif`;
        
        while (ctx.measureText(text).width > canvas.width - 100 && fontSize > 20) {
            fontSize -= 5;
            ctx.font = `bold ${fontSize}px 'Noto Sans Egyptian Hieroglyphs', serif`;
        }

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        // إضافة ظل للنص
        ctx.shadowColor = "rgba(37, 9, 2, 0.5)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        
        ctx.fillStyle = "#250902";
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);

        // إضافة توقيع
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.font = "20px Arial";
        ctx.fillStyle = "#8B4513";
        ctx.fillText("Egyptian Museum", canvas.width / 2, canvas.height - 40);

        const link = document.createElement("a");
        link.download = "pharaoh_name.png";
        link.href = canvas.toDataURL("image/png");
        link.click();

        // استعادة حالة الزر
        downloadBtn.innerHTML = originalText;
        downloadBtn.disabled = false;
    }, 100);
}

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (navbar) {
        if (window.scrollY > 100) {
            navbar.style.padding = "10px 0";
            navbar.style.backgroundColor = "rgba(10, 10, 10, 0.98)";
        } else {
            navbar.style.padding = "15px 0";
            navbar.style.backgroundColor = "rgba(10, 10, 10, 0.95)";
        }
    }
});

// Active nav link based on scroll position
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= (sectionTop - 150)) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Handle orientation change
window.addEventListener('orientationchange', () => {
    // إعادة تشغيل الكاميرا عند تغيير الاتجاه
    setTimeout(() => {
        if (video && currentStream) {
            startCamera();
        }
    }, 300);
});

// Prevent zoom on double tap (for mobile)
let lastTouchEnd = 0;
document.addEventListener('touchend', (event) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// Handle input focus on mobile (prevent zoom)
const inputs = document.querySelectorAll('input, textarea, button');
inputs.forEach(input => {
    input.addEventListener('touchstart', () => {
        if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
            input.style.fontSize = '16px';
        }
    }, { passive: true });
    
    input.addEventListener('focus', () => {
        if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
            input.style.fontSize = '16px';
        }
        
        // Scroll input into view on mobile
        if (window.innerWidth < 768) {
            setTimeout(() => {
                input.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
        }
    });
    
    input.addEventListener('blur', () => {
        if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
            input.style.fontSize = '';
        }
    });
});

// Detect if device is iOS
function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
}

// Detect if device is Android
function isAndroid() {
    return /Android/.test(navigator.userAgent);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Set current year in footer
    const yearSpan = document.querySelector('.footer-bottom p');
    if (yearSpan) {
        const currentYear = new Date().getFullYear();
        yearSpan.innerHTML = yearSpan.innerHTML.replace('2023', currentYear);
    }
    
    // تحميل Font Awesome ديناميكيًا إذا لم يكن موجودًا
    if (!document.querySelector('link[href*="font-awesome"]')) {
        const faLink = document.createElement('link');
        faLink.rel = 'stylesheet';
        faLink.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';
        document.head.appendChild(faLink);
    }
    
    // تحميل خط الهيروغليفية ديناميكيًا
    if (!document.querySelector('link[href*="Noto+Sans+Egyptian+Hieroglyphs"]')) {
        const fontLink = document.createElement('link');
        fontLink.rel = 'stylesheet';
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Egyptian+Hieroglyphs&display=swap';
        document.head.appendChild(fontLink);
    }
    
    // إضافة CSS إضافي للجوال
    const mobileCSS = document.createElement('style');
    mobileCSS.textContent = `
        @media (max-width: 767px) {
            #pharaoh-result span {
                font-size: 22px !important;
                word-break: break-all;
            }
            
            .btn {
                min-height: 44px;
                padding: 14px 20px;
            }
            
            #video {
                object-fit: cover;
            }
            
            .home-image img {
                height: 250px !important;
            }
        }
        
        @media (max-width: 480px) {
            .main-title {
                font-size: 1.8rem !important;
            }
            
            .home-buttons {
                flex-direction: column;
            }
            
            .home-buttons .btn {
                width: 100%;
                max-width: 100%;
            }
            
            #result-title {
                font-size: 1.3rem !important;
            }
        }
        
        /* تحسينات للأجهزة اللوحية */
        @media (min-width: 768px) and (max-width: 1024px) {
            .home-content {
                grid-template-columns: 1fr !important;
            }
            
            .recognition-container {
                grid-template-columns: 1fr !important;
            }
        }
        
        /* إصلاحات للـ iOS */
        ${isIOS() ? `
            input, textarea, select {
                font-size: 16px !important;
            }
            
            .btn {
                -webkit-appearance: none;
                border-radius: 5px;
            }
        ` : ''}
    `;
    document.head.appendChild(mobileCSS);
});

// Handle resize events
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // إعادة ضبط حجم الكاميرا عند تغيير حجم النافذة
        if (video && video.videoWidth) {
            video.style.height = 'auto';
        }
    }, 250);
});

// تحسين أداء الجوال
if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(err => {
            console.log('ServiceWorker registration failed: ', err);
        });
    });
}

// إضافة مؤشر التحميل العام
document.addEventListener('readystatechange', () => {
    if (document.readyState === 'loading') {
        const loader = document.createElement('div');
        loader.id = 'global-loader';
        loader.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: var(--dark-bg);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
            transition: opacity 0.3s;
        `;
        loader.innerHTML = `
            <div style="text-align: center;">
                <div class="hieroglyph" style="font-size: 4rem; color: var(--gold); margin-bottom: 20px;">𓁍</div>
                <div style="color: var(--gold); font-size: 1.2rem;">Loading Egyptian Museum...</div>
            </div>
        `;
        document.body.appendChild(loader);
    } else if (document.readyState === 'complete') {
        const loader = document.getElementById('global-loader');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => {
                if (loader.parentNode) {
                    loader.parentNode.removeChild(loader);
                }
            }, 300);
        }
    }
});