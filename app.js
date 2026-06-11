document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // Theme Toggle Functionality
    // ----------------------------------------------------
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = themeToggleBtn.querySelector('i');
    
    // Check local storage or system preference
    const savedTheme = localStorage.getItem('portfolio-theme');
    if (savedTheme === 'light') {
        document.body.classList.remove('dark-theme');
        document.body.classList.add('light-theme');
        themeIcon.className = 'fa-solid fa-sun';
    } else {
        document.body.classList.add('dark-theme');
        document.body.classList.remove('light-theme');
        themeIcon.className = 'fa-solid fa-moon';
    }
    
    themeToggleBtn.addEventListener('click', () => {
        if (document.body.classList.contains('dark-theme')) {
            document.body.classList.remove('dark-theme');
            document.body.classList.add('light-theme');
            themeIcon.className = 'fa-solid fa-sun';
            localStorage.setItem('portfolio-theme', 'light');
        } else {
            document.body.classList.remove('light-theme');
            document.body.classList.add('dark-theme');
            themeIcon.className = 'fa-solid fa-moon';
            localStorage.setItem('portfolio-theme', 'dark');
        }
    });

    // ----------------------------------------------------
    // Mobile Navigation Drawer Toggle
    // ----------------------------------------------------
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    mobileMenuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        const menuIcon = mobileMenuBtn.querySelector('i');
        if (navMenu.classList.contains('active')) {
            menuIcon.className = 'fa-solid fa-xmark';
        } else {
            menuIcon.className = 'fa-solid fa-bars';
        }
    });

    // Close menu when clicking nav link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            mobileMenuBtn.querySelector('i').className = 'fa-solid fa-bars';
        });
    });

    // ----------------------------------------------------
    // Active Navigation Link on Scroll
    // ----------------------------------------------------
    const sections = document.querySelectorAll('section');
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', () => {
        // Sticky Header scroll styling
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Active links mapping
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 250)) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').slice(1) === current) {
                link.classList.add('active');
            }
        });
    });

    // ----------------------------------------------------
    // Text Parser & Data Ingestion from INFO
    // ----------------------------------------------------
    
    // Fallback default portfolio details in case fetch fails
    const fallbackData = {
        personalInfo: {
            name: "Annapureddy Thripada",
            title: "Software Engineering Student & Developer",
            email: "annapureddythripada@example.com",
            github: "https://github.com/annapureddythripada-cmyk",
            linkedin: "https://linkedin.com/in/annapureddythripada",
            location: "India"
        },
        aboutMe: "I am a passionate software engineering student specializing in systems programming and frontend development. I enjoy solving complex algorithmic problems and building beautiful, responsive web applications.",
        skills: [
            { category: "Languages", items: ["C", "C++", "HTML5", "CSS3", "JavaScript (ES6)"] },
            { category: "Developer Tools", items: ["Git", "VS Code", "Makefile", "GCC"] }
        ],
        projects: [
            {
                name: "2D Graphics Editor",
                description: "A robust desktop 2D graphics editor application developed in C, featuring shape rendering, brush customization, and custom canvas export capabilities.",
                link: "https://github.com/annapureddythripada-cmyk/2D-GRAPHICS-EDITOR"
            },
            {
                name: "IPL 2026 Toolkit",
                description: "A collection of C utilities and algorithms designed to process and analyze player statistics, match scores, and rankings for the Indian Premier League.",
                link: "https://github.com/annapureddythripada-cmyk/ipl2026"
            }
        ],
        education: [
            {
                degree: "B.Tech in Computer Science and Engineering",
                institution: "Vel Tech University",
                date: "2025 - Present"
            }
        ]
    };

    function parseInfoText(text) {
        const lines = text.split('\n');
        const data = {
            personalInfo: {},
            aboutMe: '',
            skills: [],
            projects: [],
            education: []
        };
        
        let currentSection = '';
        let currentProject = null;
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            // Section check
            if (line.startsWith('# ')) {
                currentSection = line.substring(2).trim().toLowerCase();
                currentProject = null;
                continue;
            }
            
            // Project check
            if (line.startsWith('## ')) {
                if (currentSection === 'projects') {
                    currentProject = { name: line.substring(3).trim(), description: '', link: '' };
                    data.projects.push(currentProject);
                }
                continue;
            }
            
            // Parse section body
            if (currentSection === 'personal info') {
                const colonIdx = line.indexOf(':');
                if (colonIdx !== -1) {
                    const key = line.substring(0, colonIdx).trim().toLowerCase();
                    const val = line.substring(colonIdx + 1).trim();
                    data.personalInfo[key] = val;
                }
            } else if (currentSection === 'about me') {
                data.aboutMe += (data.aboutMe ? '\n' : '') + line;
            } else if (currentSection === 'skills') {
                if (line.startsWith('-')) {
                    const skillContent = line.substring(1).trim();
                    const colonIdx = skillContent.indexOf(':');
                    if (colonIdx !== -1) {
                        const cat = skillContent.substring(0, colonIdx).trim();
                        const items = skillContent.substring(colonIdx + 1).split(',').map(itm => itm.trim());
                        data.skills.push({ category: cat, items: items });
                    } else {
                        data.skills.push({ category: 'General', items: [skillContent] });
                    }
                }
            } else if (currentSection === 'projects' && currentProject) {
                const colonIdx = line.indexOf(':');
                if (colonIdx !== -1) {
                    const key = line.substring(0, colonIdx).trim().toLowerCase();
                    const val = line.substring(colonIdx + 1).trim();
                    if (key === 'description') {
                        currentProject.description = val;
                    } else if (key === 'link') {
                        currentProject.link = val;
                    }
                }
            } else if (currentSection === 'education') {
                if (line.startsWith('-')) {
                    const eduContent = line.substring(1).trim();
                    const pipeIdx = eduContent.indexOf('|');
                    let degree = eduContent;
                    let institution = 'Vel Tech University';
                    let dateRange = '2025 - Present';
                    
                    if (pipeIdx !== -1) {
                        degree = eduContent.substring(0, pipeIdx).trim();
                        const remaining = eduContent.substring(pipeIdx + 1).trim();
                        const parenIdx = remaining.indexOf('(');
                        if (parenIdx !== -1) {
                            institution = remaining.substring(0, parenIdx).trim();
                            dateRange = remaining.substring(parenIdx + 1).replace(')', '').trim();
                        } else {
                            institution = remaining;
                        }
                    }
                    data.education.push({ degree, institution, date: dateRange });
                }
            }
        }
        
        // Sanitize check: If parsed data has no values, use fallbacks
        if (Object.keys(data.personalInfo).length === 0) data.personalInfo = fallbackData.personalInfo;
        if (!data.aboutMe) data.aboutMe = fallbackData.aboutMe;
        if (data.skills.length === 0) data.skills = fallbackData.skills;
        if (data.projects.length === 0) data.projects = fallbackData.projects;
        if (data.education.length === 0) data.education = fallbackData.education;
        
        return data;
    }

    // ----------------------------------------------------
    // DOM Renderer Functions
    // ----------------------------------------------------
    function renderPortfolio(data) {
        const info = data.personalInfo;
        
        // 1. Personal Info updates
        const name = info.name || "Annapureddy Thripada";
        const title = info.title || "Software Engineering Student & Developer";
        const email = info.email || "annapureddythripada@example.com";
        const github = info.github || "https://github.com/annapureddythripada-cmyk";
        const linkedin = info.linkedin || "https://linkedin.com/in/annapureddythripada";
        const location = info.location || "India";
        
        document.title = `${name} | E-Portfolio`;
        
        // Nav logo & Year
        document.getElementById('logo-text').textContent = name.split(' ').map(n => n[0]).join('');
        document.getElementById('footer-name').textContent = name;
        document.getElementById('footer-year').textContent = new Date().getFullYear();
        
        // Hero DOM elements
        document.getElementById('hero-name').textContent = name;
        document.getElementById('hero-about-preview').textContent = data.aboutMe.substring(0, 120) + (data.aboutMe.length > 120 ? '...' : '');
        
        // Typist effect for Hero Title
        initTypingAnimation(document.getElementById('hero-title-text'), title);
        
        // Hero Social Icons
        const socialIcons = document.getElementById('hero-social-icons');
        socialIcons.innerHTML = `
            ${github ? `<a href="${github}" target="_blank" class="social-icon" aria-label="GitHub"><i class="fa-brands fa-github"></i></a>` : ''}
            ${linkedin ? `<a href="${linkedin}" target="_blank" class="social-icon" aria-label="LinkedIn"><i class="fa-brands fa-linkedin"></i></a>` : ''}
            ${email ? `<a href="mailto:${email}" class="social-icon" aria-label="Email"><i class="fa-solid fa-envelope"></i></a>` : ''}
        `;
        
        // 2. About Section updates
        document.getElementById('about-text-content').textContent = data.aboutMe;
        document.getElementById('detail-email').textContent = email;
        document.getElementById('detail-email').href = `mailto:${email}`;
        document.getElementById('detail-location').textContent = location;
        
        const gitNode = document.getElementById('detail-github');
        gitNode.textContent = github.replace('https://', '');
        gitNode.href = github;
        
        const linkedNode = document.getElementById('detail-linkedin');
        linkedNode.textContent = linkedin.replace('https://', '');
        linkedNode.href = linkedin;
        
        // Contact details
        document.getElementById('contact-email').textContent = email;
        document.getElementById('contact-email').href = `mailto:${email}`;
        document.getElementById('contact-location').textContent = location;

        // 3. Skills Renderer
        const skillsContainer = document.getElementById('skills-container');
        skillsContainer.innerHTML = '';
        
        const categoryIcons = {
            'languages': 'fa-solid fa-terminal',
            'developer tools': 'fa-solid fa-toolbox',
            'tools & technologies': 'fa-solid fa-toolbox',
            'frameworks': 'fa-solid fa-cubes',
            'libraries': 'fa-solid fa-layer-group',
            'general': 'fa-solid fa-star'
        };
        
        data.skills.forEach(skillCat => {
            const catLower = skillCat.category.toLowerCase();
            const iconClass = categoryIcons[catLower] || 'fa-solid fa-screwdriver-wrench';
            
            const catCard = document.createElement('div');
            catCard.className = 'skill-category glass-card';
            
            const tagsHTML = skillCat.items.map(skill => `
                <div class="skill-tag">
                    <i class="fa-solid fa-circle-nodes" style="font-size:0.75rem; color: var(--primary-color);"></i>
                    <span>${skill}</span>
                </div>
            `).join('');
            
            catCard.innerHTML = `
                <h3><i class="${iconClass}"></i> ${skillCat.category}</h3>
                <div class="skills-list">
                    ${tagsHTML}
                </div>
            `;
            skillsContainer.appendChild(catCard);
        });

        // 4. Projects Renderer
        const projectsContainer = document.getElementById('projects-container');
        projectsContainer.innerHTML = '';
        
        const projectIconMap = [
            'fa-solid fa-pen-nib',
            'fa-solid fa-baseball-bat-ball',
            'fa-solid fa-sliders',
            'fa-solid fa-chart-line'
        ];
        
        data.projects.forEach((proj, idx) => {
            const card = document.createElement('div');
            card.className = 'project-card glass-card';
            
            const iconClass = projectIconMap[idx % projectIconMap.length];
            
            card.innerHTML = `
                <div class="project-icon-wrapper">
                    <i class="${iconClass}"></i>
                </div>
                <h3>${proj.name}</h3>
                <p class="project-desc">${proj.description}</p>
                <div class="project-footer">
                    <a href="${proj.link || '#'}" target="_blank" class="project-link">
                        <span>View Repository</span>
                        <i class="fa-solid fa-arrow-up-right-from-square"></i>
                    </a>
                </div>
            `;
            projectsContainer.appendChild(card);
        });

        // 5. Education Renderer
        const eduTimeline = document.getElementById('education-timeline');
        eduTimeline.innerHTML = '';
        
        data.education.forEach(edu => {
            const timelineItem = document.createElement('div');
            timelineItem.className = 'timeline-item';
            
            timelineItem.innerHTML = `
                <div class="timeline-dot"></div>
                <div class="timeline-card glass-card">
                    <span class="timeline-date">${edu.date}</span>
                    <h3>${edu.degree}</h3>
                    <div class="timeline-institution">${edu.institution}</div>
                </div>
            `;
            eduTimeline.appendChild(timelineItem);
        });
    }

    // Typing effect for the Hero Subtitle
    function initTypingAnimation(element, fullText) {
        element.textContent = '';
        let index = 0;
        let isTyping = true;
        
        function type() {
            if (isTyping) {
                if (index < fullText.length) {
                    element.textContent += fullText.charAt(index);
                    index++;
                    setTimeout(type, 60);
                } else {
                    isTyping = false;
                    setTimeout(type, 3000); // Wait 3 seconds before resetting
                }
            } else {
                if (index > 0) {
                    element.textContent = fullText.substring(0, index - 1);
                    index--;
                    setTimeout(type, 30);
                } else {
                    isTyping = true;
                    setTimeout(type, 500); // Short pause before retyping
                }
            }
        }
        type();
    }

    // ----------------------------------------------------
    // Fetch and Load the INFO File
    // ----------------------------------------------------
    const loader = document.getElementById('loader');
    
    fetch('INFO')
        .then(response => {
            if (!response.ok) {
                throw new Error("Could not load INFO file, loading defaults.");
            }
            return response.text();
        })
        .then(text => {
            const data = parseInfoText(text);
            renderPortfolio(data);
            hideLoader();
        })
        .catch(err => {
            console.warn(err.message);
            renderPortfolio(fallbackData);
            hideLoader();
        });

    function hideLoader() {
        loader.classList.add('fade-out');
        setTimeout(() => {
            loader.style.display = 'none';
        }, 500);
    }

    // ----------------------------------------------------
    // Interactive Contact Form (Mock Submit)
    // ----------------------------------------------------
    const contactForm = document.getElementById('contact-form');
    const formFeedback = document.getElementById('form-feedback');
    const submitBtn = document.getElementById('form-submit-btn');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Add loading state
        submitBtn.classList.add('btn-loading');
        
        // Simulating submission delay
        setTimeout(() => {
            submitBtn.classList.remove('btn-loading');
            contactForm.classList.add('hidden');
            formFeedback.classList.remove('hidden');
            
            // Optional reset back after some time
            setTimeout(() => {
                contactForm.reset();
                contactForm.classList.remove('hidden');
                formFeedback.classList.add('hidden');
            }, 60000); // resets after 60s
        }, 1500);
    });
});
