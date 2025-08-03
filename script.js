// 전역 변수
let entries = JSON.parse(localStorage.getItem('dailyEntries')) || [];
let books = JSON.parse(localStorage.getItem('books')) || [];

// DOM이 로드된 후 실행
document.addEventListener('DOMContentLoaded', function() {
    // 오늘 날짜를 기본값으로 설정
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
    
    // 저장된 기록들을 표시
    displayEntries();
    
    // 저장된 도서들을 표시
    displayBooks();
    
    // 대시보드 업데이트
    updateDashboard();
    
    // 모바일 메뉴 토글
    setupMobileMenu();
    
    // 부드러운 스크롤
    setupSmoothScroll();
});

// 모바일 메뉴 설정
function setupMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
}

// 부드러운 스크롤 설정
function setupSmoothScroll() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
}

// 섹션 표시 함수
function showSection(sectionId) {
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.scrollIntoView({
            behavior: 'smooth'
        });
    }
}

// 기록 저장 함수
function saveEntry() {
    const date = document.getElementById('date').value;
    const title = document.getElementById('title').value;
    const content = document.getElementById('content').value;
    const category = document.getElementById('category').value;
    const tags = document.getElementById('tags').value;
    
    // 유효성 검사
    if (!date || !title || !content) {
        alert('날짜, 제목, 내용을 모두 입력해주세요.');
        return;
    }
    
    // 새 기록 객체 생성
    const newEntry = {
        id: Date.now(),
        date: date,
        title: title,
        content: content,
        category: category,
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        createdAt: new Date().toISOString()
    };
    
    // 배열에 추가
    entries.unshift(newEntry);
    
    // 로컬 스토리지에 저장
    localStorage.setItem('dailyEntries', JSON.stringify(entries));
    
    // 화면에 표시
    displayEntries();
    
    // 대시보드 업데이트
    updateDashboard();
    
    // 폼 초기화
    document.getElementById('title').value = '';
    document.getElementById('content').value = '';
    document.getElementById('tags').value = '';
    
    // 성공 메시지
    showNotification('기록이 성공적으로 저장되었습니다!', 'success');
}

// 기록 표시 함수
function displayEntries() {
    const container = document.getElementById('entries-container');
    
    if (entries.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">아직 저장된 기록이 없습니다. 첫 번째 기록을 작성해보세요!</p>';
        return;
    }
    
    container.innerHTML = entries.map(entry => `
        <div class="entry-item">
            <div class="entry-header">
                <span class="entry-title">${entry.title}</span>
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <span class="entry-category">${entry.category}</span>
                    <span class="entry-date">${formatDate(entry.date)}</span>
                </div>
            </div>
            <div class="entry-content">${entry.content}</div>
            ${entry.tags.length > 0 ? `
                <div class="entry-tags">
                    ${entry.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            ` : ''}
            <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                <button class="btn btn-outline" style="padding: 0.3rem 0.8rem; font-size: 0.8rem;" onclick="editEntry(${entry.id})">
                    <i class="fas fa-edit"></i> 수정
                </button>
                <button class="btn btn-outline" style="padding: 0.3rem 0.8rem; font-size: 0.8rem; color: #dc3545; border-color: #dc3545;" onclick="deleteEntry(${entry.id})">
                    <i class="fas fa-trash"></i> 삭제
                </button>
            </div>
        </div>
    `).join('');
}

// 날짜 포맷 함수
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// 기록 수정 함수
function editEntry(entryId) {
    const entry = entries.find(e => e.id === entryId);
    if (!entry) return;
    
    // 폼에 기존 데이터 채우기
    document.getElementById('date').value = entry.date;
    document.getElementById('title').value = entry.title;
    document.getElementById('content').value = entry.content;
    document.getElementById('category').value = entry.category;
    document.getElementById('tags').value = entry.tags.join(', ');
    
    // 저장 버튼을 수정 모드로 변경
    const saveButton = document.querySelector('.btn-primary');
    saveButton.innerHTML = '<i class="fas fa-save"></i> 수정하기';
    saveButton.onclick = () => updateEntry(entryId);
    
    // 일상 기록 섹션으로 스크롤
    showSection('daily');
}

// 기록 업데이트 함수
function updateEntry(entryId) {
    const date = document.getElementById('date').value;
    const title = document.getElementById('title').value;
    const content = document.getElementById('content').value;
    const category = document.getElementById('category').value;
    const tags = document.getElementById('tags').value;
    
    if (!date || !title || !content) {
        alert('날짜, 제목, 내용을 모두 입력해주세요.');
        return;
    }
    
    // 기존 기록 업데이트
    const entryIndex = entries.findIndex(e => e.id === entryId);
    if (entryIndex !== -1) {
        entries[entryIndex] = {
            ...entries[entryIndex],
            date: date,
            title: title,
            content: content,
            category: category,
            tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
            updatedAt: new Date().toISOString()
        };
        
        // 로컬 스토리지에 저장
        localStorage.setItem('dailyEntries', JSON.stringify(entries));
        
        // 화면에 표시
        displayEntries();
        
        // 대시보드 업데이트
        updateDashboard();
        
        // 폼 초기화
        document.getElementById('title').value = '';
        document.getElementById('content').value = '';
        document.getElementById('tags').value = '';
        
        // 저장 버튼을 원래대로 복원
        const saveButton = document.querySelector('.btn-primary');
        saveButton.innerHTML = '<i class="fas fa-save"></i> 저장하기';
        saveButton.onclick = saveEntry;
        
        showNotification('기록이 성공적으로 수정되었습니다!', 'success');
    }
}

// 기록 삭제 함수
function deleteEntry(entryId) {
    if (confirm('정말로 이 기록을 삭제하시겠습니까?')) {
        entries = entries.filter(e => e.id !== entryId);
        localStorage.setItem('dailyEntries', JSON.stringify(entries));
        displayEntries();
        updateDashboard();
        showNotification('기록이 삭제되었습니다.', 'info');
    }
}

// 영업 노하우 상세 보기
function showBusinessDetail(type) {
    const details = {
        crm: {
            title: '고객 관계 관리',
            content: `
                <h3>고객 관계 관리의 핵심</h3>
                <ul>
                    <li>고객의 니즈를 정확히 파악하는 방법</li>
                    <li>신뢰 관계 구축을 위한 커뮤니케이션 기법</li>
                    <li>고객 만족도를 높이는 서비스 제공 방법</li>
                    <li>장기적인 고객 관계 유지를 위한 전략</li>
                </ul>
                <h4>실전 팁</h4>
                <p>고객과의 모든 상호작용을 기록하고, 정기적으로 리뷰하여 개선점을 찾아보세요.</p>
            `
        },
        strategy: {
            title: '목표 달성 전략',
            content: `
                <h3>영업 목표 달성을 위한 전략</h3>
                <ul>
                    <li>SMART 목표 설정 방법</li>
                    <li>단계별 실행 계획 수립</li>
                    <li>진행 상황 모니터링과 피드백</li>
                    <li>어려움 극복을 위한 동기 부여 방법</li>
                </ul>
                <h4>실전 팁</h4>
                <p>매일 작은 목표를 설정하고 달성하는 습관을 만들어보세요.</p>
            `
        },
        teamwork: {
            title: '팀워크와 협업',
            content: `
                <h3>효과적인 팀워크 구축</h3>
                <ul>
                    <li>팀원 간 원활한 소통 방법</li>
                    <li>역할 분담과 책임감 있는 업무 수행</li>
                    <li>팀 성과 향상을 위한 협업 도구 활용</li>
                    <li>갈등 해결과 팀 분위기 개선</li>
                </ul>
                <h4>실전 팁</h4>
                <p>정기적인 팀 미팅을 통해 아이디어를 공유하고 함께 성장해보세요.</p>
            `
        }
    };
    
    const detail = details[type];
    if (detail) {
        const modal = createModal(detail.title, detail.content);
        document.body.appendChild(modal);
    }
}

// 교육 카테고리 표시
function showEducationCategory(category) {
    const educationContent = document.getElementById('education-content');
    const categories = {
        sales: {
            title: '영업 기법',
            items: [
                {
                    title: '고객 니즈 파악하기',
                    content: '고객의 진짜 니즈를 파악하는 질문 기법과 관찰 방법에 대해 알아봅니다.',
                    tags: ['질문기법', '관찰력', '니즈분석']
                },
                {
                    title: '프레젠테이션 기법',
                    content: '효과적인 제품/서비스 프레젠테이션을 위한 구조와 기법을 학습합니다.',
                    tags: ['프레젠테이션', '설득력', '구조화']
                },
                {
                    title: '객관 제기 처리',
                    content: '고객의 객관 제기를 효과적으로 처리하고 해결하는 방법을 알아봅니다.',
                    tags: ['객관제기', '문제해결', '고객만족']
                }
            ]
        },
        communication: {
            title: '커뮤니케이션',
            items: [
                {
                    title: '적극적 경청',
                    content: '고객의 말을 진정으로 듣고 이해하는 적극적 경청 기법을 학습합니다.',
                    tags: ['경청', '이해', '공감']
                },
                {
                    title: '설득력 있는 대화',
                    content: '고객을 설득할 수 있는 효과적인 대화 기법과 표현 방법을 알아봅니다.',
                    tags: ['설득', '대화', '표현']
                }
            ]
        },
        leadership: {
            title: '리더십',
            items: [
                {
                    title: '팀 리더십',
                    content: '팀을 이끌고 성과를 창출하는 리더십 기법을 학습합니다.',
                    tags: ['리더십', '팀관리', '성과창출']
                },
                {
                    title: '동기 부여',
                    content: '팀원들의 동기를 부여하고 잠재력을 끌어내는 방법을 알아봅니다.',
                    tags: ['동기부여', '잠재력', '성장']
                }
            ]
        },
        productivity: {
            title: '생산성 향상',
            items: [
                {
                    title: '시간 관리',
                    content: '효과적인 시간 관리와 우선순위 설정 방법을 학습합니다.',
                    tags: ['시간관리', '우선순위', '효율성']
                },
                {
                    title: '업무 프로세스 개선',
                    content: '업무 프로세스를 개선하여 생산성을 향상시키는 방법을 알아봅니다.',
                    tags: ['프로세스', '개선', '효율성']
                }
            ]
        },
        mindset: {
            title: '마인드셋',
            items: [
                {
                    title: '성장 마인드셋',
                    content: '지속적인 성장과 학습을 위한 마인드셋을 개발합니다.',
                    tags: ['성장', '학습', '마인드셋']
                },
                {
                    title: '긍정적 사고',
                    content: '어려운 상황에서도 긍정적으로 대처하는 방법을 학습합니다.',
                    tags: ['긍정', '대처', '회복력']
                }
            ]
        }
    };
    
    const selectedCategory = categories[category];
    if (selectedCategory) {
        educationContent.innerHTML = `
            <h3>${selectedCategory.title}</h3>
            ${selectedCategory.items.map(item => `
                <div class="learning-item">
                    <h4>${item.title}</h4>
                    <p>${item.content}</p>
                    <div class="learning-tags">
                        ${item.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                </div>
            `).join('')}
        `;
    }
}

// 모달 생성 함수
function createModal(title, content) {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 2000;
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            padding: 2rem;
            border-radius: 15px;
            max-width: 600px;
            max-height: 80vh;
            overflow-y: auto;
            position: relative;
        ">
            <button onclick="this.closest('.modal').remove()" style="
                position: absolute;
                top: 1rem;
                right: 1rem;
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
                color: #666;
            ">&times;</button>
            <h2 style="margin-bottom: 1rem; color: #333;">${title}</h2>
            <div style="color: #666; line-height: 1.6;">
                ${content}
            </div>
        </div>
    `;
    
    modal.className = 'modal';
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
    
    return modal;
}

// 알림 표시 함수
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 3000;
        animation: slideIn 0.3s ease-out;
    `;
    
    const colors = {
        success: '#28a745',
        error: '#dc3545',
        info: '#17a2b8',
        warning: '#ffc107'
    };
    
    notification.style.background = colors[type] || colors.info;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// CSS 애니메이션 추가
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// 검색 기능
function searchEntries(query) {
    if (!query) {
        displayEntries();
        return;
    }
    
    const filteredEntries = entries.filter(entry => 
        entry.title.toLowerCase().includes(query.toLowerCase()) ||
        entry.content.toLowerCase().includes(query.toLowerCase()) ||
        entry.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
    );
    
    displayFilteredEntries(filteredEntries);
}

// 필터링된 기록 표시
function displayFilteredEntries(filteredEntries) {
    const container = document.getElementById('entries-container');
    
    if (filteredEntries.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">검색 결과가 없습니다.</p>';
        return;
    }
    
    container.innerHTML = filteredEntries.map(entry => `
        <div class="entry-item">
            <div class="entry-header">
                <span class="entry-title">${entry.title}</span>
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <span class="entry-category">${entry.category}</span>
                    <span class="entry-date">${formatDate(entry.date)}</span>
                </div>
            </div>
            <div class="entry-content">${entry.content}</div>
            ${entry.tags.length > 0 ? `
                <div class="entry-tags">
                    ${entry.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            ` : ''}
        </div>
    `).join('');
}

// 도서 저장 함수
function saveBook() {
    const title = document.getElementById('bookTitle').value;
    const author = document.getElementById('bookAuthor').value;
    const description = document.getElementById('bookDescription').value;
    const category = document.getElementById('bookCategory').value;
    const tags = document.getElementById('bookTags').value;
    const imageFile = document.getElementById('bookImage').files[0];
    
    // 유효성 검사
    if (!title || !author || !description) {
        alert('도서 제목, 저자, 설명을 모두 입력해주세요.');
        return;
    }
    
    // 이미지 처리
    let imageData = null;
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            imageData = e.target.result;
            completeSaveBook(title, author, description, category, tags, imageData);
        };
        reader.readAsDataURL(imageFile);
    } else {
        completeSaveBook(title, author, description, category, tags, null);
    }
}

// 도서 저장 완료 함수
function completeSaveBook(title, author, description, category, tags, imageData) {
    // 새 도서 객체 생성
    const newBook = {
        id: Date.now(),
        title: title,
        author: author,
        description: description,
        category: category,
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        image: imageData,
        createdAt: new Date().toISOString()
    };
    
    // 배열에 추가
    books.unshift(newBook);
    
    // 로컬 스토리지에 저장
    localStorage.setItem('books', JSON.stringify(books));
    
    // 화면에 표시
    displayBooks();
    
    // 대시보드 업데이트
    updateDashboard();
    
    // 폼 초기화
    document.getElementById('bookTitle').value = '';
    document.getElementById('bookAuthor').value = '';
    document.getElementById('bookDescription').value = '';
    document.getElementById('bookTags').value = '';
    document.getElementById('bookImage').value = '';
    document.getElementById('imagePreview').innerHTML = '';
    document.getElementById('imagePreview').classList.remove('show');
    
    // 성공 메시지
    showNotification('도서가 성공적으로 추가되었습니다!', 'success');
}

// 이미지 미리보기 함수
function previewBookImage(event) {
    const file = event.target.files[0];
    const preview = document.getElementById('imagePreview');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="도서 이미지 미리보기">`;
            preview.classList.add('show');
        };
        reader.readAsDataURL(file);
    } else {
        preview.innerHTML = '';
        preview.classList.remove('show');
    }
}

// 도서 표시 함수
function displayBooks() {
    const container = document.getElementById('books-container');
    
    if (books.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">아직 추가된 도서가 없습니다. 첫 번째 도서를 추가해보세요!</p>';
        return;
    }
    
    container.innerHTML = books.map(book => `
        <div class="book-item" onclick="showBookDetail(${book.id})" style="cursor: pointer;">
            <div class="book-item-cover ${book.image ? '' : 'no-image'}">
                ${book.image ? `<img src="${book.image}" alt="${book.title}">` : '<i class="fas fa-book"></i>'}
            </div>
            <div class="book-item-info">
                <div class="book-item-title">${book.title}</div>
                <div class="book-item-author">${book.author}</div>
                <div class="book-item-description">${book.description}</div>
                <div class="book-item-category">${book.category}</div>
                ${book.tags.length > 0 ? `
                    <div class="book-item-tags">
                        ${book.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                ` : ''}
                <div class="book-item-actions" onclick="event.stopPropagation();">
                    <button class="btn btn-outline" style="padding: 0.3rem 0.8rem; font-size: 0.8rem;" onclick="editBook(${book.id})">
                        <i class="fas fa-edit"></i> 수정
                    </button>
                    <button class="btn btn-outline" style="padding: 0.3rem 0.8rem; font-size: 0.8rem; color: #dc3545; border-color: #dc3545;" onclick="deleteBook(${book.id})">
                        <i class="fas fa-trash"></i> 삭제
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// 도서 상세 보기 함수
function showBookDetail(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    const modalContent = `
        <div class="book-detail-modal">
            <div class="book-detail-header">
                <div class="book-detail-cover ${book.image ? '' : 'no-image'}">
                    ${book.image ? `<img src="${book.image}" alt="${book.title}">` : '<i class="fas fa-book"></i>'}
                </div>
                <div class="book-detail-info">
                    <h2>${book.title}</h2>
                    <p class="book-detail-author"><strong>저자:</strong> ${book.author}</p>
                    <p class="book-detail-category"><strong>카테고리:</strong> ${book.category}</p>
                    ${book.tags.length > 0 ? `
                        <div class="book-detail-tags">
                            <strong>태그:</strong>
                            ${book.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                        </div>
                    ` : ''}
                </div>
            </div>
            <div class="book-detail-content">
                <h3>도서 설명</h3>
                <p>${book.description}</p>
                <div class="book-detail-meta">
                    <p><strong>추가된 날짜:</strong> ${formatDate(book.createdAt)}</p>
                    ${book.updatedAt ? `<p><strong>수정된 날짜:</strong> ${formatDate(book.updatedAt)}</p>` : ''}
                </div>
            </div>
            <div class="book-detail-actions">
                <button class="btn btn-primary" onclick="editBook(${book.id}); this.closest('.modal').remove();">
                    <i class="fas fa-edit"></i> 수정하기
                </button>
                <button class="btn btn-outline" onclick="this.closest('.modal').remove();">
                    <i class="fas fa-times"></i> 닫기
                </button>
            </div>
        </div>
    `;
    
    const modal = createModal('도서 상세 정보', modalContent);
    document.body.appendChild(modal);
}

// 도서 수정 함수
function editBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    // 폼에 기존 데이터 채우기
    document.getElementById('bookTitle').value = book.title;
    document.getElementById('bookAuthor').value = book.author;
    document.getElementById('bookDescription').value = book.description;
    document.getElementById('bookCategory').value = book.category;
    document.getElementById('bookTags').value = book.tags.join(', ');
    
    // 이미지 미리보기 표시 (기존 이미지가 있는 경우)
    const imagePreview = document.getElementById('imagePreview');
    if (book.image) {
        imagePreview.innerHTML = `<img src="${book.image}" alt="도서 이미지 미리보기">`;
        imagePreview.classList.add('show');
    } else {
        imagePreview.innerHTML = '';
        imagePreview.classList.remove('show');
    }
    
    // 저장 버튼을 수정 모드로 변경
    const saveButton = document.querySelector('#books .btn-primary');
    saveButton.innerHTML = '<i class="fas fa-save"></i> 수정하기';
    saveButton.onclick = () => updateBook(bookId);
    
    // 도서 추천 섹션으로 스크롤
    showSection('books');
}

// 도서 업데이트 함수
function updateBook(bookId) {
    const title = document.getElementById('bookTitle').value;
    const author = document.getElementById('bookAuthor').value;
    const description = document.getElementById('bookDescription').value;
    const category = document.getElementById('bookCategory').value;
    const tags = document.getElementById('bookTags').value;
    const imageFile = document.getElementById('bookImage').files[0];
    
    if (!title || !author || !description) {
        alert('도서 제목, 저자, 설명을 모두 입력해주세요.');
        return;
    }
    
    // 기존 도서 찾기
    const bookIndex = books.findIndex(b => b.id === bookId);
    if (bookIndex === -1) return;
    
    // 이미지 처리
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            completeUpdateBook(bookId, title, author, description, category, tags, e.target.result);
        };
        reader.readAsDataURL(imageFile);
    } else {
        // 기존 이미지 유지
        const existingImage = books[bookIndex].image;
        completeUpdateBook(bookId, title, author, description, category, tags, existingImage);
    }
}

// 도서 업데이트 완료 함수
function completeUpdateBook(bookId, title, author, description, category, tags, imageData) {
    const bookIndex = books.findIndex(b => b.id === bookId);
    if (bookIndex !== -1) {
        books[bookIndex] = {
            ...books[bookIndex],
            title: title,
            author: author,
            description: description,
            category: category,
            tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
            image: imageData,
            updatedAt: new Date().toISOString()
        };
        
        // 로컬 스토리지에 저장
        localStorage.setItem('books', JSON.stringify(books));
        
        // 화면에 표시
        displayBooks();
        
        // 대시보드 업데이트
        updateDashboard();
        
        // 폼 초기화
        document.getElementById('bookTitle').value = '';
        document.getElementById('bookAuthor').value = '';
        document.getElementById('bookDescription').value = '';
        document.getElementById('bookTags').value = '';
        document.getElementById('bookImage').value = '';
        document.getElementById('imagePreview').innerHTML = '';
        document.getElementById('imagePreview').classList.remove('show');
        
        // 저장 버튼을 원래대로 복원
        const saveButton = document.querySelector('#books .btn-primary');
        saveButton.innerHTML = '<i class="fas fa-save"></i> 도서 추가';
        saveButton.onclick = saveBook;
        
        showNotification('도서가 성공적으로 수정되었습니다!', 'success');
    }
}

// 도서 삭제 함수
function deleteBook(bookId) {
    if (confirm('정말로 이 도서를 삭제하시겠습니까?')) {
        books = books.filter(b => b.id !== bookId);
        localStorage.setItem('books', JSON.stringify(books));
        displayBooks();
        updateDashboard();
        showNotification('도서가 삭제되었습니다.', 'info');
    }
}

// 통계 기능
function showStatistics() {
    const totalEntries = entries.length;
    const totalBooks = books.length;
    const categories = {};
    const tags = {};
    
    entries.forEach(entry => {
        // 카테고리 통계
        categories[entry.category] = (categories[entry.category] || 0) + 1;
        
        // 태그 통계
        entry.tags.forEach(tag => {
            tags[tag] = (tags[tag] || 0) + 1;
        });
    });
    
    const modal = createModal('통계', `
        <h3>전체 기록 수: ${totalEntries}개</h3>
        <h3>전체 도서 수: ${totalBooks}개</h3>
        
        <h4>카테고리별 통계</h4>
        <ul>
            ${Object.entries(categories).map(([category, count]) => 
                `<li>${category}: ${count}개</li>`
            ).join('')}
        </ul>
        
        <h4>인기 태그</h4>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
            ${Object.entries(tags)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .map(([tag, count]) => 
                    `<span class="tag">${tag} (${count})</span>`
                ).join('')}
        </div>
    `);
    
    document.body.appendChild(modal);
}

// 대시보드 업데이트 함수
function updateDashboard() {
    updateRecentDaily();
    updateRecentBooks();
}

// 최근 일상 기록 업데이트
function updateRecentDaily() {
    const recentDailyContainer = document.getElementById('recent-daily');
    if (!recentDailyContainer) return;
    
    if (entries.length === 0) {
        recentDailyContainer.innerHTML = '<div class="no-data">아직 기록된 일상이 없습니다.</div>';
        return;
    }
    
    const recentEntry = entries[0]; // 가장 최근 기록
    const recentHTML = `
        <div class="recent-item">
            <h4>${recentEntry.title}</h4>
            <p>${recentEntry.content.substring(0, 100)}${recentEntry.content.length > 100 ? '...' : ''}</p>
            <div class="recent-date">${formatDate(recentEntry.date)}</div>
        </div>
    `;
    
    recentDailyContainer.innerHTML = recentHTML;
}

// 최근 도서 추천 업데이트
function updateRecentBooks() {
    const recentBooksContainer = document.getElementById('recent-books');
    if (!recentBooksContainer) return;
    
    if (books.length === 0) {
        recentBooksContainer.innerHTML = '<div class="no-data">아직 추천된 도서가 없습니다.</div>';
        return;
    }
    
    const recentBook = books[0]; // 가장 최근 도서
    const recentHTML = `
        <div class="recent-item">
            <h4>${recentBook.title}</h4>
            <p>${recentBook.author}</p>
            <p>${recentBook.description.substring(0, 80)}${recentBook.description.length > 80 ? '...' : ''}</p>
            <div class="recent-date">${recentBook.category}</div>
        </div>
    `;
    
    recentBooksContainer.innerHTML = recentHTML;
} 