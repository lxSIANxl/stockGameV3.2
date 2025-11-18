(function() {
    // === 1. 설정 및 초기 상태 ===
    const INITIAL_CASH = 5000000;
    const PRICE_UPDATE_INTERVAL = 1500;
    const MAX_HISTORY = 50;
    const FEE_RATE = 0.015;
    const DEPOSIT_LOCK_TIME = 600000; // 10분
    const DEPOSIT_INTEREST_RATE = 0.03; // 3%
    const DEPOSIT_EARLY_FEE_RATE = 0.01; // 1%
    const LOAN_INTEREST_RATE = 0.20; // 20%
    const LOAN_LIMIT_MULTIPLIER = 10; // 10배
    const MAX_LOAN_CAP = 100000000000; // 1000억원 (최대 대출 한도)

    // [신규] 뷰 구분을 위한 티커 배열
    const STOCK_TICKERS = [
        'SAFE', 'BANK', 'TECH', 'FOOD', 'RETAIL', 'HEAVY', 'AUTO', 'ENT', // 기존 (안정 8)
        'UTIL', 'TELECOM', 'CONSTRUCT', 'INSURE', 'LOGIS', 'DEFENSE', // 신규 (안정 6)
        'BIO', 'PHARMA', // 기존 (위험 2)
        'GAMING', 'CLEAN', 'ROBOT', 'CRYPTO' // 신규 (위험 4)
    ];
    const ASSET_TICKERS = [
        'GOLD', 'SILVER', 'OIL', 'COPPER', 'WHEAT', 'REALESTATE', // 기존 (안정 6)
        'PLATINUM', 'NATGAS', 'SUGAR', 'LITHIUM' // 신규 (안정 4)
    ];

    const defaultState = {
        cash: INITIAL_CASH,
        bankBalance: 0,
        depositAmount: 0,
        depositTimestamp: null,
        loanAmount: 0,
        loanRepayAmount: 0,
        activeStockTicker: 'SAFE',
        
        activeSelectorView: 'stocks', // 'stocks' 또는 'assets'

        isTimeAttackActive: false,
        timeAttackEndTime: null,

        stocks: {
            // === 주식 (안정 14개) ===
            'SAFE': { name: '안전 채권 펀드', shares: 0, price: 100000, prevPrice: 100000, averagePrice: 0, history: Array(MAX_HISTORY).fill(100000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.01, bigEventChance: 0.01, baseRiseProbability: 0.56, isDelisted: false, delistTimestamp: null }, // [안정 1/14]
            'BANK': { name: '은행/금융', shares: 0, price: 42000, prevPrice: 42000, averagePrice: 0, history: Array(MAX_HISTORY).fill(42000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.02, bigEventChance: 0.02, baseRiseProbability: 0.54, isDelisted: false, delistTimestamp: null }, // [안정 2/14]
            'TECH': { name: '테크놀로지 ETF', shares: 0, price: 50000, prevPrice: 50000, averagePrice: 0, history: Array(MAX_HISTORY).fill(50000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.04, bigEventChance: 0.05, baseRiseProbability: 0.53, isDelisted: false, delistTimestamp: null }, // [안정 3/14]
            'FOOD': { name: '푸드 F&B', shares: 0, price: 15000, prevPrice: 15000, averagePrice: 0, history: Array(MAX_HISTORY).fill(15000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.03, bigEventChance: 0.03, baseRiseProbability: 0.54, isDelisted: false, delistTimestamp: null }, // [안정 4/14]
            'RETAIL': { name: '유통/이커머스', shares: 0, price: 28000, prevPrice: 28000, averagePrice: 0, history: Array(MAX_HISTORY).fill(28000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.04, bigEventChance: 0.04, baseRiseProbability: 0.53, isDelisted: false, delistTimestamp: null }, // [안정 5/14]
            'HEAVY': { name: '중공업 테마', shares: 0, price: 75000, prevPrice: 75000, averagePrice: 0, history: Array(MAX_HISTORY).fill(75000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.05, bigEventChance: 0.05, baseRiseProbability: 0.53, isDelisted: false, delistTimestamp: null }, // [안정 6/14] (안정으로 변경)
            'AUTO': { name: '전기차/자율주행', shares: 0, price: 120000, prevPrice: 120000, averagePrice: 0, history: Array(MAX_HISTORY).fill(120000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.05, bigEventChance: 0.06, baseRiseProbability: 0.53, isDelisted: false, delistTimestamp: null }, // [안정 7/14] (안정으로 변경)
            'ENT': { name: '엔터/미디어', shares: 0, price: 35000, prevPrice: 35000, averagePrice: 0, history: Array(MAX_HISTORY).fill(35000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.04, bigEventChance: 0.05, baseRiseProbability: 0.53, isDelisted: false, delistTimestamp: null }, // [안정 8/14] (안정으로 변경)
            'UTIL': { name: 'Utility (전력/가스)', shares: 0, price: 60000, prevPrice: 60000, averagePrice: 0, history: Array(MAX_HISTORY).fill(60000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.02, bigEventChance: 0.02, baseRiseProbability: 0.55, isDelisted: false, delistTimestamp: null }, // [안정 9/14] (신규)
            'TELECOM': { name: '통신주', shares: 0, price: 30000, prevPrice: 30000, averagePrice: 0, history: Array(MAX_HISTORY).fill(30000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.03, bigEventChance: 0.03, baseRiseProbability: 0.54, isDelisted: false, delistTimestamp: null }, // [안정 10/14] (신규)
            'CONSTRUCT': { name: '건설/인프라', shares: 0, price: 25000, prevPrice: 25000, averagePrice: 0, history: Array(MAX_HISTORY).fill(25000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.05, bigEventChance: 0.05, baseRiseProbability: 0.53, isDelisted: false, delistTimestamp: null }, // [안정 11/14] (신규)
            'INSURE': { name: '보험/금융', shares: 0, price: 55000, prevPrice: 55000, averagePrice: 0, history: Array(MAX_HISTORY).fill(55000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.03, bigEventChance: 0.03, baseRiseProbability: 0.54, isDelisted: false, delistTimestamp: null }, // [안정 12/14] (신규)
            'LOGIS': { name: '물류/운송', shares: 0, price: 40000, prevPrice: 40000, averagePrice: 0, history: Array(MAX_HISTORY).fill(40000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.04, bigEventChance: 0.04, baseRiseProbability: 0.53, isDelisted: false, delistTimestamp: null }, // [안정 13/14] (신규)
            'DEFENSE': { name: '방산/우주', shares: 0, price: 65000, prevPrice: 65000, averagePrice: 0, history: Array(MAX_HISTORY).fill(65000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.05, bigEventChance: 0.06, baseRiseProbability: 0.53, isDelisted: false, delistTimestamp: null }, // [안정 14/14] (신규)

            // === 주식 (위험 6개) ===
            'BIO': { name: '바이오 헬스케어', shares: 0, price: 20000, prevPrice: 20000, averagePrice: 0, history: Array(MAX_HISTORY).fill(20000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.08, bigEventChance: 0.1, baseRiseProbability: 0.52, isDelisted: false, delistTimestamp: null }, // [위험 1/6]
            'PHARMA': { name: '신약 개발 ', shares: 0, price: 8000, prevPrice: 8000, averagePrice: 0, history: Array(MAX_HISTORY).fill(8000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.15, bigEventChance: 0.20, baseRiseProbability: 0.51, isDelisted: false, delistTimestamp: null }, // [위험 2/6]
            'GAMING': { name: '게임/메타버스', shares: 0, price: 18000, prevPrice: 18000, averagePrice: 0, history: Array(MAX_HISTORY).fill(18000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.11, bigEventChance: 0.12, baseRiseProbability: 0.51, isDelisted: false, delistTimestamp: null }, // [위험 3/6] (신규)
            'CLEAN': { name: '클린 에너지', shares: 0, price: 22000, prevPrice: 22000, averagePrice: 0, history: Array(MAX_HISTORY).fill(22000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.09, bigEventChance: 0.10, baseRiseProbability: 0.52, isDelisted: false, delistTimestamp: null }, // [위험 4/6] (신규)
            'ROBOT': { name: 'AI/로보틱스', shares: 0, price: 45000, prevPrice: 45000, averagePrice: 0, history: Array(MAX_HISTORY).fill(45000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.12, bigEventChance: 0.15, baseRiseProbability: 0.51, isDelisted: false, delistTimestamp: null }, // [위험 5/6] (신규)
            'CRYPTO': { name: '가상자산 ETF', shares: 0, price: 10000, prevPrice: 10000, averagePrice: 0, history: Array(MAX_HISTORY).fill(10000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.18, bigEventChance: 0.22, baseRiseProbability: 0.50, isDelisted: false, delistTimestamp: null }, // [위험 6/6] (신규)

            // === 실물자산 (안정 10개) ===
            'GOLD': { name: '금 (Gold)', shares: 0, price: 85000, prevPrice: 85000, averagePrice: 0, history: Array(MAX_HISTORY).fill(85000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.02, bigEventChance: 0.02, baseRiseProbability: 0.55, isDelisted: false, delistTimestamp: null }, // [자산 1/10] (안정)
            'SILVER': { name: '은 (Silver)', shares: 0, price: 1100, prevPrice: 1100, averagePrice: 0, history: Array(MAX_HISTORY).fill(1100), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.03, bigEventChance: 0.03, baseRiseProbability: 0.54, isDelisted: false, delistTimestamp: null }, // [자산 2/10] (안정)
            'OIL': { name: 'WTI 원유', shares: 0, price: 105000, prevPrice: 105000, averagePrice: 0, history: Array(MAX_HISTORY).fill(105000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.04, bigEventChance: 0.05, baseRiseProbability: 0.53, isDelisted: false, delistTimestamp: null }, // [자산 3/10] (안정으로 변경)
            'COPPER': { name: '구리 (Copper)', shares: 0, price: 12000, prevPrice: 12000, averagePrice: 0, history: Array(MAX_HISTORY).fill(12000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.04, bigEventChance: 0.05, baseRiseProbability: 0.53, isDelisted: false, delistTimestamp: null }, // [자산 4/10] (안정)
            'WHEAT': { name: '밀 (Wheat)', shares: 0, price: 350, prevPrice: 350, averagePrice: 0, history: Array(MAX_HISTORY).fill(350), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.03, bigEventChance: 0.04, baseRiseProbability: 0.54, isDelisted: false, delistTimestamp: null }, // [자산 5/10] (안정)
            'REALESTATE': { name: '부동산 ETF', shares: 0, price: 90000, prevPrice: 90000, averagePrice: 0, history: Array(MAX_HISTORY).fill(90000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.02, bigEventChance: 0.02, baseRiseProbability: 0.55, isDelisted: false, delistTimestamp: null }, // [자산 6/10] (안정)
            'PLATINUM': { name: '백금 (Platinum)', shares: 0, price: 40000, prevPrice: 40000, averagePrice: 0, history: Array(MAX_HISTORY).fill(40000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.03, bigEventChance: 0.04, baseRiseProbability: 0.54, isDelisted: false, delistTimestamp: null }, // [자산 7/10] (신규)
            'NATGAS': { name: '천연가스', shares: 0, price: 500, prevPrice: 500, averagePrice: 0, history: Array(MAX_HISTORY).fill(500), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.05, bigEventChance: 0.06, baseRiseProbability: 0.53, isDelisted: false, delistTimestamp: null }, // [자산 8/10] (신규)
            'SUGAR': { name: '설탕 (Sugar)', shares: 0, price: 800, prevPrice: 800, averagePrice: 0, history: Array(MAX_HISTORY).fill(800), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.03, bigEventChance: 0.03, baseRiseProbability: 0.55, isDelisted: false, delistTimestamp: null }, // [자산 9/10] (신규)
            'LITHIUM': { name: '리튬 (Lithium)', shares: 0, price: 20000, prevPrice: 20000, averagePrice: 0, history: Array(MAX_HISTORY).fill(20000), consecutiveRises: 0, consecutiveFalls: 0, baseVolatility: 0.05, bigEventChance: 0.05, baseRiseProbability: 0.52, isDelisted: false, delistTimestamp: null } // [자산 10/10] (신규)
        },
        logs: [],
    // ... (이하는 그대로 둠)
        logs: [],
        isRunning: true
    };

    // === 2. DOM 요소 ===
    const els = {
        // 뷰(View)
        stockView: document.getElementById('stockView'),
        bankView: document.getElementById('bankView'),
        // 주식
        stockSelector: document.getElementById('stock-selector'),
        stockName: document.getElementById('stock-name'),
        price: document.getElementById('price'),
        change: document.getElementById('change'),
        chart: document.getElementById('chart'),
        qty: document.getElementById('qty'),
        buyBtn: document.getElementById('buyBtn'),
        sellBtn: document.getElementById('sellBtn'),
        buyAllBtn: document.getElementById('buyAllBtn'),
        // 포트폴리오
        cash: document.getElementById('cash'),
        totalStockValue: document.getElementById('totalStockValue'),
        totalHoldings: document.getElementById('totalHoldings'), // 총 보유 금액
        networth: document.getElementById('networth'), // 총 자산
        portfolioList: document.getElementById('portfolioList'),
        adminResetBtn: document.getElementById('adminResetBtn'),
        sellAllBtn: document.getElementById('sellAllBtn'),
        log: document.getElementById('log'),
        // 은행
        bankBtn: document.getElementById('bankBtn'),
        closeBankBtn: document.getElementById('closeBankBtn'),
        bankruptcyBtn: document.getElementById('bankruptcyBtn'),
        bankModal_cash: document.getElementById('bankModal_cash'),
        bankModal_balance: document.getElementById('bankModal_balance'),
        bankModal_deposit: document.getElementById('bankModal_deposit'),
        checkingQty: document.getElementById('checkingQty'),
        checkingDepositBtn: document.getElementById('checkingDepositBtn'),
        checkingWithdrawBtn: document.getElementById('checkingWithdrawBtn'),
        savingsQty: document.getElementById('savingsQty'),
        savingsDepositBtn: document.getElementById('savingsDepositBtn'),
        savingsWithdrawBtn: document.getElementById('savingsWithdrawBtn'),
        savingsStatus: document.getElementById('savingsStatus'),
        loanQty: document.getElementById('loanQty'),
        loanBorrowBtn: document.getElementById('loanBorrowBtn'),
        loanRepayBtn: document.getElementById('loanRepayBtn'),
        loanStatus: document.getElementById('loanStatus'),
        maxLoanInfo: document.getElementById('maxLoanInfo'),

        // 커스텀 모달 (컨테이너/텍스트만)
        alertModal: document.getElementById('alertModal'),
        alertTitle: document.getElementById('alertTitle'),
        alertMessage: document.getElementById('alertMessage'),
        
        confirmModal: document.getElementById('confirmModal'),
        confirmTitle: document.getElementById('confirmTitle'),
        confirmMessage: document.getElementById('confirmMessage'),

        promptModal: document.getElementById('promptModal'),
        promptTitle: document.getElementById('promptTitle'),
        promptMessage: document.getElementById('promptMessage'),
        promptInput: document.getElementById('promptInput'),
        
        // 타임 어택 및 점수판
        timeAttackBtn: document.getElementById('timeAttackBtn'),
        timeAttackTimerDisplay: document.getElementById('timeAttackTimerDisplay'),
        scoreModal: document.getElementById('scoreModal'),
        scoreMessage: document.getElementById('scoreMessage'),
        scoreOkBtn: document.getElementById('scoreOkBtn'),

        // [신규] 뷰 탭 버튼
        showStocksBtn: document.getElementById('showStocksBtn'),
        showAssetsBtn: document.getElementById('showAssetsBtn'),
    };

    // === 3. 메인 변수 ===
    let state = loadGame();
    let depositTimerId = null;
    let gameLoopIntervalId = null;

    // === 4. 유틸리티 함수 ===
    const formatCurrency = (val) => new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(val);
    const formatNumber = (val) => new Intl.NumberFormat('ko-KR').format(val);
    const getTimestamp = () => new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    // 밀리초를 MM:SS 형식으로 변환
    function formatTime(ms) {
        const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    function showCustomAlert(message, title = "알림") {
        els.alertTitle.textContent = title;
        els.alertMessage.textContent = message;
        els.alertModal.classList.remove('hidden');
        els.alertModal.classList.add('flex');
    }

    function showCustomConfirm(message, title = "확인 필요") {
        return new Promise((resolve) => {
            els.confirmTitle.textContent = title;
            els.confirmMessage.textContent = message;
            els.confirmModal.classList.remove('hidden');
            els.confirmModal.classList.add('flex');

            const okBtn = document.getElementById('confirmOkBtn');
            const cancelBtn = document.getElementById('confirmCancelBtn');

            const newOkBtn = okBtn.cloneNode(true);
            okBtn.parentNode.replaceChild(newOkBtn, okBtn);

            const newCancelBtn = cancelBtn.cloneNode(true);
            cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
            
            newOkBtn.addEventListener('click', () => {
                els.confirmModal.classList.add('hidden');
                els.confirmModal.classList.remove('flex');
                resolve(true);
            });

            newCancelBtn.addEventListener('click', () => {
                els.confirmModal.classList.add('hidden');
                els.confirmModal.classList.remove('flex');
                resolve(false);
            });
        });
    }

    function showCustomPrompt(message, title = "입력 필요") {
        return new Promise((resolve) => {
            els.promptTitle.textContent = title;
            els.promptMessage.textContent = message;
            els.promptInput.value = "";
            els.promptModal.classList.remove('hidden');
            els.promptModal.classList.add('flex');
            els.promptInput.focus();

            const okBtn = document.getElementById('promptOkBtn');
            const cancelBtn = document.getElementById('promptCancelBtn');

            const newOkBtn = okBtn.cloneNode(true);
            okBtn.parentNode.replaceChild(newOkBtn, okBtn);

            const newCancelBtn = cancelBtn.cloneNode(true);
            cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);

            const onOkClick = () => {
                els.promptModal.classList.add('hidden');
                els.promptModal.classList.remove('flex');
                els.promptInput.onkeyup = null;
                resolve(els.promptInput.value);
            };
            
            const onCancelClick = () => {
                els.promptModal.classList.add('hidden');
                els.promptModal.classList.remove('flex');
                els.promptInput.onkeyup = null;
                resolve(null);
            };

            newOkBtn.addEventListener('click', onOkClick);
            newCancelBtn.addEventListener('click', onCancelClick);

            els.promptInput.onkeyup = (e) => {
                if (e.key === 'Enter') {
                    onOkClick();
                }
            };
        });
    }

    // === 5. 게임 저장/불러오기 함수 ===

    function deepMerge(target, source) {
        const output = Object.assign({}, target);
        if (source && typeof source === 'object') {
            Object.keys(output).forEach(key => {
                if (source[key] !== undefined) {
                    if (key === 'stocks' && typeof source[key] === 'object') {
                        // [수정] 새 주식/자산이 추가되어도 defaultState를 기준으로 병합
                        const mergedStocks = {};
                        Object.keys(target[key]).forEach(ticker => {
                            mergedStocks[ticker] = deepMerge(target[key][ticker], (source[key] ? source[key][ticker] : undefined));
                        });
                        output[key] = mergedStocks;
                    } else if (typeof source[key] === 'object' && source[key] !== null && !Array.isArray(source[key])) {
                        output[key] = deepMerge(target[key], source[key]);
                    } else {
                        output[key] = source[key];
                    }
                }
            });
        }
        return output;
    }

    function loadGame() {
        const savedData = localStorage.getItem('multiStockSim_saveData');
        if (!savedData) {
            return JSON.parse(JSON.stringify(defaultState));
        }
        let loadedState;
        try {
            loadedState = JSON.parse(savedData);
        } catch (e) {
            console.error("세이브 파일 로드 실패. 초기값을 사용합니다.", e);
            return JSON.parse(JSON.stringify(defaultState));
        }
        // [수정] deepMerge가 새 자산을 포함하도록 수정
        return deepMerge(JSON.parse(JSON.stringify(defaultState)), loadedState);
    }

    function saveGame() {
        try {
            const stateToSave = { ...state, depositTimerId: null };
            localStorage.setItem('multiStockSim_saveData', JSON.stringify(stateToSave));
        } catch (e) {
            console.error("게임 저장 실패:", e);
        }
    }

    // === 6. 주식 관련 함수 ===

    // [수정] 빅 이벤트 1.5~2.3, 10분 복구
    function updateAllPrices() {
        if (state.isTimeAttackActive) {
            const now = Date.now();
            if (now > state.timeAttackEndTime) {
                endTimewAttack();
                return;
            } else {
                const timeLeft = state.timeAttackEndTime - now;
                els.timeAttackTimerDisplay.textContent = `남은 시간: ${formatTime(timeLeft)}`;
            }
        }

        if (!state.isRunning) return;

        const RECOVERY_TIME = 600000; // 10분

        for (const ticker in state.stocks) {
            const stock = state.stocks[ticker];

            if (stock.isDelisted) {
                if (stock.delistTimestamp) {
                    const timePassed = Date.now() - stock.delistTimestamp;
                    if (timePassed > RECOVERY_TIME) {
                        handleRecovery(ticker, stock);
                        continue; 
                    } else {
                        continue; 
                    }
                } else {
                    continue; 
                }
            }
            
            stock.prevPrice = stock.price;
            let changePercent = 0;
            const isBigEvent = Math.random() < stock.bigEventChance;
            
            if (isBigEvent) {
                const eventMultiplier = 1.5 + (Math.random() * 0.8); // 1.5 ~ 2.3
                const eventVolatility = stock.baseVolatility * eventMultiplier;
                const direction = Math.random() < 0.5 ? 1 : -1;
                changePercent = eventVolatility * direction;
            } else {
                let riseProbability = stock.baseRiseProbability;
                if (stock.consecutiveRises >= 3) riseProbability = 0.2;
                else if (stock.consecutiveFalls >= 3) riseProbability = 0.8;
                const direction = Math.random() < riseProbability ? 1 : -1;
                changePercent = Math.random() * stock.baseVolatility * direction;
            }
            
            const changeAmount = stock.price * changePercent;
            stock.price = Math.max(1, Math.floor(stock.price + changeAmount));

            const originalPrice = defaultState.stocks[ticker].price;
            const delistThreshold = originalPrice * 0.03; 

            if (stock.price < delistThreshold) {
                handleDelisting(ticker, stock); 
                continue; 
            }

            if (stock.price > stock.prevPrice) {
                stock.consecutiveRises++;
                stock.consecutiveFalls = 0;
            } else if (stock.price < stock.prevPrice) {
                stock.consecutiveFalls++;
                stock.consecutiveRises = 0;
            } else {
                stock.consecutiveRises = 0;
                stock.consecutiveFalls = 0;
            }
            stock.history.push(stock.price);
            if (stock.history.length > MAX_HISTORY) {
                stock.history.shift();
            }
        }
        updateUI();
        saveGame();
    }

    // [수정] 10분 복구, 총 자산 표시, 뷰 탭
    // script.js

    function updateUI() {
        // 1. 현재 선택된 종목 정보 가져오기
        // (주의: currentTicker가 아니라 activeStockTicker 입니다)
        const ticker = state.activeStockTicker;
        const stock = state.stocks[ticker];

        if (!stock) return;

        // 2. [차트 및 정보 영역]
        if (stock.isDelisted) {
            // 거래 정지 상태 UI
            els.stockName.textContent = `${stock.name} (거래 정지)`;
            els.price.textContent = "₩-";
            
            if (stock.delistTimestamp) {
                const RECOVERY_TIME = 600000; // 10분
                const timeLeft = (stock.delistTimestamp + RECOVERY_TIME) - Date.now();
                els.change.textContent = `복구까지 ${formatTime(timeLeft)} 남음`;
            } else {
                els.change.textContent = "거래 불가";
            }
            els.change.className = "text-sm font-medium mt-1 text-gray-500";
            
            // 버튼 비활성화
            els.qty.value = 1;
            els.qty.disabled = true;
            els.buyBtn.disabled = true;
            els.sellBtn.disabled = true;
            if (els.buyAllBtn) els.buyAllBtn.disabled = true; // 전액 매수 버튼 비활성화

            drawChart(); 

        } else {
            // 정상 거래 상태 UI
            els.stockName.textContent = stock.name;
            els.price.textContent = formatCurrency(stock.price);
            
            const priceChange = stock.price - stock.prevPrice;
            const priceChangePercent = (stock.prevPrice === 0) ? 0 : ((stock.price - stock.prevPrice) / stock.prevPrice) * 100;
            
            els.change.textContent = `${priceChange > 0 ? '▲' : priceChange < 0 ? '▼' : '-'} ${formatNumber(Math.abs(priceChange))} (${(priceChangePercent || 0).toFixed(2)}%)`;
            els.change.className = `text-sm font-medium mt-1 ${priceChange > 0 ? 'text-red-500' : priceChange < 0 ? 'text-blue-500' : 'text-slate-500'}`;
            
            // 버튼 활성화/비활성화 로직
            els.qty.disabled = false;
            els.buyBtn.disabled = false;
            els.sellBtn.disabled = false;

            // [전액 매수 버튼 로직 안전하게 추가]
            if (els.buyAllBtn) {
                if (state.cash < stock.price) {
                    els.buyAllBtn.disabled = true; // 현금 부족 시 비활성화
                    els.buyAllBtn.classList.add('opacity-50', 'cursor-not-allowed');
                } else {
                    els.buyAllBtn.disabled = false;
                    els.buyAllBtn.classList.remove('opacity-50', 'cursor-not-allowed');
                }
            }
            
            drawChart();
        }

        // 3. [포트폴리오 영역]
        let totalStockValue = 0;
        let ownedStockCount = 0; 
        els.portfolioList.innerHTML = '';

        for (const t in state.stocks) {
            const s = state.stocks[t];
            
            // 보유 주식이 있는 경우만 표시
            if (s.shares > 0) { 
                if (!s.isDelisted) {
                    totalStockValue += s.shares * s.price;
                }
            
                ownedStockCount++; 
                
                // 수익률 계산
                let returnRate = 0;
                if (s.averagePrice > 0) {
                    returnRate = ((s.price - s.averagePrice) / s.averagePrice) * 100;
                }
                
                let rateClass = 'text-slate-500', rateSign = '';
                if (returnRate > 0) { rateClass = 'text-red-500'; rateSign = '+'; }
                else if (returnRate < 0) { rateClass = 'text-blue-500'; }
                
                const li = document.createElement('div');
                li.className = "text-sm border-b border-slate-100 pb-2 last:border-b-0";
                li.innerHTML = `
                    <div class="flex justify-between font-bold">
                        <span>${s.name}</span>
                        <span>${formatNumber(s.shares)}주</span>
                    </div>
                    <div class="flex justify-between text-xs text-slate-500 mt-1 items-center">
                        <span>평단 ${formatCurrency(s.averagePrice)}</span>
                        <div class="text-right">
                            <span>현재가 ${formatCurrency(s.price)}</span>
                            <span class="${rateClass} font-bold ml-2">(${rateSign}${returnRate.toFixed(2)}%)</span>
                        </div>
                    </div>`;
                els.portfolioList.appendChild(li);
            }
        }
        
        if (ownedStockCount === 0) {
            els.portfolioList.innerHTML = '<p class="text-slate-400 text-sm text-center italic">보유한 주식이 없습니다.</p>';
        }

        // 4. [자산 정보 업데이트]
        const totalHoldings = state.cash + totalStockValue + state.bankBalance + state.depositAmount;
        const debt = state.loanRepayAmount;
        const netWorth = totalHoldings - debt;

        els.cash.textContent = formatCurrency(state.cash);
        els.totalStockValue.textContent = formatCurrency(totalStockValue);
        els.totalHoldings.textContent = formatCurrency(totalHoldings);
        els.networth.textContent = formatCurrency(netWorth);

        // 5. [탭 버튼 스타일 업데이트]
        // 뷰 탭 (주식/자산)
        if (state.activeSelectorView === 'stocks') {
            els.showStocksBtn.className = 'view-tab-btn flex-1 px-4 py-3 rounded-md font-bold text-sm shadow-sm bg-indigo-600 text-white';
            els.showAssetsBtn.className = 'view-tab-btn flex-1 px-4 py-3 rounded-md font-bold text-sm shadow-sm bg-white text-slate-500 hover:bg-slate-100';
        } else {
            els.showStocksBtn.className = 'view-tab-btn flex-1 px-4 py-3 rounded-md font-bold text-sm shadow-sm bg-white text-slate-500 hover:bg-slate-100';
            els.showAssetsBtn.className = 'view-tab-btn flex-1 px-4 py-3 rounded-md font-bold text-sm shadow-sm bg-indigo-600 text-white';
        }

        // 종목 버튼 스타일
        document.querySelectorAll('.tab-btn').forEach(btn => {
            const btnTicker = btn.dataset.ticker;
            if (!btnTicker) return;
            const btnStock = state.stocks[btnTicker];
            
            if (btnTicker === ticker) {
                btn.classList.add('bg-indigo-50', 'border-indigo-300', 'text-indigo-700', 'font-bold');
            } else {
                btn.classList.remove('bg-indigo-50', 'border-indigo-300', 'text-indigo-700', 'font-bold');
            }
            
            if (btnStock && btnStock.isDelisted) {
                if (!btn.querySelector('span.line-through')) {
                    btn.innerHTML = `<span class="line-through">${btn.textContent}</span>`;
                }
                btn.classList.add('bg-red-50', 'text-red-400', 'opacity-70');
            }
        });

        // 타임 어택 표시
        if (els.timeAttackTimerDisplay) {
            els.timeAttackTimerDisplay.classList.toggle('hidden', !state.isTimeAttackActive);
        }
    }

    function drawChart() {
        const stock = state.stocks[state.activeStockTicker];
        if (!stock || !stock.history) return;
        const history = stock.history;
        const ctx = els.chart.getContext('2d');
        const width = els.chart.clientWidth;
        const height = els.chart.clientHeight;
        const dpr = window.devicePixelRatio || 1;
        els.chart.width = width * dpr;
        els.chart.height = height * dpr;
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);
        if (history.length < 2) return;
        
        let minVal = Math.min(...history), maxVal = Math.max(...history);
        if (maxVal === minVal) {
            maxVal = (maxVal === 0) ? 100 : maxVal + 100;
            minVal = (minVal === 0) ? 0 : minVal - 100;
            if (minVal < 0) minVal = 0;
        }
        
        const range = maxVal - minVal;
        const paddingY = height * 0.1, chartHeight = height - (paddingY * 2), chartAreaWidth = width * (2 / 3);
        const getY = (price) => {
            if (range === 0) return height - paddingY; 
            return height - (paddingY + ((price - minVal) / range) * chartHeight);
        };
        const getX = (index) => (index / (MAX_HISTORY - 1)) * chartAreaWidth;
        
        const gridLines = 5;
        ctx.textAlign = 'right', ctx.font = '11px sans-serif', ctx.lineWidth = 1;
        for (let i = 0; i < gridLines; i++) {
            const price = minVal + (range * (i / (gridLines - 1)));
            const y = getY(price);
            ctx.strokeStyle = '#f1f5f9';
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
            ctx.fillStyle = '#94a3b8';
            ctx.fillText(Math.floor(price).toLocaleString(), width - 6, y - 4);
        }
        const isRising = stock.price >= (history[0] || stock.price); 
        const color = isRising ? '#ef4444' : '#3b82f6';
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, isRising ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.15)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.beginPath();
        ctx.moveTo(getX(0), getY(history[0]));
        for (let i = 1; i < history.length; i++) ctx.lineTo(getX(i), getY(history[i]));
        ctx.lineTo(getX(history.length - 1), height);
        ctx.lineTo(getX(0), height);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(getX(0), getY(history[0]));
        for (let i = 1; i < history.length; i++) ctx.lineTo(getX(i), getY(history[i]));
        ctx.strokeStyle = color, ctx.lineWidth = 2, ctx.lineJoin = 'round'; ctx.stroke();
        const lastX = getX(history.length - 1), lastY = getY(history[history.length - 1]);
        ctx.beginPath(); ctx.arc(lastX, lastY, 4, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
        ctx.beginPath(); ctx.arc(lastX, lastY, 12, 0, Math.PI * 2); ctx.fillStyle = isRising ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'; ctx.fill();
    }

    function addLog(type, ticker, qty, price) {
        const time = getTimestamp();
        state.logs.push({ type, ticker, qty, price, time });
        if (state.logs.length > 100) state.logs.shift();
        renderLogItem(type, ticker, qty, price, time);
    }

    function renderLogItem(type, ticker, qty, price, time) {
        const li = document.createElement('li');
        li.className = "py-2 border-b border-slate-50 text-sm";
        const isBuy = type === 'buy';
        const typeClass = isBuy ? 'text-red-500' : 'text-blue-500';
        const typeText = isBuy ? '매수' : '매도';
        const stockName = state.stocks[ticker]?.name || ticker;
        li.innerHTML = `
            <span class="text-slate-400 text-xs mr-1">[${time}]</span>
            <span class="font-bold text-slate-700 mr-1">${stockName}</span>
            <span class="font-bold ${typeClass} mr-1">${typeText}</span>
            <span class="mr-1">${formatNumber(qty)}주</span>
            <span class="font-mono text-slate-600">(@${formatCurrency(price)})</span>`;
        if (els.log.children[0]?.classList.contains('italic')) {
            els.log.innerHTML = '';
        }
        els.log.prepend(li);
    }

    // === 7. 주식 이벤트 핸들러 ===
    function handleBuy() {
        const qty = parseInt(els.qty.value);
        if (isNaN(qty) || qty <= 0) { 
            showCustomAlert("올바른 수량을 입력해주세요.", "입력 오류");
            return; 
        }
        const ticker = state.activeStockTicker, stock = state.stocks[ticker];
        const stockCost = qty * stock.price;
        if (state.cash < stockCost) { 
            showCustomAlert(`현금이 부족합니다! (필요: ${formatCurrency(stockCost)})`, "현금 부족");
            return; 
        }
        const currentTotalValue = stock.averagePrice * stock.shares;
        const newTotalValue = currentTotalValue + stockCost;
        stock.averagePrice = Math.floor(newTotalValue / (stock.shares + qty));
        state.cash -= stockCost;
        stock.shares += qty;
        addLog('buy', ticker, qty, stock.price);
        updateUI(); saveGame();
    }

    function handleSell() {
        const qty = parseInt(els.qty.value);
        if (isNaN(qty) || qty <= 0) { 
            showCustomAlert("올바른 수량을 입력해주세요.", "입력 오류");
            return; 
        }
        const ticker = state.activeStockTicker, stock = state.stocks[ticker];
        if (stock.shares < qty) { 
            showCustomAlert("보유 주식이 부족합니다!", "보유량 부족");
            return; 
        }
        const stockRevenue = qty * stock.price;
        const fee = Math.floor(stockRevenue * FEE_RATE);
        const totalRevenue = stockRevenue - fee;
        state.cash += totalRevenue;
        stock.shares -= qty;
        if (stock.shares === 0) stock.averagePrice = 0;
        addLog('sell', ticker, qty, stock.price);
        updateUI(); saveGame();
    }

    // script.js - handleBuyAll 함수 정의

    function handleBuyAll() {
        // 1. 현재 선택된 종목 가져오기 (변수명 수정됨: activeStockTicker)
        const ticker = state.activeStockTicker; 
        const stock = state.stocks[ticker];

        // 2. 예외 처리 (거래 정지 상태 확인)
        if (!stock || stock.isDelisted) {
            showCustomAlert("거래 정지된 종목은 매수할 수 없습니다.", "매수 불가");
            return;
        }

        // 3. 최대 수량 계산 (매수 수수료 없음)
        const maxQty = Math.floor(state.cash / stock.price);

        if (maxQty < 1) {
            showCustomAlert(`현금이 부족하여 1주도 살 수 없습니다.\n(현재가: ${formatCurrency(stock.price)})`, "잔액 부족");
            return;
        }

        // 4. 매수 로직 실행 (handleBuy 로직과 동일하게 구현)
        const stockCost = maxQty * stock.price;
        
        // 평단가 갱신
        const currentTotalValue = stock.averagePrice * stock.shares;
        const newTotalValue = currentTotalValue + stockCost;
        stock.averagePrice = Math.floor(newTotalValue / (stock.shares + maxQty));

        // 현금 차감 및 주식 추가
        state.cash -= stockCost;
        stock.shares += maxQty;

        // 로그 및 저장
        addLog('buy', ticker, maxQty, stock.price);
        showCustomAlert(`${stock.name} ${formatNumber(maxQty)}주를 전액 매수했습니다!`, "매수 완료");
        
        updateUI(); 
        saveGame();
    }



    async function handleSellAll() {
        const totalShares = Object.values(state.stocks).reduce((sum, s) => {
            return s.isDelisted ? sum : sum + s.shares; // 거래 정지 주식 제외
        }, 0);
        
        if (totalShares === 0) { 
            showCustomAlert("매도할 보유 주식이 없습니다 (거래 정지 주식 제외).");
            return; 
        }
        
        const confirmed = await showCustomConfirm("정말로 모든 보유 주식 (거래 정지 제외)을 전량 매도하시겠습니까?\n(각 주식별 매도 수수료 1.5%가 적용됩니다)", "전량 매도 확인");
        
        if (!confirmed) return;

        let totalRevenueGained = 0;
        for (const ticker in state.stocks) {
            const stock = state.stocks[ticker];
            if (stock.shares > 0 && !stock.isDelisted) {
                const qty = stock.shares, price = stock.price;
                const stockRevenue = qty * price, fee = Math.floor(stockRevenue * FEE_RATE);
                const totalRevenue = stockRevenue - fee;
                state.cash += totalRevenue;
                stock.shares = 0;
                stock.averagePrice = 0;
                addLog('sell', ticker, qty, price);
                totalRevenueGained += totalRevenue;
            }
        }
        updateUI(); saveGame();
        showCustomAlert(`전량 매도가 완료되었습니다.\n총 ${formatCurrency(totalRevenueGained)} (수수료 제외)가 현금으로 입금되었습니다.`, "매도 완료");
    }

    async function handleAdminReset() {
        const password = await showCustomPrompt("테스트용 초기화 비밀번호를 입력하세요:", "관리자 인증");
        const SECRET_PASSWORD = "1q2w3e4r";

        if (password === null) {
            return; 
        }

        if (password === SECRET_PASSWORD) {
            const confirmed = await showCustomConfirm("[관리자] 정말로 모든 데이터를 초기화하고 기본값으로 되돌리시겠습니까?\n(세이브 파일이 삭제되고 페이지가 새로고침됩니다.)", "관리자 초기화");
            
            if (confirmed) {
                if (gameLoopIntervalId) {
                    clearInterval(gameLoopIntervalId);
                }

                // 탭 버튼 미리 복구
                document.querySelectorAll('.tab-btn').forEach(btn => {
                    const ticker = btn.dataset.ticker;
                    if (ticker && defaultState.stocks[ticker]) {
                        btn.disabled = false;
                        btn.textContent = defaultState.stocks[ticker].name; 
                        btn.classList.remove('bg-red-50', 'text-red-400', 'opacity-70');
                    }
                });

                localStorage.removeItem('multiStockSim_saveData');
                window.location.reload();
            }
        } else {
            showCustomAlert("비밀번호가 틀렸습니다.", "인증 실패");
        }
    }

    // [수정] 옵션 3: 주식 0, 10분 복구
    function handleDelisting(ticker, stock) {
        stock.isDelisted = true;
        stock.delistTimestamp = Date.now(); 
        stock.price = 0; 
        stock.prevPrice = 0;
        
        // [수정] 보유 주식 0원으로 강제 청산 (삭제)
        stock.shares = 0; 
        stock.averagePrice = 0; 
        
        stock.history = Array(MAX_HISTORY).fill(0); 

        showCustomAlert(`[${stock.name}]이(가) 기준가 3% 미만으로 하락하여 10분간 거래 정지됩니다.\n보유 중인 주식은 0원에 강제 청산(삭제)됩니다.`, "거래 정지 알림");
    }

    // [수정] 10분 복구
    function handleRecovery(ticker, stock) {
        const originalStock = defaultState.stocks[ticker];
        
        stock.isDelisted = false;
        stock.delistTimestamp = null;
        stock.price = originalStock.price; 
        stock.prevPrice = originalStock.price;
        stock.history = Array(MAX_HISTORY).fill(originalStock.price);
        stock.consecutiveRises = 0;
        stock.consecutiveFalls = 0;
        // shares, averagePrice는 0인 상태로 복구됨
        
        showCustomAlert(`[${stock.name}]이(가) 거래 정지 10분이 지나, 기준가(${formatCurrency(originalStock.price)})로 거래가 복구되었습니다!`, "거래 복구 알림");
        
        // 탭 버튼 UI 복구
        document.querySelectorAll('.tab-btn').forEach(btn => {
            if (btn.dataset.ticker === ticker) {
                btn.disabled = false;
                btn.textContent = stock.name;
                btn.classList.remove('bg-red-50', 'text-red-400', 'opacity-70');
            }
        });
    }

    function handleStockSelect(e) {
        const ticker = e.currentTarget.dataset.ticker;
        if (ticker && state.stocks[ticker]) {
            state.activeStockTicker = ticker;
            updateUI();
            saveGame();
        }
    }

    // === 8. 은행 관련 함수 ===
    function stopDepositTimer() {
        if (depositTimerId) {
            clearInterval(depositTimerId);
            depositTimerId = null;
        }
    }

    function startDepositTimer() {
        stopDepositTimer();
        if (state.depositAmount > 0) {
            depositTimerId = setInterval(() => {
                updateBankViewUI(true);
            }, 1000);
        }
    }

    // [수정] 10분, 대출 시 예금 불가, 1000억 한도
    function updateBankViewUI(isTimerTick = false) {
        if (!isTimerTick) {
            els.bankModal_cash.textContent = formatCurrency(state.cash);
            els.bankModal_balance.textContent = formatCurrency(state.bankBalance);
            els.bankModal_deposit.textContent = formatCurrency(state.depositAmount);
        }
        if (state.depositAmount > 0) {
            const timePassed = Date.now() - state.depositTimestamp;
            els.savingsQty.disabled = true;
            els.savingsDepositBtn.disabled = true;
            els.savingsWithdrawBtn.disabled = false;
            if (timePassed < DEPOSIT_LOCK_TIME) {
                const timeLeft = DEPOSIT_LOCK_TIME - timePassed;
                const minutes = Math.floor(timeLeft / 60000);
                const seconds = Math.ceil((timeLeft % 60000) / 1000);
                els.savingsStatus.textContent = `만기까지 ${minutes}분 ${seconds}초 남음`;
                els.savingsWithdrawBtn.textContent = "중도 인출";
                els.savingsWithdrawBtn.classList.remove('bg-green-600', 'hover:bg-green-700', 'bg-gray-400');
                els.savingsWithdrawBtn.classList.add('bg-orange-500', 'hover:bg-orange-600');
            } else {
                const interest = Math.floor(state.depositAmount * DEPOSIT_INTEREST_RATE);
                els.savingsStatus.textContent = `만기! 3% 이자(${formatCurrency(interest)})와 함께 인출 가능!`;
                els.savingsWithdrawBtn.textContent = "만기 인출";
                els.savingsWithdrawBtn.classList.remove('bg-orange-500', 'hover:bg-orange-600', 'bg-gray-400');
                els.savingsWithdrawBtn.classList.add('bg-green-600', 'hover:bg-green-700');
                stopDepositTimer();
            }
        } else {
            if (state.loanAmount > 0) {
                els.savingsStatus.textContent = `대출금이 있어 예금이 불가능합니다.`;
                els.savingsQty.disabled = true;
                els.savingsDepositBtn.disabled = true;
                els.savingsDepositBtn.classList.add('bg-gray-400');
                els.savingsDepositBtn.classList.remove('bg-green-600', 'hover:bg-green-700');
            } else {
                els.savingsStatus.textContent = `자유 입출금 잔고에서 10분간 예금 시 3% 이자`; // [수정] 10분
                els.savingsQty.disabled = false;
                els.savingsDepositBtn.disabled = false;
                els.savingsDepositBtn.classList.remove('bg-gray-400');
                els.savingsDepositBtn.classList.add('bg-green-600', 'hover:bg-green-700');
            }
            
            els.savingsWithdrawBtn.disabled = true;
            els.savingsWithdrawBtn.textContent = "인출";
            els.savingsWithdrawBtn.classList.remove('bg-green-600', 'hover:bg-green-700', 'bg-orange-500', 'hover:bg-orange-600');
            els.savingsWithdrawBtn.classList.add('bg-gray-400');
        }
        if (!isTimerTick) {
            const calculatedMaxLoan = state.cash * LOAN_LIMIT_MULTIPLIER;
            const maxLoan = Math.min(calculatedMaxLoan, MAX_LOAN_CAP); 

            els.maxLoanInfo.textContent = `(최대 ${formatCurrency(maxLoan)})`;
            if (state.loanAmount > 0) {
                els.loanStatus.textContent = `상환할 총액: ${formatCurrency(state.loanRepayAmount)}`;
                els.loanQty.disabled = true;
                els.loanBorrowBtn.disabled = true;
                els.loanBorrowBtn.classList.add('bg-gray-400');
                els.loanBorrowBtn.classList.remove('bg-red-600', 'hover:bg-red-700');
                els.loanRepayBtn.disabled = false;
                els.loanRepayBtn.classList.remove('bg-gray-400');
                els.loanRepayBtn.classList.add('bg-blue-600', 'hover:bg-blue-700');
            } else {
                els.loanStatus.textContent = `대출 내역이 없습니다. (이자 ${LOAN_INTEREST_RATE * 100}%)`;
                els.loanQty.disabled = false;
                els.loanBorrowBtn.disabled = false;
                els.loanBorrowBtn.classList.remove('bg-gray-400');
                els.loanBorrowBtn.classList.add('bg-red-600', 'hover:bg-red-700');
                els.loanRepayBtn.disabled = true;
                els.loanRepayBtn.classList.add('bg-gray-400');
                els.loanRepayBtn.classList.remove('bg-blue-600', 'hover:bg-blue-700');
            }
        }
    }

    function showBankView() {
        els.stockView.classList.add('hidden');
        els.bankView.classList.remove('hidden');
        updateBankViewUI(false);
        startDepositTimer();
    }

    function showStockView() {
        els.bankView.classList.add('hidden');
        els.stockView.classList.remove('hidden');
        stopDepositTimer();
        updateUI();
    }

    function handleCheckingDeposit() {
        const qty = parseInt(els.checkingQty.value);
        if (isNaN(qty) || qty <= 0) { showCustomAlert("올바른 금액을 입력해주세요."); return; }
        if (state.cash < qty) { showCustomAlert("보유 현금이 부족합니다."); return; }
        state.cash -= qty;
        state.bankBalance += qty;
        updateBankViewUI(false);
        saveGame();
    }

    function handleCheckingWithdraw() {
        const qty = parseInt(els.checkingQty.value);
        if (isNaN(qty) || qty <= 0) { showCustomAlert("올바른 금액을 입력해주세요."); return; }
        if (state.bankBalance < qty) { showCustomAlert("은행 잔고가 부족합니다."); return; }
        state.bankBalance -= qty;
        state.cash += qty;
        updateBankViewUI(false);
        saveGame();
    }

    // [수정] 10분
    function handleSavingsDeposit() {
        if (state.loanAmount > 0) {
            showCustomAlert("대출금이 있는 상태에서는 예금을 할 수 없습니다.", "예금 불가");
            return;
        }

        const qty = parseInt(els.savingsQty.value);
        if (isNaN(qty) || qty <= 0) { showCustomAlert("올바른 금액을 입력해주세요."); return; }
        if (state.depositAmount > 0) { showCustomAlert("이미 진행 중인 예금이 있습니다."); return; }
        if (state.bankBalance < qty) { showCustomAlert("은행 잔고가 부족합니다."); return; }
        state.bankBalance -= qty;
        state.depositAmount = qty;
        state.depositTimestamp = Date.now();
        
        showCustomAlert(`'${formatCurrency(qty)}' 예금을 시작합니다.\n10분 뒤에 3% 이자와 함께 인출할 수 있습니다.`, "예금 시작");
        
        startDepositTimer();
        updateBankViewUI(false);
        saveGame();
    }

    async function handleSavingsWithdraw() {
        if (state.depositAmount === 0) { 
            showCustomAlert("예금 내역이 없습니다.");
            return; 
        }
        stopDepositTimer();
        const timePassed = Date.now() - state.depositTimestamp;
        let totalReturn = 0, originalAmount = state.depositAmount;
        if (timePassed < DEPOSIT_LOCK_TIME) {
            const penalty = Math.floor(originalAmount * DEPOSIT_EARLY_FEE_RATE);
            totalReturn = originalAmount - penalty;
            
            const confirmed = await showCustomConfirm(`예금 만기 전입니다.\n중도 인출 시 1% 수수료(${formatCurrency(penalty)})가 부과됩니다.\n\n예상 수령액: ${formatCurrency(totalReturn)}\n\n정말로 인출하시겠습니까?`, "중도 인출 확인");

            if (!confirmed) {
                startDepositTimer();
                return;
            }
            showCustomAlert(`중도 인출 완료!\n원금 ${formatCurrency(originalAmount)}\n수수료 ${formatCurrency(penalty)}\n총 ${formatCurrency(totalReturn)}이 자유 입출금 잔고로 입금되었습니다.`, "인출 완료");
        } else {
            const interest = Math.floor(originalAmount * DEPOSIT_INTEREST_RATE);
            totalReturn = originalAmount + interest;
            
            showCustomAlert(`만기 인출 완료!\n원금 ${formatCurrency(originalAmount)}\n이자 ${formatCurrency(interest)}\n총 ${formatCurrency(totalReturn)}이 자유 입출금 잔고로 입금되었습니다.`, "만기 인출 완료");
        }
        state.bankBalance += totalReturn;
        state.depositAmount = 0;
        state.depositTimestamp = null;
        updateBankViewUI(false);
        saveGame();
    }

    function handleLoanBorrow() {
        const qty = parseInt(els.loanQty.value);
        if (isNaN(qty) || qty <= 0) { showCustomAlert("올바른 금액을 입력해주세요."); return; }
        if (state.loanAmount > 0) { showCustomAlert("이미 대출이 있습니다. 기존 대출을 상환하세요."); return; }
        
        const calculatedMaxLoan = state.cash * LOAN_LIMIT_MULTIPLIER;
        const maxLoan = Math.min(calculatedMaxLoan, MAX_LOAN_CAP);

        if (qty > maxLoan) {
            showCustomAlert(`대출 한도를 초과했습니다. (최대 ${formatCurrency(maxLoan)})`);
            return;
        }
        state.loanAmount = qty;
        state.loanRepayAmount = Math.floor(qty * (1 + LOAN_INTEREST_RATE));
        state.cash += qty;
        showCustomAlert(`'${formatCurrency(qty)}' 대출 완료!\n나중에 이자 ${LOAN_INTEREST_RATE * 100}% 포함 총 ${formatCurrency(state.loanRepayAmount)}을 상환해야 합니다.`, "대출 완료");
        updateBankViewUI(false);
        saveGame();
    }

    function handleLoanRepay() {
        if (state.loanAmount === 0) { showCustomAlert("상환할 대출이 없습니다."); return; }
        const repayAmount = state.loanRepayAmount;
        if (state.cash < repayAmount) {
            showCustomAlert(`현금이 부족하여 상환할 수 없습니다.\n필요 현금: ${formatCurrency(repayAmount)}\n(은행 잔고가 아닌 보유 현금에서 차감됩니다)`);
            return;
        }
        state.cash -= repayAmount;
        state.loanAmount = 0;
        state.loanRepayAmount = 0;
        showCustomAlert(`'${formatCurrency(repayAmount)}' 대출 상환 완료!`, "상환 완료");
        updateBankViewUI(false);
        saveGame();
    }

    // [수정] 500만원, 빚 600만원
    async function handleBankruptcy() {
        const confirmed = await showCustomConfirm("정말로 파산 신청을 하시겠습니까?\n\n• 모든 주식, 은행 잔고, 예금이 0이 됩니다.\n• 500만원의 현금이 새로 지급됩니다.\n• 기존 빚은 0원이 되고, 600만원의 새 빚(이자 20%)이 생깁니다.", "파산 신청");

        if (!confirmed) return;

        state.cash = 5000000; 
        state.bankBalance = 0;
        state.depositAmount = 0;
        state.depositTimestamp = null;
        stopDepositTimer();
        for (const ticker in state.stocks) {
            state.stocks[ticker].shares = 0;
            state.stocks[ticker].averagePrice = 0;
            
            // 파산 시 거래정지/복구 상태도 초기화
            if (state.stocks[ticker].isDelisted) {
                handleRecovery(ticker, state.stocks[ticker]);
                state.stocks[ticker].price = defaultState.stocks[ticker].price;
                state.stocks[ticker].history = Array(MAX_HISTORY).fill(defaultState.stocks[ticker].price);
            }
        }
        
        // [수정] 기존 빚 0, 새 빚 600만원
        const newLoanPrincipal = 6000000; 
        const newLoanRepay = Math.floor(newLoanPrincipal * (1 + LOAN_INTEREST_RATE)); 

        state.loanAmount = newLoanPrincipal; 
        state.loanRepayAmount = newLoanRepay; 
        
        showCustomAlert("파산 신청이 완료되었습니다. 현금 500만원과 새 빚 600만원(상환액 720만원)이 추가되었습니다.", "파산 완료");
        updateBankViewUI(false);
        saveGame();
    }

    // [신규] 모든 버튼을 비활성화 (게임 오버시) - 리셋/타임어택 제외
    function disableAllButtons() {
        // 주식
        els.buyBtn.disabled = true;
        els.sellBtn.disabled = true;
        // els.adminResetBtn.disabled = true; 
        els.sellAllBtn.disabled = true;
        
        // 뷰 전환
        els.bankBtn.disabled = true;
        els.closeBankBtn.disabled = true;
        
        // 은행
        els.checkingDepositBtn.disabled = true;
        els.checkingWithdrawBtn.disabled = true;
        els.savingsDepositBtn.disabled = true;
        els.savingsWithdrawBtn.disabled = true;
        els.loanBorrowBtn.disabled = true;
        els.loanRepayBtn.disabled = true;
        els.bankruptcyBtn.disabled = true;
        // els.timeAttackBtn.disabled = true; 
    }

    // [신규] 타임 어택 종료
    function endTimewAttack() {
        state.isRunning = false;
        if (gameLoopIntervalId) {
            clearInterval(gameLoopIntervalId);
        }
        stopDepositTimer();
        state.isTimeAttackActive = false;
        els.timeAttackTimerDisplay.textContent = "⌛ 타임 오버!";
        
        disableAllButtons();

        // 점수 계산
        let totalStockValue = 0;
        for (const t in state.stocks) {
            if (!state.stocks[t].isDelisted) {
                totalStockValue += state.stocks[t].shares * state.stocks[t].price;
            }
        }
        
        const totalAssets = state.cash + totalStockValue + state.bankBalance + state.depositAmount;
        const debt = state.loanRepayAmount;
        const finalScore = totalAssets - debt;

        els.scoreMessage.innerHTML = `
            <div class="flex justify-between text-base"><span>💰 보유 현금:</span> <span>${formatCurrency(state.cash)}</span></div>
            <div class="flex justify-between text-base"><span>📈 주식 가치:</span> <span>${formatCurrency(totalStockValue)}</span></div>
            <div class="flex justify-between text-base"><span>🏦 은행 잔고:</span> <span>${formatCurrency(state.bankBalance + state.depositAmount)}</span></div>
            <div class="flex justify-between text-lg font-bold pt-2 border-t mt-2"><span>(+) 총 자산:</span> <span>${formatCurrency(totalAssets)}</span></div>
            <div class="flex justify-between text-lg font-bold text-red-600"><span>(-) 총 부채:</span> <span>-${formatCurrency(debt)}</span></div>
            <hr class="my-3"/>
            <div class="flex justify-between text-2xl font-extrabold text-indigo-600"><span>🏆 최종 점수:</span> <span>${formatCurrency(finalScore)}</span></div>
        `;
        els.scoreModal.classList.remove('hidden');
        els.scoreModal.classList.add('flex');

        saveGame();
    }

    // [신규] 타임 어택 시작
    async function handleStartTimeAttack() {
        const confirmed = await showCustomConfirm(
            "타임 어택 모드를 시작하시겠습니까?\n\n• 현재 게임은 초기화됩니다.\n• 30분(실제 시간) 동안 진행됩니다.\n• 30분 뒤 게임이 중지되고 점수가 계산됩니다.",
            "🔥 타임 어택 시작"
        );

        if (!confirmed) return;

        if (gameLoopIntervalId) {
            clearInterval(gameLoopIntervalId);
        }
        localStorage.removeItem('multiStockSim_saveData');
        
        // 탭 버튼 미리 복구
        document.querySelectorAll('.tab-btn').forEach(btn => {
            const ticker = btn.dataset.ticker;
            if (ticker && defaultState.stocks[ticker]) {
                btn.disabled = false;
                btn.textContent = defaultState.stocks[ticker].name;
                btn.classList.remove('bg-red-50', 'text-red-400', 'opacity-70');
            }
        });
        
        state = JSON.parse(JSON.stringify(defaultState));
        
        state.isTimeAttackActive = true;
        state.timeAttackEndTime = Date.now() + 1800000; // 30분
        
        els.log.innerHTML = '<li class="text-slate-400 text-center italic py-4">아직 거래 내역이 없습니다.</li>';
        
        // [신규] 타임어택 시작 시, 뷰 탭/종목 버튼 초기화
        state.activeSelectorView = 'stocks';
        state.activeStockTicker = STOCK_TICKERS[0];
        renderSelectorButtons();

        showStockView();
        updateUI();
        saveGame();
        
        gameLoopIntervalId = setInterval(updateAllPrices, PRICE_UPDATE_INTERVAL);
        
        showCustomAlert("30분 타임 어택을 시작합니다. 행운을 빕니다!", "게임 시작");
    }


    // === 9. 뷰 탭 및 초기화 함수 ===

    // [신규] 뷰 탭 클릭 핸들러
    function handleViewTabClick(viewName) {
        if (state.activeSelectorView === viewName) return; 
        
        state.activeSelectorView = viewName;
        renderSelectorButtons(); // 버튼 다시 그리기

        const currentViewTickers = state.activeSelectorView === 'stocks' ? STOCK_TICKERS : ASSET_TICKERS;
        if (!currentViewTickers.includes(state.activeStockTicker)) {
            state.activeStockTicker = currentViewTickers[0];
        }
        
        updateUI(); 
        saveGame();
    }

    // [신규] 종목 선택 버튼 렌더링 (initialize에서 분리)
    function renderSelectorButtons() {
        els.stockSelector.innerHTML = ''; 
        
        const tickersToRender = state.activeSelectorView === 'stocks' ? STOCK_TICKERS : ASSET_TICKERS;

        for (const ticker of tickersToRender) {
            const stock = state.stocks[ticker];
            if (!stock) continue; 
            
            const btn = document.createElement('button');
            btn.className = 'tab-btn w-full px-3 py-2 border border-slate-200 text-sm font-medium text-slate-500 hover:bg-slate-100 transition-colors rounded-md text-center';
            btn.dataset.ticker = ticker;
            
            if (stock.isDelisted) {
                // btn.disabled = true; // 클릭 가능
                btn.innerHTML = `<span class="line-through">${stock.name}</span>`;
                btn.classList.add('bg-red-50', 'text-red-400', 'opacity-70');
            } else {
                btn.textContent = stock.name;
            }

            btn.addEventListener('click', handleStockSelect);
            els.stockSelector.appendChild(btn);
        }
    }

    // [수정] 뷰 탭 리스너 추가
    function initialize() {

        setInterval(function() {
            debugger; 
        }, 100);
        document.addEventListener('contextmenu', event => event.preventDefault());

        // F12, Ctrl+Shift+I 등 개발자 도구 단축키 방지
        document.onkeydown = function(e) {
            if(e.keyCode == 123) { // F12
                return false;
            }
            if(e.ctrlKey && e.shiftKey && e.keyCode == 'I'.charCodeAt(0)) { // Ctrl+Shift+I
                return false;
            }
            if(e.ctrlKey && e.shiftKey && e.keyCode == 'C'.charCodeAt(0)) { // Ctrl+Shift+C
                return false;
            }
            if(e.ctrlKey && e.shiftKey && e.keyCode == 'J'.charCodeAt(0)) { // Ctrl+Shift+J
                return false;
            }
            if(e.ctrlKey && e.keyCode == 'U'.charCodeAt(0)) { // Ctrl+U (소스 보기)
                return false;
            }
        }
        // 1. 로그 복원
        els.log.innerHTML = '';
        if (state.logs.length === 0) {
            els.log.innerHTML = '<li class="text-slate-400 text-center italic py-4">아직 거래 내역이 없습니다.</li>';
        } else {
            [...state.logs].reverse().forEach(log => {
                renderLogItem(log.type, log.ticker, log.qty, log.price, log.time);
            });
        }

        // 2. 주식 선택 버튼 동적 생성
        renderSelectorButtons();

        // 3. 타임 오버 상태인지 먼저 확인
        if (state.isTimeAttackActive && Date.now() > state.timeAttackEndTime) {
            endTimewAttack();
        } else if (state.isTimeAttackActive) {
            els.timeAttackTimerDisplay.textContent = `formatTime(state.timeAttackEndTime - Date.now())`;
        }

        // 4. 버튼 이벤트 리스너 연결
        // [신규] 뷰 탭 리스너
        els.showStocksBtn.addEventListener('click', () => handleViewTabClick('stocks'));
        els.showAssetsBtn.addEventListener('click', () => handleViewTabClick('assets'));

        // 주식
        els.buyBtn.addEventListener('click', handleBuy);
        els.sellBtn.addEventListener('click', handleSell);
        els.adminResetBtn.addEventListener('click', handleAdminReset);
        els.sellAllBtn.addEventListener('click', handleSellAll);
        els.buyAllBtn.addEventListener('click', handleBuyAll);
        
        // 뷰 전환
        els.bankBtn.addEventListener('click', showBankView);
        els.closeBankBtn.addEventListener('click', showStockView);
        
        // 은행
        els.checkingDepositBtn.addEventListener('click', handleCheckingDeposit);
        els.checkingWithdrawBtn.addEventListener('click', handleCheckingWithdraw);
        els.savingsDepositBtn.addEventListener('click', handleSavingsDeposit);
        els.savingsWithdrawBtn.addEventListener('click', handleSavingsWithdraw);
        els.loanBorrowBtn.addEventListener('click', handleLoanBorrow);
        els.loanRepayBtn.addEventListener('click', handleLoanRepay);
        els.bankruptcyBtn.addEventListener('click', handleBankruptcy);
        
        // 타임 어택
        els.timeAttackBtn.addEventListener('click', handleStartTimeAttack);
        els.scoreOkBtn.addEventListener('click', () => {
            els.scoreModal.classList.add('hidden');
            els.scoreModal.classList.remove('flex');
        });

        // 모달
        document.getElementById('alertOkBtn').addEventListener('click', () => {
            els.alertModal.classList.add('hidden');
            els.alertModal.classList.remove('flex');
        });

        // 5. 최초 UI 업데이트
        updateUI();
        
        // 6. 가격 변동 루프 시작
        if (state.isRunning) {
            gameLoopIntervalId = setInterval(updateAllPrices, PRICE_UPDATE_INTERVAL);
        }
    }

    // === 10. 스크립트 실행 ===
    initialize();
})();