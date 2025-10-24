// DOM이 로드된 후 실행
document.addEventListener('DOMContentLoaded', function() {
    // 네비게이션 링크들
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    
    // 부드러운 스크롤 기능
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetSection.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // 스크롤 시 활성 네비게이션 링크 업데이트
    function updateActiveNavLink() {
        const scrollPosition = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                // 모든 링크에서 active 클래스 제거
                navLinks.forEach(link => link.classList.remove('active'));
                
                // 현재 섹션에 해당하는 링크에 active 클래스 추가
                const activeLink = document.querySelector(`a[href="#${sectionId}"]`);
                if (activeLink) {
                    activeLink.classList.add('active');
                }
            }
        });
    }
    
    // 스크롤 이벤트 리스너
    window.addEventListener('scroll', updateActiveNavLink);
    
    // 페이지 로드 시 활성 링크 설정
    updateActiveNavLink();
    
    // 스크롤 애니메이션
    function animateOnScroll() {
        sections.forEach(section => {
            const sectionTop = section.getBoundingClientRect().top;
            const sectionVisible = 150;
            
            if (sectionTop < window.innerHeight - sectionVisible) {
                section.classList.add('visible');
            }
        });
    }
    
    // 스크롤 시 애니메이션 실행
    window.addEventListener('scroll', animateOnScroll);
    
    // 페이지 로드 시 애니메이션 실행
    animateOnScroll();
    
    // 모바일 메뉴 토글 (필요시 추가)
    function createMobileMenu() {
        const header = document.querySelector('.header');
        const nav = document.querySelector('.nav');
        
        // 모바일 메뉴 버튼 생성
        const mobileMenuBtn = document.createElement('button');
        mobileMenuBtn.className = 'mobile-menu-btn';
        mobileMenuBtn.innerHTML = '☰';
        mobileMenuBtn.style.cssText = `
            display: none;
            background: none;
            border: none;
            color: white;
            font-size: 1.5rem;
            cursor: pointer;
            padding: 0.5rem;
        `;
        
        header.querySelector('.container').appendChild(mobileMenuBtn);
        
        // 모바일 메뉴 토글 기능
        mobileMenuBtn.addEventListener('click', function() {
            nav.classList.toggle('mobile-open');
        });
        
        // 모바일에서 네비게이션 링크 클릭 시 메뉴 닫기
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                nav.classList.remove('mobile-open');
            });
        });
    }
    
    // 모바일 메뉴 생성
    createMobileMenu();
    
    // 반응형 CSS 추가
    const style = document.createElement('style');
    style.textContent = `
        @media (max-width: 768px) {
            .mobile-menu-btn {
                display: block !important;
            }
            
            .nav {
                position: absolute;
                top: 100%;
                left: 0;
                width: 100%;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                transform: translateY(-100%);
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s ease;
            }
            
            .nav.mobile-open {
                transform: translateY(0);
                opacity: 1;
                visibility: visible;
            }
            
            .nav-list {
                flex-direction: column;
                padding: 1rem 0;
            }
            
            .nav-link {
                display: block;
                padding: 1rem;
                text-align: center;
                border-radius: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    // 자기소개서 폼 기능
    initializeCoverLetterForm();
    
    // 타임라인 기능
    initializeTimeline();
    
    // 면접 타이머 기능
    initializeInterviewTimer();
});

// 자기소개서 폼 초기화
function initializeCoverLetterForm() {
    const form = document.getElementById('coverLetterForm');
    const previewBtn = document.getElementById('previewBtn');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    const resetBtn = document.getElementById('resetBtn');
    const previewModal = document.getElementById('previewModal');
    const closeModal = document.querySelector('.close');
    const closeModalBtn = document.querySelector('.close-modal');
    const downloadFromPreview = document.getElementById('downloadFromPreview');
    
    // 미리보기 버튼 클릭
    previewBtn.addEventListener('click', function() {
        if (validateForm()) {
            showPreview();
        }
    });
    
    // PDF 다운로드 버튼 클릭
    downloadPdfBtn.addEventListener('click', function() {
        if (validateForm()) {
            generatePDF();
        }
    });
    
    // 미리보기에서 PDF 다운로드
    downloadFromPreview.addEventListener('click', function() {
        generatePDF();
        closeModalFunction();
    });
    
    // 초기화 버튼 클릭
    resetBtn.addEventListener('click', function() {
        if (confirm('작성한 내용이 모두 삭제됩니다. 계속하시겠습니까?')) {
            form.reset();
        }
    });
    
    // 모달 닫기
    closeModal.addEventListener('click', closeModalFunction);
    closeModalBtn.addEventListener('click', closeModalFunction);
    
    // 모달 외부 클릭 시 닫기
    previewModal.addEventListener('click', function(e) {
        if (e.target === previewModal) {
            closeModalFunction();
        }
    });
    
    function closeModalFunction() {
        previewModal.style.display = 'none';
    }
    
    // 폼 유효성 검사
    function validateForm() {
        const requiredFields = ['applicantName', 'position', 'company', 'introduction'];
        let isValid = true;
        
        requiredFields.forEach(fieldName => {
            const field = document.getElementById(fieldName);
            if (!field.value.trim()) {
                field.style.borderColor = '#dc3545';
                isValid = false;
            } else {
                field.style.borderColor = '#e9ecef';
            }
        });
        
        if (!isValid) {
            alert('필수 항목을 모두 입력해주세요.');
        }
        
        return isValid;
    }
    
    // 미리보기 표시
    function showPreview() {
        const formData = getFormData();
        const previewContent = generatePreviewHTML(formData);
        
        document.getElementById('previewContent').innerHTML = previewContent;
        previewModal.style.display = 'block';
    }
    
    // 폼 데이터 가져오기
    function getFormData() {
        return {
            name: document.getElementById('applicantName').value,
            position: document.getElementById('position').value,
            company: document.getElementById('company').value,
            introduction: document.getElementById('introduction').value,
            motivation: document.getElementById('motivation').value,
            strengths: document.getElementById('strengths').value
        };
    }
    
    // 미리보기 HTML 생성
    function generatePreviewHTML(data) {
        return `
            <div class="preview-content">
                <h1>자기소개서</h1>
                
                <div class="info-section">
                    <p><strong>이름:</strong> ${data.name}</p>
                    <p><strong>지원 직무:</strong> ${data.position}</p>
                    <p><strong>지원 회사:</strong> ${data.company}</p>
                </div>
                
                <h2>자기소개</h2>
                <p>${data.introduction.replace(/\n/g, '<br>')}</p>
                
                ${data.motivation ? `
                    <h2>지원 동기</h2>
                    <p>${data.motivation.replace(/\n/g, '<br>')}</p>
                ` : ''}
                
                ${data.strengths ? `
                    <h2>강점 및 역량</h2>
                    <p>${data.strengths.replace(/\n/g, '<br>')}</p>
                ` : ''}
            </div>
        `;
    }
    
    // PDF 생성
    function generatePDF() {
        const formData = getFormData();
        
        // jsPDF 인스턴스 생성
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // 한글 폰트 설정 (기본 폰트 사용)
        doc.setFont('helvetica');
        
        // 페이지 설정
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        let yPosition = margin;
        
        // 제목
        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.text('자기소개서', pageWidth / 2, yPosition, { align: 'center' });
        yPosition += 20;
        
        // 구분선
        doc.setLineWidth(0.5);
        doc.line(margin, yPosition, pageWidth - margin, yPosition);
        yPosition += 15;
        
        // 기본 정보
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('기본 정보', margin, yPosition);
        yPosition += 10;
        
        doc.setFont('helvetica', 'normal');
        doc.text(`이름: ${formData.name}`, margin, yPosition);
        yPosition += 7;
        doc.text(`지원 직무: ${formData.position}`, margin, yPosition);
        yPosition += 7;
        doc.text(`지원 회사: ${formData.company}`, margin, yPosition);
        yPosition += 15;
        
        // 자기소개
        doc.setFont('helvetica', 'bold');
        doc.text('자기소개', margin, yPosition);
        yPosition += 10;
        
        doc.setFont('helvetica', 'normal');
        const introLines = doc.splitTextToSize(formData.introduction, pageWidth - 2 * margin);
        doc.text(introLines, margin, yPosition);
        yPosition += introLines.length * 5 + 10;
        
        // 지원 동기 (있는 경우)
        if (formData.motivation) {
            doc.setFont('helvetica', 'bold');
            doc.text('지원 동기', margin, yPosition);
            yPosition += 10;
            
            doc.setFont('helvetica', 'normal');
            const motivationLines = doc.splitTextToSize(formData.motivation, pageWidth - 2 * margin);
            doc.text(motivationLines, margin, yPosition);
            yPosition += motivationLines.length * 5 + 10;
        }
        
        // 강점 및 역량 (있는 경우)
        if (formData.strengths) {
            doc.setFont('helvetica', 'bold');
            doc.text('강점 및 역량', margin, yPosition);
            yPosition += 10;
            
            doc.setFont('helvetica', 'normal');
            const strengthsLines = doc.splitTextToSize(formData.strengths, pageWidth - 2 * margin);
            doc.text(strengthsLines, margin, yPosition);
        }
        
        // PDF 다운로드
        const fileName = `${formData.name}_자기소개서_${formData.company}.pdf`;
        doc.save(fileName);
        
        // 성공 메시지
        showNotification('PDF가 성공적으로 생성되었습니다!', 'success');
    }
    
    // 알림 표시 함수
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background-color: ${type === 'success' ? '#28a745' : '#17a2b8'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 3000;
            font-family: 'Noto Sans KR', sans-serif;
            font-weight: 500;
            animation: slideInRight 0.3s ease;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    
    // 알림 애니메이션 CSS 추가
    const notificationStyle = document.createElement('style');
    notificationStyle.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(notificationStyle);
}

// 타임라인 초기화
function initializeTimeline() {
    const timeline = document.getElementById('timeline');
    const addCompanyBtn = document.getElementById('addCompanyBtn');
    const companyModal = document.getElementById('companyModal');
    const companyForm = document.getElementById('companyForm');
    const saveCompanyBtn = document.getElementById('saveCompanyBtn');
    const closeModal = document.querySelector('#companyModal .close');
    const closeModalBtn = document.querySelector('#companyModal .close-modal');
    const modalTitle = document.getElementById('modalTitle');
    
    let companies = JSON.parse(localStorage.getItem('companies')) || [];
    let editingId = null;
    
    // 샘플 데이터 추가 (처음 로드 시)
    if (companies.length === 0) {
        companies = [
            {
                id: 1,
                companyName: '네이버',
                position: '프론트엔드 개발자',
                applicationDate: '2024-01-15',
                status: '서류 통과',
                notes: '1차 면접 일정 대기 중'
            },
            {
                id: 2,
                companyName: '카카오',
                position: '백엔드 개발자',
                applicationDate: '2024-01-20',
                status: '1차 면접',
                notes: '면접 준비 중 - 기술 질문 위주로 준비'
            },
            {
                id: 3,
                companyName: '쿠팡',
                position: '풀스택 개발자',
                applicationDate: '2024-01-25',
                status: '서류 제출',
                notes: '서류 심사 결과 대기 중'
            }
        ];
        saveCompanies();
    }
    
    // 타임라인 렌더링
    function renderTimeline() {
        if (companies.length === 0) {
            timeline.innerHTML = `
                <div class="timeline-empty">
                    <div class="timeline-empty-icon">📋</div>
                    <h4>아직 지원한 회사가 없습니다</h4>
                    <p>첫 번째 회사를 추가해보세요!</p>
                </div>
            `;
            return;
        }
        
        // 날짜순으로 정렬 (최신순)
        const sortedCompanies = [...companies].sort((a, b) => new Date(b.applicationDate) - new Date(a.applicationDate));
        
        timeline.innerHTML = sortedCompanies.map(company => {
            const statusClass = getStatusClass(company.status);
            const statusBadgeClass = getStatusBadgeClass(company.status);
            
            return `
                <div class="timeline-item ${statusClass}" data-id="${company.id}">
                    <div class="timeline-card ${statusClass}">
                        <div class="timeline-card-header">
                            <div>
                                <h4 class="timeline-company">${company.companyName}</h4>
                                <p class="timeline-position">${company.position}</p>
                                <p class="timeline-date">${formatDate(company.applicationDate)}</p>
                            </div>
                            <span class="timeline-status ${statusBadgeClass}">${company.status}</span>
                        </div>
                        ${company.notes ? `<div class="timeline-notes">${company.notes}</div>` : ''}
                        <div class="timeline-actions">
                            <button class="btn btn-edit" onclick="editCompany(${company.id})">편집</button>
                            <button class="btn btn-delete" onclick="deleteCompany(${company.id})">삭제</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // 상태에 따른 CSS 클래스 반환
    function getStatusClass(status) {
        if (status === '합격') return 'completed';
        if (status === '불합격') return 'rejected';
        if (status.includes('면접') || status === '서류 통과' || status === '최종 결과 대기') return 'in-progress';
        return '';
    }
    
    // 상태 배지 클래스 반환
    function getStatusBadgeClass(status) {
        if (status === '서류 제출') return 'submitted';
        if (status === '서류 통과') return 'passed';
        if (status.includes('면접')) return 'interview';
        if (status === '최종 결과 대기') return 'waiting';
        if (status === '합격') return 'accepted';
        if (status === '불합격') return 'rejected';
        return 'submitted';
    }
    
    // 날짜 포맷팅
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    // 회사 추가/편집 모달 열기
    function openModal(isEdit = false, companyId = null) {
        if (isEdit && companyId) {
            const company = companies.find(c => c.id === companyId);
            if (company) {
                document.getElementById('companyName').value = company.companyName;
                document.getElementById('position').value = company.position;
                document.getElementById('applicationDate').value = company.applicationDate;
                document.getElementById('status').value = company.status;
                document.getElementById('notes').value = company.notes || '';
                modalTitle.textContent = '회사 정보 편집';
                editingId = companyId;
            }
        } else {
            companyForm.reset();
            modalTitle.textContent = '회사 추가';
            editingId = null;
        }
        companyModal.style.display = 'block';
    }
    
    // 모달 닫기
    function closeModalFunction() {
        companyModal.style.display = 'none';
        companyForm.reset();
        editingId = null;
    }
    
    // 회사 저장
    function saveCompany() {
        const formData = new FormData(companyForm);
        const companyData = {
            companyName: formData.get('companyName'),
            position: formData.get('position'),
            applicationDate: formData.get('applicationDate'),
            status: formData.get('status'),
            notes: formData.get('notes')
        };
        
        // 유효성 검사
        if (!companyData.companyName || !companyData.position || !companyData.applicationDate || !companyData.status) {
            alert('필수 항목을 모두 입력해주세요.');
            return;
        }
        
        if (editingId) {
            // 편집 모드
            const index = companies.findIndex(c => c.id === editingId);
            if (index !== -1) {
                companies[index] = { ...companies[index], ...companyData };
                showNotification('회사 정보가 수정되었습니다!', 'success');
            }
        } else {
            // 추가 모드
            const newCompany = {
                id: Date.now(), // 간단한 ID 생성
                ...companyData
            };
            companies.push(newCompany);
            showNotification('새로운 회사가 추가되었습니다!', 'success');
        }
        
        saveCompanies();
        renderTimeline();
        closeModalFunction();
    }
    
    // 회사 삭제
    function deleteCompany(companyId) {
        if (confirm('정말로 이 회사 정보를 삭제하시겠습니까?')) {
            companies = companies.filter(c => c.id !== companyId);
            saveCompanies();
            renderTimeline();
            showNotification('회사 정보가 삭제되었습니다.', 'info');
        }
    }
    
    // 회사 편집
    function editCompany(companyId) {
        openModal(true, companyId);
    }
    
    // 로컬 스토리지에 저장
    function saveCompanies() {
        localStorage.setItem('companies', JSON.stringify(companies));
    }
    
    // 이벤트 리스너 등록
    addCompanyBtn.addEventListener('click', () => openModal(false));
    saveCompanyBtn.addEventListener('click', saveCompany);
    closeModal.addEventListener('click', closeModalFunction);
    closeModalBtn.addEventListener('click', closeModalFunction);
    
    // 모달 외부 클릭 시 닫기
    companyModal.addEventListener('click', function(e) {
        if (e.target === companyModal) {
            closeModalFunction();
        }
    });
    
    // 전역 함수로 등록 (HTML에서 호출하기 위해)
    window.editCompany = editCompany;
    window.deleteCompany = deleteCompany;
    
    // 초기 렌더링
    renderTimeline();
}

// 면접 타이머 초기화
function initializeInterviewTimer() {
    const startBtn = document.getElementById('startTimerBtn');
    const pauseBtn = document.getElementById('pauseTimerBtn');
    const resetBtn = document.getElementById('resetTimerBtn');
    const timerTime = document.getElementById('timerTime');
    const timerStatus = document.getElementById('timerStatus');
    const statusText = timerStatus.querySelector('.status-text');
    const statusIndicator = timerStatus.querySelector('.status-indicator');
    const timerProgress = document.querySelector('.timer-progress');
    const timerCircle = document.querySelector('.timer-circle');
    const durationBtns = document.querySelectorAll('.duration-btn');
    
    let timer = null;
    let timeLeft = 60; // 기본 1분
    let totalTime = 60;
    let isRunning = false;
    let isPaused = false;
    
    // 시간 선택 버튼 이벤트
    durationBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // 활성 버튼 변경
            durationBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // 시간 설정
            const duration = parseInt(this.dataset.duration);
            totalTime = duration;
            timeLeft = duration;
            
            // 타이머가 실행 중이 아닐 때만 업데이트
            if (!isRunning) {
                updateTimerDisplay();
                updateProgress();
            }
        });
    });
    
    // 시작 버튼
    startBtn.addEventListener('click', function() {
        if (!isRunning) {
            startTimer();
        }
    });
    
    // 일시정지 버튼
    pauseBtn.addEventListener('click', function() {
        if (isRunning) {
            pauseTimer();
        }
    });
    
    // 초기화 버튼
    resetBtn.addEventListener('click', function() {
        resetTimer();
    });
    
    // 타이머 시작
    function startTimer() {
        isRunning = true;
        isPaused = false;
        
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
        
        statusText.textContent = '진행 중';
        statusIndicator.className = 'status-indicator running';
        
        timer = setInterval(() => {
            timeLeft--;
            updateTimerDisplay();
            updateProgress();
            
            // 시간 경고 (마지막 30초)
            if (timeLeft === 30) {
                showTimeWarning();
            }
            
            // 시간 종료
            if (timeLeft <= 0) {
                endTimer();
            }
        }, 1000);
    }
    
    // 타이머 일시정지
    function pauseTimer() {
        isRunning = false;
        isPaused = true;
        
        clearInterval(timer);
        
        startBtn.style.display = 'inline-block';
        pauseBtn.style.display = 'none';
        
        statusText.textContent = '일시정지';
        statusIndicator.className = 'status-indicator warning';
    }
    
    // 타이머 초기화
    function resetTimer() {
        isRunning = false;
        isPaused = false;
        
        clearInterval(timer);
        
        startBtn.style.display = 'inline-block';
        pauseBtn.style.display = 'none';
        
        timeLeft = totalTime;
        updateTimerDisplay();
        updateProgress();
        
        statusText.textContent = '준비 완료';
        statusIndicator.className = 'status-indicator';
        
        // 시각적 효과 제거
        timerCircle.classList.remove('shake');
        timerProgress.classList.remove('warning', 'danger');
    }
    
    // 타이머 종료
    function endTimer() {
        isRunning = false;
        isPaused = false;
        
        clearInterval(timer);
        
        startBtn.style.display = 'inline-block';
        pauseBtn.style.display = 'none';
        
        statusText.textContent = '시간 종료';
        statusIndicator.className = 'status-indicator danger';
        
        // 시각적 효과
        timerCircle.classList.add('shake');
        timerProgress.classList.add('danger');
        
        // 알림 표시
        showTimerNotification();
        
        // 알림음 재생
        playNotificationSound();
    }
    
    // 시간 경고 표시
    function showTimeWarning() {
        timerProgress.classList.add('warning');
        showNotification('마지막 30초입니다!', 'warning');
    }
    
    // 타이머 디스플레이 업데이트
    function updateTimerDisplay() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerTime.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    // 진행률 업데이트
    function updateProgress() {
        const progress = (totalTime - timeLeft) / totalTime;
        const circumference = 565.48; // 2 * π * 90
        const offset = circumference - (progress * circumference);
        
        timerProgress.style.strokeDashoffset = offset;
    }
    
    // 타이머 알림 표시
    function showTimerNotification() {
        const notification = document.createElement('div');
        notification.className = 'timer-notification';
        notification.innerHTML = `
            <h3>⏰ 시간 종료!</h3>
            <p>면접 답변 시간이 끝났습니다.</p>
        `;
        
        document.body.appendChild(notification);
        
        // 3초 후 제거
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }
    
    // 알림음 재생
    function playNotificationSound() {
        try {
            // Web Audio API를 사용한 간단한 알림음 생성
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            console.log('알림음 재생에 실패했습니다:', error);
        }
    }
    
    // 초기 설정
    updateTimerDisplay();
    updateProgress();
}
