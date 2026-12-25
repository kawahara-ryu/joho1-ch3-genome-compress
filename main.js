/**
 * ゲノム文字列圧縮と脱力バイオラボ (main.js) — 全マシマシ完全版
 *  - 案① Stage 2：自由DNA辞書クラフト（α・β自作＆赤字圧縮ツッコミ体験）
 *  - 案② Stage 3：3秒解法「文字数方程式ナビ」＋ 6択なし自力構築モード
 *  - 案③ Stage 4：SVG階層展開ツリー連動 ＋ 禁断の循環辞書（α⇔β）暴走デモ
 *  - 案④ Stage 5：本物のハフマン木アルゴリズム参戦（3大可逆圧縮バトル）＋ 圧縮率（％）計算ドリル
 *  - 案⑤ ヘッダー常設：可逆 vs 非可逆（突然変異パニック）実験モーダル
 */

// ============================================================================
// 1. 共通定義・サウンド・状態
// ============================================================================
const PASSCODE = '繰返しゲノムは辞書記号で階層圧縮するペン';
const BASE_BITS = { A: '00', T: '01', G: '10', C: '11' };

const sound = new LegoSoundEngine({
    bgmTitleSrc: './bgm_title.mp3',
    bgmMainSrc: './bgm_main.mp3',
    titleVol: 0.28,
    mainVol: 0.24
});

const appState = {
    screen: 'title',
    stage: 1,
    score: 0,
    chain: 0,
    maxChain: 0,
    st1Seq: ['A', 'T', 'G', 'C', 'A', 'T'],
    st2Mode: 'guided',
    st2SpecIdx: 0,
    st2GammaKey: 'βα',
    st3PuzzleIdx: 0,
    st3PickedCand: null,
    st3InputMode: 'choice',
    st3ManualArr: [],
    st3ShowEq: false,
    st4Step: 0,
    st4Trashed: false,
    st4LoopTimer: null,
    st5Mode: 'arena',
    st5Input: 'ATGATGATGATGATGATGATGATG',
    st5QuizIdx: 0,
    st5QuizAnsSlot: 0,
    st5RateIdx: 0,
    st5RateMap: [0, 1, 2],
    lossyMode: 'lossless'
};

// 📘 虎の巻モーダル
const toraModal = LegoUI.createToraModal({
    modalId: 'modal-tora',
    title: '📘 ゲノム文字列圧縮＆3大可逆圧縮 虎の巻',
    soundEngine: sound,
    tabs: [
        {
            label: '1. 4塩基＝2bit',
            html: `<div class="lego-concept-card" style="margin-top:0;margin-bottom:8px;"><img src="./card_huffman_parity.jpg" alt="📍 1コマ攻略：圧縮は偏りを利用＆誤り検出は縦横パリティ！" loading="lazy"><div class="lego-concept-meta"><h5>📍 1コマ攻略：圧縮は偏りを利用＆誤り検出は縦横パリティ！</h5><p>よく出る文字に短い符号を振るハフマン符号と、交点ピン刺しの2次元パリティを押さえよう。</p></div></div>
                <p><strong>🧬 ゲノムの4塩基（A・T・G・C）の必要ビット数</strong></p>
                <p>区別したい種類が4種類なので、<code>2<sup>2</sup> = 4</code> より <strong>1文字あたり2bit</strong>（00, 01, 10, 11）で表現できます。</p>
                <p>通常のASCIIテキスト（8bit/文字）と比べると、これだけでデータ量が <strong>1/4（25%）</strong> になります！</p>
            `
        },
        {
            label: '2. 階層圧縮＆3秒方程式',
            html: `
                <p><strong>✂️ 2026年共通テスト追試験「問2（ウ・エ）」の解き方</strong></p>
                <ol>
                    <li><strong>第1段階置換：</strong>何度も出る塩基パターンを <code>α</code>, <code>β</code> に置き換える。</li>
                    <li><strong>第2段階（階層）置換：</strong>さらに記号列の中に頻出する組（例：<code>βα</code> や <code>αβα</code>）を <code>γ</code> に置き換える。</li>
                    <li><strong>逆算（空欄エ）の3秒方程式：</strong><code>(元の文字数 − γ以外の文字数) ÷ γの個数 ＝ γの1個あたりの文字数</code> で長さを確定し、展開して照合すれば100%正解！</li>
                </ol>
            `
        },
        {
            label: '3. 3大可逆圧縮＆圧縮率',
            html: `
                <p><strong>⚔️ 高校情報I・3大可逆圧縮の使い分け</strong></p>
                <ul>
                    <li><strong>ランレングス（RLE）：</strong><code>AAAAA</code> のように「同じ1文字の連続」に最強。</li>
                    <li><strong>辞書式パターン圧縮：</strong><code>ATGATG</code> のように「複数文字の塊の反復」に最強。</li>
                    <li><strong>ハフマン符号（可変長）：</strong><code>A</code> が8割など「文字の出現頻度に偏りがある」ときに最強（よく出る文字に短い1bitを割り当てる）。</li>
                </ul>
                <p><strong>🧮 圧縮率の公式：</strong><code>圧縮率(％) ＝ 圧縮後 ÷ 圧縮前 × 100</code>（「60%削減」＝残ったのは <code>40%</code> なので圧縮率40%！）</p>
            `
        }
    ]
});

// 📝 共通テスト実戦演習モーダル（全4問・文長均等化＆均等シャッフル）
const examModal = LegoUI.createMiniExamModal({
    modalId: 'modal-exam',
    title: '📝 2026共テ追試タイプ実戦演習（全4問）',
    soundEngine: sound,
    onAnswer: (isCorrect) => {
        if (isCorrect) {
            triggerBubbleChain(300, '共通テスト演習 正解！', 'lime');
        } else {
            resetBubbleChain('惜しいペン！解説を確認してもう1回チャレンジ！');
        }
    },
    questions: [
        {
            title: '問1：4種類の塩基の最小ビット数',
            text: 'ゲノムの塩基 A・T・G・C の4種類を、それぞれ同じビット長の2進数で符号化するとき、1文字あたり最小で何ビット必要か。また長さ100文字の塩基列は何ビットになるか。',
            opts: ['1ビット（合計100ビット）', '2ビット（合計200ビット）', '4ビット（合計400ビット）', '8ビット（合計800ビット）'],
            ans: 1,
            exp: '4種類を区別する最小ビット数は <code>2<sup>2</sup> = 4</code> より <strong>2ビット</strong>！100文字なら <code>2 × 100 = 200ビット</code> です。'
        },
        {
            title: '問2：階層パターン圧縮の順方向（2026追試 問2ウ型）',
            text: '第1段階の記号列 <code>α α β α β α β α</code> に対し、パターン <code>α β</code> に新たな記号 <code>γ</code> を左から順に割り当てて置き換えた結果はどれか。',
            opts: ['α γ γ γ α', 'α α γ γ γ', 'γ γ γ α α', 'α γ α γ α'],
            ans: 0,
            exp: '先頭の <code>α</code> は残り、その後の <code>[αβ][αβ][αβ]</code> が3つの <code>γ</code> に、末尾の <code>α</code> が残るため <strong><code>α γ γ γ α</code></strong> になります！'
        },
        {
            title: '問3：圧縮結果から未知の辞書γを逆算（2026追試 問2エ型）',
            text: '第1段階の記号列 <code>β α α β α β α α</code> に対し、あるパターンに記号 <code>γ</code> を割り当てたところ、<code>γ β α γ</code> と圧縮された。<code>γ</code> に割り当てたパターンはどれか。',
            opts: ['β α', 'α α β', 'β α α', 'α β α'],
            ans: 2,
            exp: '文字数方程式 <code>(8 − 2) ÷ 2 = 3文字</code> より <code>γ</code> は3文字！<code>γ β α γ</code> の前後がどちらも <code>βαα</code> で完全一致します！'
        },
        {
            title: '問4：ランレングス圧縮 vs 辞書式圧縮の特性',
            text: '「<code>ATGATGATGATG</code>」のような3文字の繰り返し配列に対して、ランレングス圧縮（連続回数を記録）と辞書式パターン圧縮を比べた説明として最も適切なものはどれか。',
            opts: [
                'RLEは A1T1G1… と増えてしまうが、辞書式は大きく圧縮できる',
                'RLEはどのような配列でも必ず元のデータ量の1/4以下へ圧縮できる',
                '辞書式圧縮はデータを間引く非可逆圧縮なので、元の配列へは二度と戻せない',
                'どちらの方式も変換辞書データを使わずに元の配列を完全に復元できる'
            ],
            ans: 0,
            exp: '同じ1文字が連続していない配列にランレングスを使うと、文字ごとに「1」が付いて2倍に膨張します！複数文字パターンの反復には辞書式可逆圧縮が圧倒的に有利です。'
        }
    ]
});

// ============================================================================
// 1.5 パズルボブル／ぷよぷよ風 連鎖圧縮HUD ＆ コールアウト演出
// ============================================================================
let bubbleCalloutTimer = null;

function updateBubbleHud(ratioText, stageText, msgText, gaugePct) {
    const chEl = document.getElementById('hud-chain');
    const rtEl = document.getElementById('hud-ratio');
    const scEl = document.getElementById('hud-score');
    const stEl = document.getElementById('hud-stage');
    const msEl = document.getElementById('hud-chain-msg');
    const flEl = document.getElementById('hud-chain-fill');

    if (chEl) chEl.textContent = `${appState.chain} CHAIN`;
    if (scEl) scEl.textContent = String(appState.score).padStart(6, '0');
    if (rtEl && ratioText !== undefined) rtEl.textContent = ratioText;
    if (stEl && stageText !== undefined) stEl.textContent = stageText;
    if (msEl && msgText !== undefined) msEl.textContent = msgText;
    if (flEl && gaugePct !== undefined) flEl.style.width = `${Math.max(8, Math.min(100, gaugePct))}%`;
}

function showBubbleCallout(mainText, subText = '', tone = 'lime') {
    const box = document.getElementById('bubble-callout');
    const mainEl = document.getElementById('bubble-callout-main');
    const subEl = document.getElementById('bubble-callout-sub');
    if (!box || !mainEl || !subEl) return;

    mainEl.textContent = mainText;
    subEl.textContent = subText;
    box.className = `bubble-callout show tone-${tone}`;

    if (bubbleCalloutTimer) clearTimeout(bubbleCalloutTimer);
    bubbleCalloutTimer = setTimeout(() => box.classList.remove('show'), 1150);
}

function triggerBubbleChain(basePts = 150, subText = 'COMPRESSION UP!', tone = 'lime') {
    appState.chain += 1;
    if (appState.chain > appState.maxChain) appState.maxChain = appState.chain;
    const bonus = Math.min(2000, basePts + (appState.chain - 1) * 60);
    appState.score = Math.min(999999, appState.score + bonus);
    sound.playChain(appState.chain);
    const pct = Math.min(100, 20 + appState.chain * 12);
    updateBubbleHud(undefined, undefined, `🫧 ${appState.chain} CHAIN!! ${subText} (+${bonus} PTS)`, pct);
    showBubbleCallout(`${appState.chain} CHAIN!!`, `${subText}  +${bonus} PTS`, tone);
}

function resetBubbleChain(msgText = '連鎖リセット！もう一度チャレンジペン！') {
    appState.chain = 0;
    updateBubbleHud(undefined, undefined, `💥 ${msgText}`, 14);
    showBubbleCallout('CHAIN BREAK...', msgText, 'pink');
}

function popDemoOrb(base) {
    const bits = BASE_BITS[base] || '00';
    sound.playChain((appState.chain % 6) + 1);
    updateBubbleHud(`${base} = ${bits} (2bit)`, undefined, `🫧 塩基「${base}」を 2bit符号「${bits}」へ変換ポップ！`, 40);
}

// ============================================================================
// 2. 画面遷移・音声制御
// ============================================================================
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
    appState.screen = id.replace('screen-', '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleAudio() {
    sound.toggleBgm(appState.screen === 'title' ? 'title' : 'main');
}

function toggleBgm() {
    sound.toggleBgm(appState.screen === 'title' ? 'title' : 'main');
}

function toggleSe() {
    sound.toggleSe();
}

function startLab() {
    sound.playClick();
    showScreen('screen-play');
    sound.playBgm('main');
    switchStage(1);
    triggerBubbleChain(100, 'DNA CHAIN LAB START!', 'cyan');
}

function switchStage(num) {
    sound.playClick();
    stopSt4CycleDemo();
    appState.stage = num;
    for (let i = 1; i <= 5; i++) {
        const tab = document.getElementById(`st-tab-${i}`);
        const card = document.getElementById(`stage-${i}`);
        if (tab) tab.classList.toggle('active', i === num);
        if (card) card.classList.toggle('active', i === num);
    }
    const stNames = { 1: 'ST1 2BIT', 2: 'ST2 DICT', 3: 'ST3 REVERSE', 4: 'ST4 TREE', 5: 'ST5 ARENA' };
    updateBubbleHud(undefined, stNames[num] || `STAGE ${num}`, undefined, undefined);
    if (num === 1) renderStage1();
    if (num === 2) renderStage2();
    if (num === 3) renderStage3();
    if (num === 4) renderStage4();
    if (num === 5) renderStage5();
}

function showClearScreen() {
    sound.playFanfare();
    stopSt4CycleDemo();
    triggerBubbleChain(800, 'ALL STAGES COMPRESSED!', 'gold');
    showScreen('screen-clear');
    sound.playBgm('title');
    updateBubbleHud('MAX SAVED!!', 'ALL CLEAR!', '🏆 全5ステージ制覇！合言葉をコピーして氷山でチルるペン！', 100);
    const scEl = document.getElementById('clear-bio-score');
    const chEl = document.getElementById('clear-bio-chain');
    if (scEl) scEl.textContent = String(appState.score).padStart(6, '0');
    if (chEl) chEl.textContent = `${appState.maxChain} CHAIN`;
    if (window.genomeSuite) {
        genomeSuite.mountClearExtras({
            licenseSlotId: 'genome-license-slot',
            karteSlotId: 'genome-karte-slot',
            stampChipId: 'genome-stamp-chip',
            passcodeSlotId: 'passcode-slot',
            maxCombo: appState.maxChain
        });
    } else {
        LegoUI.mountPasscodeBox('passcode-slot', PASSCODE, sound);
    }
}

function backToLab() {
    sound.playClick();
    showScreen('screen-play');
    sound.playBgm('main');
}

function backToTitle() {
    sound.playClick();
    stopSt4CycleDemo();
    showScreen('screen-title');
    sound.playBgm('title');
    updateBubbleHud('READY (2bit)', 'TITLE LAB', '🫧 CHAIN COMPRESS! // 辞書置換・RLE・ハフマンで連鎖圧縮せよ！', 20);
}

// ============================================================================
// 3. STAGE 1: 4塩基2bit符号化 ＆ 逆引きオーダー
// ============================================================================
function addSt1Base(b) {
    if (appState.st1Seq.length >= 16) {
        sound.playAlert();
        return;
    }
    sound.playLightOn();
    appState.st1Seq.push(b);
    renderStage1();
}

function popSt1Base() {
    sound.playClick();
    appState.st1Seq.pop();
    renderStage1();
}

function clearSt1Bases() {
    sound.playClick();
    appState.st1Seq = [];
    renderStage1();
}

function renderStage1() {
    const seq = appState.st1Seq;
    const chain = document.getElementById('st1-dna-chain');
    if (chain) {
        if (seq.length === 0) {
            chain.innerHTML = '<span style="color:#93B8C4; font-size:0.84rem;">上の A・T・G・C ボタンを押してDNAを合成するペン！</span>';
        } else {
            chain.innerHTML = seq.map(b => `
                <span class="dna-bead b-${b}">
                    ${b}<small>${BASE_BITS[b]}</small>
                </span>
            `).join('');
        }
    }

    const n = seq.length;
    const bits2 = n * 2;
    const bits8 = n * 8;
    const stream = seq.map(b => BASE_BITS[b]).join(' ') || '（空）';

    const lenPill = document.getElementById('st1-len-pill');
    const cntEl = document.getElementById('st1-bits-count');
    const stEl = document.getElementById('st1-bit-stream');
    const k2 = document.getElementById('st1-kpi-2bit');
    const k8 = document.getElementById('st1-kpi-8bit');

    if (lenPill) lenPill.textContent = `長さ：${n} 塩基`;
    if (cntEl) cntEl.textContent = `${bits2} bit`;
    if (stEl) stEl.textContent = stream;
    if (k2) k2.textContent = `${bits2} bit`;
    if (k8) k8.textContent = `${bits8} bit（4倍！）`;
}

function mountSt1Orders() {
    LegoUI.mountReverseOrder({
        containerId: 'st1-reverse-order',
        soundEngine: sound,
        onAllClear: () => triggerBubbleChain(350, '4塩基2bit 全オーダー達成！', 'gold'),
        orders: [
            {
                prompt: 'まず練習ペン！ちょうど「8 bit」になるようにDNA鎖を4塩基ちょうど並べてみるペン！',
                targetLabel: '長さ4塩基（8 bit）',
                hint: '1塩基＝2bit だから、クリアしてから好きな塩基を4個押すペン！',
                check: () => {
                    const ok = appState.st1Seq.length === 4;
                    if (ok) triggerBubbleChain(180, '4塩基 = 8bit 達成！', 'cyan');
                    return ok;
                }
            },
            {
                prompt: '2ビット符号列「00 01 10 11」になるDNA配列（4塩基）を合成するペン！',
                targetLabel: 'A T G C (00 01 10 11)',
                hint: 'クリアしてから A → T → G → C の順に押すペン！',
                check: () => {
                    const ok = appState.st1Seq.join('') === 'ATGC';
                    if (ok) triggerBubbleChain(200, 'ATGC 2bit符号一致！', 'lime');
                    return ok;
                }
            },
            {
                prompt: '繰り返しゲノムを体験！「ATG」を3回繰り返した9塩基（18 bit）を作るペン！',
                targetLabel: 'ATGATGATG（18 bit）',
                hint: 'クリアしてから A, T, G を3セット押すペン！',
                check: () => {
                    const ok = appState.st1Seq.join('') === 'ATGATGATG';
                    if (ok) triggerBubbleChain(250, 'ATG×3 繰り返し合成！', 'gold');
                    return ok;
                }
            }
        ]
    });
}

// ============================================================================
// 4. STAGE 2: 2段階階層パターン圧縮 ＋ 案① 自由辞書クラフト＆赤字ツッコミ
// ============================================================================
const ST2_SPECIMENS = [
    {
        name: '標本A（2026追試ウ型）',
        alpha: 'CAT',
        beta: 'ATG',
        l1: ['α', 'α', 'α', 'β', 'α', 'β', 'α', 'β', 'α'],
        gammaOpts: [
            { key: 'βα', note: '🔥 最短級！後半の [βα][βα][βα] が3つまとまって αααγγγ（6文字）に圧縮！' },
            { key: 'αβ', note: '✨ これも6文字！αα[αβ][αβ][αβ]α ➔ ααγγγα になるぞ！' },
            { key: 'αα', note: '😅 先頭の [αα] しか1回まとまらず γαβαβαβα（8文字）でイマイチだ…' }
        ]
    },
    {
        name: '標本B（対称シンメトリ型）',
        alpha: 'GCA',
        beta: 'TAA',
        l1: ['α', 'α', 'β', 'α', 'α'],
        gammaOpts: [
            { key: 'αα', note: '🔥 パーフェクト！左右の [αα] が両方 γ になって、たった3文字「γβγ」に劇的圧縮！' },
            { key: 'αβ', note: '😅 1回しか出ないので αγ(αα) で4文字どまりだ…' },
            { key: 'βα', note: '😅 真ん中1回だけなので ααγα（4文字）どまりだ…' }
        ]
    },
    {
        name: '標本C（4連ペア反復型）',
        alpha: 'TGA',
        beta: 'CTA',
        l1: ['α', 'β', 'α', 'β', 'α', 'β', 'α', 'β'],
        gammaOpts: [
            { key: 'αβ', note: '🔥 究極圧縮！24文字が [αβ]×4 ➔ たった4文字「γγγγ」に激減だ！' },
            { key: 'βα', note: '✨ 中央の3ペアがまとまって αγγγβ（5文字）になるぞ！' },
            { key: 'αα', note: '😱 そもそも αα が1回も出てこないので全く縮まらないんだが！' }
        ]
    }
];

function applyGammaReplace(l1Arr, patternStr) {
    const pArr = [...patternStr];
    const out = [];
    let i = 0;
    let count = 0;
    while (i < l1Arr.length) {
        let match = true;
        if (i + pArr.length <= l1Arr.length) {
            for (let k = 0; k < pArr.length; k++) {
                if (l1Arr[i + k] !== pArr[k]) { match = false; break; }
            }
        } else {
            match = false;
        }
        if (match) {
            out.push('γ');
            i += pArr.length;
            count++;
        } else {
            out.push(l1Arr[i]);
            i++;
        }
    }
    return { out, count };
}

function symClass(ch) {
    if (ch === 'α') return 'sym-a';
    if (ch === 'β') return 'sym-b';
    if (ch === 'γ') return 'sym-g';
    if (ch === 'δ') return 'sym-d';
    return 'dna-grp';
}

function setSt2Mode(mode) {
    sound.playClick();
    appState.st2Mode = mode;
    document.querySelectorAll('#st2-mode-tabs .sub-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.st2mode === mode);
    });
    const pg = document.getElementById('st2-pane-guided');
    const pc = document.getElementById('st2-pane-craft');
    if (pg) pg.style.display = mode === 'guided' ? 'block' : 'none';
    if (pc) pc.style.display = mode === 'craft' ? 'block' : 'none';
    if (mode === 'craft') renderSt2Craft();
}

function setSt2CraftPreset(aVal, bVal) {
    sound.playClick();
    const aEl = document.getElementById('st2-craft-a');
    const bEl = document.getElementById('st2-craft-b');
    if (aEl) aEl.value = aVal;
    if (bEl) bEl.value = bVal;
    renderSt2Craft();
}

function renderSt2Craft() {
    const src = 'CATGCATGCATGAATGCATGCATG'; // 24文字
    const aEl = document.getElementById('st2-craft-a');
    const bEl = document.getElementById('st2-craft-b');
    const patA = (aEl ? aEl.value.trim().toUpperCase() : 'CATG').replace(/[^ATGC]/g, '');
    const patB = (bEl ? bEl.value.trim() : 'αα').replace(/[^ATGCatgcα]/g, '').replace(/[atgc]/g, s => s.toUpperCase());

    let work = src;
    let cntA = 0;
    let cntB = 0;
    const dictParts = [];
    let dictCost = 0;

    if (patA.length >= 2) {
        const segs = work.split(patA);
        cntA = segs.length - 1;
        work = segs.join('α');
        dictParts.push(`α=${patA}(${cntA}回)`);
        dictCost += 1 + patA.length;
    }
    if (patB.length >= 2) {
        const segs = work.split(patB);
        cntB = segs.length - 1;
        work = segs.join('β');
        dictParts.push(`β=${patB}(${cntB}回)`);
        dictCost += 1 + patB.length;
    }

    const bodyLen = work.length;
    const totalLen = bodyLen + dictCost;

    const outEl = document.getElementById('st2-craft-out');
    const dictEl = document.getElementById('st2-craft-dict-view');
    const bodyEl = document.getElementById('st2-craft-body-len');
    const totEl = document.getElementById('st2-craft-total-len');
    const badge = document.getElementById('st2-craft-badge');
    const fb = document.getElementById('st2-craft-fb');

    if (outEl) {
        outEl.innerHTML = [...work].map(ch => `<span class="tok ${symClass(ch)}">${ch}</span>`).join('');
    }
    if (dictEl) {
        dictEl.textContent = dictParts.length ? `自作辞書（コスト ${dictCost}文字）：${dictParts.join(' ／ ')}` : '辞書未設定（2文字以上を入力）';
    }
    if (bodyEl) bodyEl.textContent = `${bodyLen} 文字`;
    if (totEl) totEl.textContent = `${totalLen} 文字`;

    if (totalLen >= src.length) {
        if (badge) { badge.textContent = '💥 赤字圧縮！（逆に膨張）'; badge.className = 'status-pill warn'; }
        if (fb) {
            fb.className = 'verdict-card ng';
            fb.innerHTML = `🍌 <strong>ボクバナナ緊急謝罪！赤字圧縮なんだが！</strong><br>元の24文字に対して、本文(${bodyLen})＋辞書(${dictCost})＝<strong>${totalLen}文字</strong>で逆に増えたぞ！出現回数が少ないパターンを辞書化すると辞書コスト負けするんだ！`;
        }
    } else if (totalLen <= 15) {
        if (badge) { badge.textContent = '🏆 目標15文字以下クリア！'; badge.className = 'status-pill ok'; }
        if (fb) {
            fb.className = 'verdict-card ok';
            fb.innerHTML = `🎉 <strong>神クラフト達成だ！</strong> 本文(${bodyLen})＋辞書(${dictCost})＝合計 <strong>${totalLen}文字</strong>（元24文字から ${Math.round((1 - totalLen / src.length) * 100)}%削減）！頻出の塊＋階層置換が最強だぞ！`;
        }
    } else {
        if (badge) { badge.textContent = '✅ 黒字圧縮（あと一歩！）'; badge.className = 'status-pill ok'; }
        if (fb) {
            fb.className = 'verdict-card neutral';
            fb.innerHTML = `👍 元の24文字より縮んで合計 <strong>${totalLen}文字</strong> になったぞ！さらに <code>α=CATG</code> や <code>β=αα</code> のように長い繰り返しを束ねて「15文字以下」を狙ってみろ！`;
        }
    }
}

function selectSt2Specimen(idx) {
    sound.playClick();
    appState.st2SpecIdx = idx;
    appState.st2GammaKey = ST2_SPECIMENS[idx].gammaOpts[0].key;
    document.querySelectorAll('#st2-specimen-btns .opt-pill').forEach(b => {
        b.classList.toggle('active', Number(b.dataset.sp) === idx);
    });
    renderStage2();
}

function selectSt2Gamma(key) {
    sound.playLightOn();
    appState.st2GammaKey = key;
    renderStage2();
}

function renderStage2() {
    const sp = ST2_SPECIMENS[appState.st2SpecIdx];
    const origBlocks = sp.l1.map(sym => sym === 'α' ? sp.alpha : sp.beta);
    const origTotalLen = origBlocks.join('').length;

    const origLenEl = document.getElementById('st2-orig-len');
    const origTokEl = document.getElementById('st2-orig-tokens');
    if (origLenEl) origLenEl.textContent = `${origTotalLen} 文字`;
    if (origTokEl) origTokEl.innerHTML = origBlocks.map(b => `<span class="tok dna-grp">${b}</span>`).join('');

    const l1LenEl = document.getElementById('st2-l1-len');
    const l1DictEl = document.getElementById('st2-l1-dict');
    const l1TokEl = document.getElementById('st2-l1-tokens');
    if (l1LenEl) l1LenEl.textContent = `${sp.l1.length} 文字`;
    if (l1DictEl) l1DictEl.textContent = `辞書①：α = ${sp.alpha} ／ β = ${sp.beta}`;
    if (l1TokEl) l1TokEl.innerHTML = sp.l1.map(sym => `<span class="tok ${symClass(sym)}">${sym}</span>`).join('');

    const gammaBtns = document.getElementById('st2-gamma-btns');
    if (gammaBtns) {
        gammaBtns.innerHTML = sp.gammaOpts.map(opt => `
            <button type="button" class="opt-pill ${appState.st2GammaKey === opt.key ? 'active' : ''}" data-g="${opt.key}" onclick="selectSt2Gamma('${opt.key}')">
                γ = ${opt.key}
            </button>
        `).join('');
    }

    const { out: l2Arr, count: repCnt } = applyGammaReplace(sp.l1, appState.st2GammaKey);
    const l2LenEl = document.getElementById('st2-l2-len');
    const l2DictEl = document.getElementById('st2-l2-dict');
    const l2TokEl = document.getElementById('st2-l2-tokens');
    const noteEl = document.getElementById('st2-gamma-note');

    if (l2LenEl) l2LenEl.textContent = `${l2Arr.length} 文字（γ置換 ${repCnt}回）`;
    if (l2DictEl) l2DictEl.textContent = `辞書②：α=${sp.alpha}, β=${sp.beta}, γ=${appState.st2GammaKey}`;
    if (l2TokEl) l2TokEl.innerHTML = l2Arr.map(sym => `<span class="tok ${symClass(sym)}">${sym}</span>`).join('');

    const activeOpt = sp.gammaOpts.find(o => o.key === appState.st2GammaKey);
    if (noteEl && activeOpt) noteEl.textContent = activeOpt.note;

    const pct = Math.round((l2Arr.length / origTotalLen) * 100);
    const ratioTxt = document.getElementById('st2-ratio-txt');
    const ratioFill = document.getElementById('st2-ratio-fill');
    const dictCost = document.getElementById('st2-dict-cost');
    const dictChars = sp.alpha.length + sp.beta.length + appState.st2GammaKey.length;
    if (ratioTxt) ratioTxt.textContent = `${origTotalLen}文字 ➔ 本文 ${l2Arr.length}文字（本文圧縮率 ${pct}%）`;
    if (ratioFill) ratioFill.style.width = `${Math.min(100, pct)}%`;
    if (dictCost) dictCost.textContent = `📖 辞書データ（${dictChars}文字）を含めても合計 ${l2Arr.length + dictChars}文字！（配列が長くなるほど辞書コストは気にならなくなるぞ！）`;
    if (appState.screen === 'play' && appState.stage === 2) {
        updateBubbleHud(`${pct}% (SAVED!)`, undefined, undefined, Math.max(20, 100 - pct));
    }

    if (appState.st2Mode === 'craft') renderSt2Craft();
}

function mountSt2Orders() {
    LegoUI.mountReverseOrder({
        containerId: 'st2-reverse-order',
        soundEngine: sound,
        onAllClear: () => triggerBubbleChain(400, '階層圧縮 全標本コンプリート！', 'gold'),
        orders: [
            {
                prompt: '【標本B（15文字）】を選び、最終本文がたった3文字「γ β γ」になる γ を選ぶんだが！',
                targetLabel: '標本B ➔ γβγ (3文字)',
                hint: '標本Bボタンを押し、左右に2回出てくる「γ = αα」を選ぶんだぞ！',
                check: () => {
                    if (appState.st2SpecIdx !== 1) return false;
                    const { out } = applyGammaReplace(ST2_SPECIMENS[1].l1, appState.st2GammaKey);
                    const ok = out.join('') === 'γβγ';
                    if (ok) triggerBubbleChain(220, 'γβγ 圧縮率20%達成！', 'lime');
                    return ok;
                }
            },
            {
                prompt: '2026追試ウ型！【標本A（27文字）】を選び、最終本文「α α α γ γ γ」を作るんだが！',
                targetLabel: '標本A ➔ αααγγγ (6文字)',
                hint: '標本Aボタンを押し、後ろの [βα]×3 をまとめる「γ = βα」を選ぶぞ！',
                check: () => {
                    if (appState.st2SpecIdx !== 0) return false;
                    const { out } = applyGammaReplace(ST2_SPECIMENS[0].l1, appState.st2GammaKey);
                    const ok = out.join('') === 'αααγγγ';
                    if (ok) triggerBubbleChain(240, '2026追試ウ型 圧縮成功！', 'cyan');
                    return ok;
                }
            },
            {
                prompt: 'ラスト圧縮！【標本C（24文字）】を選び、最強の4文字「γ γ γ γ」を完成させるんだぞ！',
                targetLabel: '標本C ➔ γγγγ (4文字)',
                hint: '標本Cボタンを押し、「γ = αβ」を割り当てるんだが！',
                check: () => {
                    if (appState.st2SpecIdx !== 2) return false;
                    const { out } = applyGammaReplace(ST2_SPECIMENS[2].l1, appState.st2GammaKey);
                    const ok = out.join('') === 'γγγγ';
                    if (ok) triggerBubbleChain(280, 'γγγγ 究極17%圧縮！', 'gold');
                    return ok;
                }
            }
        ]
    });
}

// ============================================================================
// 5. STAGE 3: 逆算パズル ＋ 案② 3秒方程式ナビ＆自力構築モード
// ============================================================================
const ST3_PUZZLES = [
    {
        target: ['α', 'α', 'α', 'β', 'α', 'β', 'α', 'β', 'α'],
        compressed: ['α', 'α', 'γ', 'β', 'γ'],
        cands: ['αα', 'αβ', 'βα', 'αβα', 'βαβ', 'ααβ'],
        ans: 'αβα',
        exp: '🎉 <strong>2026追試「問2エ」完全撃破ペン！</strong> 先頭の「αα」を除いた残り7文字 <code>αβα β αβα</code> の真ん中 <code>β</code> の両側が <strong><code>αβα</code></strong> でピタッと一致するペン！'
    },
    {
        target: ['β', 'α', 'α', 'β', 'α', 'β', 'α', 'α'],
        compressed: ['γ', 'β', 'α', 'γ'],
        cands: ['βα', 'αα', 'βαα', 'αβα', 'ααβ', 'ββα'],
        ans: 'βαα',
        exp: '🎉 <strong>名探偵ペン！</strong> 全体の8文字から真ん中の「βα（2文字）」を引くと残り6文字 ➔ γは3文字ずつ！先頭と末尾の3文字がどちらも <strong><code>βαα</code></strong> だ！'
    },
    {
        target: ['α', 'β', 'α', 'β', 'α', 'β', 'α', 'α'],
        compressed: ['γ', 'γ', 'γ', 'α', 'α'],
        cands: ['αβ', 'βα', 'αα', 'αβα', 'βαβ', 'ββ'],
        ans: 'αβ',
        exp: '🎉 <strong>瞬殺ペン！</strong> 末尾の「αα」を除いた先頭6文字が γ3個分 ➔ 6 ÷ 3 = 2文字ずつ区切ると <strong><code>αβ</code></strong> が3連続してるペン！'
    },
    {
        target: ['α', 'α', 'β', 'α', 'β', 'α', 'α', 'β'],
        compressed: ['γ', 'α', 'β', 'γ'],
        cands: ['αα', 'αβ', 'αβα', 'ααβ', 'βαα', 'βαβ'],
        ans: 'ααβ',
        exp: '🏆 <strong>全問マスター水準ペン！</strong> 先頭3文字 <code>ααβ</code> と末尾3文字 <code>ααβ</code> が同じで、間に <code>αβ</code> が挟まる構造！文字数方程式が最強だ！'
    }
];

function selectSt3Puzzle(idx) {
    sound.playClick();
    appState.st3PuzzleIdx = idx;
    appState.st3PickedCand = null;
    appState.st3ManualArr = [];
    document.querySelectorAll('#st3-case-tabs .sub-tab').forEach((b, i) => {
        b.classList.toggle('active', i === idx);
    });
    renderStage3();
}

function setSt3InputMode(mode) {
    sound.playClick();
    appState.st3InputMode = mode;
    document.querySelectorAll('#st3-input-mode-tabs .sub-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.inmode === mode);
    });
    const pc = document.getElementById('st3-pane-choice');
    const pm = document.getElementById('st3-pane-manual');
    if (pc) pc.style.display = mode === 'choice' ? 'block' : 'none';
    if (pm) pm.style.display = mode === 'manual' ? 'block' : 'none';
    renderSt3ManualPreview();
}

function toggleSt3Equation() {
    sound.playClick();
    appState.st3ShowEq = !appState.st3ShowEq;
    renderSt3Equation();
}

function renderSt3Equation() {
    const body = document.getElementById('st3-eq-body');
    const btn = document.getElementById('st3-eq-toggle');
    if (!body) return;
    if (btn) {
        btn.textContent = appState.st3ShowEq
            ? '📐 文字数方程式ナビを閉じる'
            : '📐 3秒で解く「文字数方程式ナビ」を表示する';
    }
    body.style.display = appState.st3ShowEq ? 'block' : 'none';
    if (!appState.st3ShowEq) return;

    const pz = ST3_PUZZLES[appState.st3PuzzleIdx];
    const totalLen = pz.target.length;
    const gammaCount = pz.compressed.filter(s => s === 'γ').length;
    const fixedCount = pz.compressed.length - gammaCount;
    const remain = totalLen - fixedCount;
    const perGamma = remain / gammaCount;
    body.innerHTML = `
        ① 元の長さ ＝ <strong>${totalLen}文字</strong> ／ 圧縮結果のうち γ以外の固定文字 ＝ <strong>${fixedCount}文字</strong><br>
        ② γ 合計分 ＝ ${totalLen} − ${fixedCount} ＝ <strong>${remain}文字</strong>（γは <strong>${gammaCount}個</strong> 登場！）<br>
        ③ よって <strong>γ 1個の長さ ＝ ${remain} ÷ ${gammaCount} ＝ <span class="text-lime">必ず ${perGamma}文字</span>！</strong><br>
        ➔ ${perGamma}文字の候補だけに一瞬で絞り込めるペン！
    `;
}

function appendSt3Manual(sym) {
    if (appState.st3ManualArr.length >= 5) return;
    sound.playLightOn();
    appState.st3ManualArr.push(sym);
    renderSt3ManualPreview();
}

function popSt3Manual() {
    sound.playClick();
    appState.st3ManualArr.pop();
    renderSt3ManualPreview();
}

function clearSt3Manual() {
    sound.playClick();
    appState.st3ManualArr = [];
    renderSt3ManualPreview();
}

function renderSt3ManualPreview() {
    const el = document.getElementById('st3-manual-str');
    if (el) el.textContent = appState.st3ManualArr.length ? appState.st3ManualArr.join(' ') : '（未入力）';
}

function submitSt3Manual() {
    if (appState.st3ManualArr.length === 0) {
        sound.playHarisen();
        return;
    }
    testSt3Candidate(appState.st3ManualArr.join(''));
}

function testSt3Candidate(cand) {
    appState.st3PickedCand = cand;
    const pz = ST3_PUZZLES[appState.st3PuzzleIdx];
    if (cand === pz.ans) {
        triggerBubbleChain(280, `γ = ${cand} 逆算完全一致！`, 'lime');
    } else {
        sound.playHarisen();
        resetBubbleChain('文字数方程式で γ の長さを絞るペン！');
    }
    renderStage3();
}

function renderStage3() {
    const pz = ST3_PUZZLES[appState.st3PuzzleIdx];
    const tLen = document.getElementById('st3-target-len');
    const tRow = document.getElementById('st3-target-row');
    const cStr = document.getElementById('st3-comp-str');
    const cRow = document.getElementById('st3-comp-row');
    const expRow = document.getElementById('st3-expanded-row');
    const mPill = document.getElementById('st3-match-pill');
    const cGrid = document.getElementById('st3-cand-grid');
    const fb = document.getElementById('st3-feedback');

    if (tLen) tLen.textContent = `${pz.target.length} 文字`;
    if (tRow) tRow.innerHTML = pz.target.map(s => `<span class="tok ${symClass(s)}">${s}</span>`).join('');
    if (cStr) cStr.textContent = pz.compressed.join(' ');
    if (cRow) cRow.innerHTML = pz.compressed.map(s => `<span class="tok ${symClass(s)}">${s}</span>`).join('');

    if (cGrid) {
        cGrid.innerHTML = pz.cands.map(c => {
            let cls = 'cand-btn';
            if (appState.st3PickedCand === c) cls += (c === pz.ans ? ' ok' : ' ng');
            return `<button type="button" class="${cls}" data-cand="${c}" onclick="testSt3Candidate('${c}')">γ = ${c}</button>`;
        }).join('');
    }

    renderSt3Equation();
    renderSt3ManualPreview();

    if (!appState.st3PickedCand) {
        if (expRow) expRow.innerHTML = '<span style="color:#93B8C4; font-size:0.84rem;">右の候補を選ぶ（または自力構築する）と、ここに展開照合が表示されるペン！</span>';
        if (mPill) { mPill.textContent = '候補を選択してください'; mPill.className = 'status-pill warn'; }
        if (fb) {
            fb.className = 'verdict-card neutral';
            fb.textContent = '💡 コツ：左下の「📐 3秒方程式ナビ」で γ の文字数を確定させてから展開照合すると一発だペン！';
        }
        return;
    }

    const expanded = [];
    pz.compressed.forEach(sym => {
        if (sym === 'γ') [...appState.st3PickedCand].forEach(ch => expanded.push(ch));
        else expanded.push(sym);
    });

    const isExact = expanded.join('') === pz.target.join('');
    if (expRow) {
        expRow.innerHTML = expanded.map((ch, i) => {
            const ok = i < pz.target.length && pz.target[i] === ch;
            return `<span class="tok ${ok ? 'match-ok' : 'match-ng'}">${ch}</span>`;
        }).join('');
    }

    if (mPill) {
        mPill.textContent = isExact ? '✅ 100%完全一致！' : `❌ 不一致（展開 ${expanded.length}文字 vs 目標 ${pz.target.length}文字）`;
        mPill.className = 'status-pill ' + (isExact ? 'ok' : 'warn');
    }

    if (fb) {
        if (isExact) {
            fb.className = 'verdict-card ok';
            fb.innerHTML = pz.exp;
        } else {
            fb.className = 'verdict-card ng';
            fb.innerHTML = `❌ <code>γ = ${appState.st3PickedCand}</code> を展開すると <code>${expanded.join('')}</code>（${expanded.length}文字）になり、元の配列（${pz.target.length}文字）とズレたペン！赤い箇所をチェックするペン！`;
        }
    }
}

// ============================================================================
// 6. STAGE 4: 徹夜ハムスター ＋ 案③ SVG階層展開ツリー＆循環辞書暴走
// ============================================================================
const ST4_STEPS = [
    {
        tokens: ['δ', 'δ'],
        activeRule: -1,
        note: '📦 <strong>Step 0（最終圧縮状態：たった2文字！）</strong>：3段階の入れ子辞書で18文字のゲノムが「δ δ」の2文字に縮まっているチュ！'
    },
    {
        tokens: ['γ', 'β', 'γ', 'β'],
        activeRule: 0,
        note: '🔓 <strong>Step 1（辞書① <code>δ = γβ</code> を展開！）</strong>：ツリーの2段目が光って δ ➔ γβ に広がり、4文字になったチュ！'
    },
    {
        tokens: ['α', 'α', 'β', 'α', 'α', 'β'],
        activeRule: 1,
        note: '🔓 <strong>Step 2（辞書② <code>γ = αα</code> を展開！）</strong>：ツリーの3段目が光って γ ➔ αα に戻ったチュ！ラスト1回で元の塩基配列になるチュ！'
    },
    {
        tokens: ['ATG', 'ATG', 'CCA', 'ATG', 'ATG', 'CCA'],
        activeRule: 2,
        note: '🎉 <strong>Step 3（辞書③ <code>α=ATG, β=CCA</code> を展開完了！）</strong>：元の18文字ゲノムに<strong>100%完全復元（可逆圧縮）</strong>できたチュ！'
    }
];

const ST4_DICT_TEXTS = [
    'ルール①：δ ＝ γ β',
    'ルール②：γ ＝ α α',
    'ルール③：α ＝ A T G ／ β ＝ C C A'
];

function renderSt4SvgTree(step, trashed) {
    const wrap = document.getElementById('st4-svg-tree');
    if (!wrap) return;
    if (trashed) {
        wrap.innerHTML = `<svg viewBox="0 0 460 155"><text x="230" y="82" text-anchor="middle" fill="#FF5E7E" font-size="16" font-weight="900">🚨 辞書消失のため展開ツリー構築不能！</text></svg>`;
        return;
    }

    const cOn1 = step >= 1 ? '#A3FF12' : '#264653';
    const cOn2 = step >= 2 ? '#22E5FF' : '#264653';
    const cOn3 = step >= 3 ? '#FFE047' : '#264653';

    const node = (x, y, txt, active, fillCol) => `
        <rect x="${x - 28}" y="${y - 14}" width="56" height="28" rx="7"
              fill="${active ? fillCol : '#0B2028'}"
              stroke="${active ? '#FFFFFF' : '#2C4E5C'}" stroke-width="1.8" />
        <text x="${x}" y="${y + 5}" text-anchor="middle" fill="${active ? '#05141A' : '#648594'}"
              font-family="JetBrains Mono, monospace" font-size="13" font-weight="900">${txt}</text>
    `;

    wrap.innerHTML = `
        <svg viewBox="0 0 460 158" aria-label="階層辞書展開ツリー">
            <!-- 枝 Step 1 (δ -> γ, β) -->
            <line x1="230" y1="28" x2="145" y2="62" stroke="${cOn1}" stroke-width="${step >= 1 ? 3 : 1.5}" />
            <line x1="230" y1="28" x2="345" y2="62" stroke="${cOn1}" stroke-width="${step >= 1 ? 3 : 1.5}" />
            <!-- 枝 Step 2 (γ -> α, α) -->
            <line x1="145" y1="76" x2="85" y2="104" stroke="${cOn2}" stroke-width="${step >= 2 ? 3 : 1.5}" />
            <line x1="145" y1="76" x2="205" y2="104" stroke="${cOn2}" stroke-width="${step >= 2 ? 3 : 1.5}" />
            <!-- 枝 Step 3 (α -> ATG, α -> ATG, β -> CCA) -->
            <line x1="85" y1="118" x2="85" y2="134" stroke="${cOn3}" stroke-width="${step >= 3 ? 3 : 1.5}" />
            <line x1="205" y1="118" x2="205" y2="134" stroke="${cOn3}" stroke-width="${step >= 3 ? 3 : 1.5}" />
            <line x1="345" y1="76" x2="345" y2="134" stroke="${cOn3}" stroke-width="${step >= 3 ? 3 : 1.5}" />

            ${node(230, 18, 'δ', true, '#C084FC')}
            ${node(145, 66, 'γ', step >= 1, '#A3FF12')}
            ${node(345, 66, 'β', step >= 1, '#FF5E7E')}
            ${node(85, 108, 'α', step >= 2, '#22E5FF')}
            ${node(205, 108, 'α', step >= 2, '#22E5FF')}
            ${node(85, 144, 'ATG', step >= 3, '#FFE047')}
            ${node(205, 144, 'ATG', step >= 3, '#FFE047')}
            ${node(345, 144, 'CCA', step >= 3, '#FFE047')}
        </svg>
    `;
}

function stopSt4CycleDemo() {
    if (appState.st4LoopTimer) {
        clearInterval(appState.st4LoopTimer);
        appState.st4LoopTimer = null;
    }
}

function runSt4CycleDemo() {
    stopSt4CycleDemo();
    sound.playAlert();
    const logEl = document.getElementById('st4-loop-log');
    if (!logEl) return;
    let step = 0;
    const seq = ['α'];
    logEl.style.color = '#FF9EB1';
    logEl.textContent = '展開開始：α ...';

    appState.st4LoopTimer = setInterval(() => {
        step++;
        seq.push(step % 2 === 1 ? 'β' : 'α');
        if (step >= 10) {
            stopSt4CycleDemo();
            sound.playHarisen();
            logEl.innerHTML = `${seq.join(' ➔ ')} ➔ …<br><strong>🚨 無限ループ検知で緊急停止チュ！</strong> α⇔β のように循環参照する辞書は永遠に塩基へ戻せないチュ！辞書は必ず「上位➔下位」の一方通行にする鉄則チュ！`;
        } else {
            logEl.textContent = `${seq.join(' ➔ ')} ...（暴走中！）`;
        }
    }, 90);
}

function stepSt4Decompress(dir) {
    if (appState.st4Trashed) { sound.playAlert(); return; }
    const next = Math.max(0, Math.min(ST4_STEPS.length - 1, appState.st4Step + dir));
    if (next !== appState.st4Step) {
        sound.playLightOn();
        appState.st4Step = next;
        renderStage4();
    }
}

function toggleSt4TrashDict() {
    appState.st4Trashed = !appState.st4Trashed;
    if (appState.st4Trashed) { sound.playAlert(); appState.st4Step = 0; }
    else { sound.playSuccess(); }
    renderStage4();
}

function renderStage4() {
    const dataEl = document.getElementById('st4-data-display');
    const pillEl = document.getElementById('st4-step-pill');
    const expEl = document.getElementById('st4-explain-box');
    const prevBtn = document.getElementById('st4-btn-prev');
    const nextBtn = document.getElementById('st4-btn-next');
    const vault = document.getElementById('st4-dict-vault');
    const dStatus = document.getElementById('st4-dict-status');
    const dLines = document.getElementById('st4-dict-lines');
    const trashBtn = document.getElementById('st4-btn-trash');

    renderSt4SvgTree(appState.st4Step, appState.st4Trashed);

    if (appState.st4Trashed) {
        if (dataEl) dataEl.innerHTML = '<span class="tok lost">δ (??? 解凍不能！)</span><span class="tok lost">δ (??? 解凍不能！)</span>';
        if (pillEl) { pillEl.textContent = '🚨 エラー：辞書紛失で解凍不能！'; pillEl.className = 'status-pill warn'; }
        if (expEl) expEl.innerHTML = '😱 <strong>大惨事チュ！！</strong> 変換辞書を捨ててしまったため、<code>δ δ</code> が元々どんなDNA文字列だったか<strong>永遠に復元できなくなった</strong>チュ！可逆圧縮では必ず【圧縮本文＋変換辞書】をセット保存する鉄則チュ！';
        if (prevBtn) prevBtn.disabled = true;
        if (nextBtn) nextBtn.disabled = true;
        if (vault) vault.classList.add('trashed');
        if (dStatus) { dStatus.textContent = '🗑️ ゴミ箱に消滅！'; dStatus.className = 'status-pill warn'; }
        if (dLines) dLines.innerHTML = '<div class="dict-line-item" style="color:#FF9EB1;">（データなし：辞書ファイルが見つかりません！）</div>';
        if (trashBtn) trashBtn.textContent = '♻️ ゴミ箱から変換辞書を救出する！';
        return;
    }

    const st = ST4_STEPS[appState.st4Step];
    const totalChars = st.tokens.join('').length;
    if (dataEl) dataEl.innerHTML = st.tokens.map(t => `<span class="tok ${symClass(t)}">${t}</span>`).join('');
    if (pillEl) { pillEl.textContent = `Step ${appState.st4Step} / 3（現在 ${totalChars} 文字）`; pillEl.className = 'status-pill ok'; }
    if (expEl) expEl.innerHTML = st.note;
    if (prevBtn) prevBtn.disabled = appState.st4Step === 0;
    if (nextBtn) nextBtn.disabled = appState.st4Step === ST4_STEPS.length - 1;
    if (vault) vault.classList.remove('trashed');
    if (dStatus) { dStatus.textContent = '✅ 安全に保管中'; dStatus.className = 'status-pill ok'; }
    if (dLines) {
        dLines.innerHTML = ST4_DICT_TEXTS.map((txt, i) =>
            `<div class="dict-line-item ${i === st.activeRule ? 'active-rule' : ''}">${txt}</div>`
        ).join('');
    }
    if (trashBtn) trashBtn.textContent = '🗑️ 寝ぼけて変換辞書をゴミ箱に捨てる！';
}

// ============================================================================
// 7. STAGE 5: サウナブロッコリー ＋ 案④ ハフマン参戦＆圧縮率計算ドリル
// ============================================================================
const ST5_QUIZZES = [
    {
        q: 'Q1. 「AAAAAAAAAATTTTTTTTTT」のように同じ文字が長く連続するデータに最も向いている圧縮方式は？',
        opts: ['ランレングス圧縮（RLE）', '非可逆圧縮（MP3・JPEG方式）', 'どの方式でも必ず2倍以上に膨張する'],
        ans: 0,
        okMsg: '🥦 正解だブロ！同じ1文字の連続は A10T10 のようにランレングス圧縮が最強に効くぞ！'
    },
    {
        q: 'Q2. 「Aが80%、残りのT・G・Cが数%ずつ」のように文字の出現頻度に強い偏りがあるとき最強なのは？',
        opts: ['固定長符号（全文字に同じビット数を均等に割り当てる）', 'ハフマン符号（頻出文字に短い符号を割り当てる）', 'ランレングス圧縮（すべての文字の後ろに1を付ける）'],
        ans: 1,
        okMsg: '🥦 完璧だブロ！頻出文字に短い符号、レア文字に長い符号を割り当てるハフマン符号が最小ビット数を叩き出すんだブロ！'
    },
    {
        q: 'Q3. 「ATGATGATGATG」のように複数文字の塊が繰り返すゲノムでRLEが負けて圧勝する方式は？',
        opts: ['辞書式パターン圧縮（記号置換）', 'ランレングス圧縮（同じ文字の連続回数）', '非可逆圧縮（人間の感覚で間引く方式）'],
        ans: 0,
        okMsg: '🏆 全3問完全制覇だブロ！連続＝RLE、塊反復＝辞書式、頻度偏り＝ハフマン！3大可逆圧縮を完全マスターだブロ！'
    }
];

const ST5_RATE_DRILLS = [
    {
        prompt: '🥦 <strong>ドリル①（基本公式）：</strong>元のデータ量 <strong>200 MB</strong> のファイルを可逆圧縮したところ、<strong>50 MB</strong> になった。このときの「圧縮率（％）」はどれ？',
        opts: ['25 %', '75 %', '400 %'],
        ans: 0,
        expByOpt: [
            '🎉 正解ブロ！<code>50 ÷ 200 × 100 = 25%</code> だ！次いくブロ！',
            '❌ それは「削減率（減った割合 150÷200）」だブロ！圧縮率は「残った割合（圧縮後÷圧縮前）」だブロ！',
            '❌ 分母と分子が逆だブロ！<code>200 ÷ 50</code> ではなく <strong><code>圧縮後(50) ÷ 圧縮前(200)</code></strong> だブロ！'
        ]
    },
    {
        prompt: '🥦 <strong>ドリル②（文字数バージョン）：</strong>元のゲノム <strong>80文字</strong> を辞書式圧縮して <strong>20文字</strong> にしたとき、本文の「圧縮率（％）」はどれ？',
        opts: ['20 %', '25 %', '80 %'],
        ans: 1,
        expByOpt: [
            '❌ 圧縮後の「20文字」をそのまま％にしちゃダメだブロ！<code>20 ÷ 80 × 100</code> を計算するブロ！',
            '🎉 お見事ブロ！<code>20 ÷ 80 × 100 = 25%</code> だ！ラストは言い換えトラップだブロ！',
            '❌ 元が80文字だからって80%じゃないブロ！<code>20 ÷ 80 × 100</code> だブロ！'
        ]
    },
    {
        prompt: '🥦 <strong>ドリル③（定期テスト超頻出の言い換え罠！）：</strong>あるファイルを圧縮したら、データ量が<strong>「60% 削減された」</strong>。このときの「圧縮率（％）」はどれ？',
        opts: ['40 %', '60 %', '160 %'],
        ans: 0,
        expByOpt: [
            '🏆 全3問パーフェクトだブロ！60%減って残ったのは <code>100 − 60 = 40%</code>！これで圧縮率の引っかけは二度と引っかからないブロ！',
            '❌ 引っかかったブロ！「60%削減」は減った分！圧縮率は<strong>残った分（100% − 60% = 40%）</strong>だブロ！',
            '❌ 減ったのに100%超えるわけないブロ！100%から60%を引くんだブロ！'
        ]
    }
];

function runRleCompress(str) {
    if (!str) return '';
    let out = '';
    let i = 0;
    while (i < str.length) {
        const ch = str[i];
        let cnt = 1;
        while (i + cnt < str.length && str[i + cnt] === ch) cnt++;
        out += `${ch}${cnt}`;
        i += cnt;
    }
    return out;
}

function runDictCompress(str) {
    if (!str) return { body: '', dict: [], totalCost: 0 };
    let cur = str;
    const dict = [];
    const syms = ['α', 'β'];

    for (const sym of syms) {
        let bestPat = null;
        let bestSave = 0;
        for (let len = 2; len <= 4; len++) {
            const seen = new Set();
            for (let i = 0; i <= cur.length - len; i++) {
                const pat = cur.slice(i, i + len);
                if (seen.has(pat)) continue;
                seen.add(pat);
                let cnt = 0;
                let pos = 0;
                while (true) {
                    const idx = cur.indexOf(pat, pos);
                    if (idx === -1) break;
                    cnt++;
                    pos = idx + len;
                }
                const saved = cnt * (len - 1) - (len + 1);
                if (cnt >= 2 && saved > bestSave) {
                    bestSave = saved;
                    bestPat = pat;
                }
            }
        }
        if (!bestPat) break;
        cur = cur.split(bestPat).join(sym);
        dict.push(`${sym}=${bestPat}`);
    }

    const dictLen = dict.reduce((acc, d) => acc + d.length - 1, 0);
    return { body: cur, dict, totalCost: cur.length + dictLen };
}

// 案④：本物のハフマン木アルゴリズム（出現頻度ベースの最適接頭符号）
function runHuffmanCompress(str) {
    if (!str) return { codes: {}, totalBits: 0, fixedBits: 0, ratio: 100 };
    const freq = {};
    for (const ch of str) freq[ch] = (freq[ch] || 0) + 1;
    const nodes = Object.entries(freq).map(([ch, f]) => ({ ch, f, left: null, right: null }));

    const codes = {};
    if (nodes.length === 1) {
        codes[nodes[0].ch] = '0';
    } else {
        while (nodes.length > 1) {
            nodes.sort((a, b) => a.f - b.f);
            const left = nodes.shift();
            const right = nodes.shift();
            nodes.push({ ch: null, f: left.f + right.f, left, right });
        }
        const walk = (node, prefix) => {
            if (!node) return;
            if (node.ch !== null) {
                codes[node.ch] = prefix || '0';
                return;
            }
            walk(node.left, prefix + '0');
            walk(node.right, prefix + '1');
        };
        walk(nodes[0], '');
    }

    let totalBits = 0;
    for (const ch of str) totalBits += codes[ch].length;
    const fixedBits = str.length * 2; // 4塩基2bit固定長基準
    const ratio = Math.round((totalBits / fixedBits) * 100);
    return { codes, totalBits, fixedBits, ratio };
}

function setSt5Mode(mode) {
    sound.playClick();
    appState.st5Mode = mode;
    document.querySelectorAll('#st5-mode-tabs .sub-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.st5mode === mode);
    });
    const pa = document.getElementById('st5-pane-arena');
    const pr = document.getElementById('st5-pane-rate');
    if (pa) pa.style.display = mode === 'arena' ? 'block' : 'none';
    if (pr) pr.style.display = mode === 'rate' ? 'block' : 'none';
    if (mode === 'rate') renderSt5RateDrill();
}

function setSt5Input(val, presetKey) {
    sound.playClick();
    appState.st5Input = val;
    const inp = document.getElementById('st5-dna-input');
    if (inp) inp.value = val;
    document.querySelectorAll('#st5-preset-btns .opt-pill').forEach(b => {
        b.classList.toggle('active', b.dataset.p === presetKey);
    });
    renderStage5Arena();
}

function onSt5InputChange() {
    const inp = document.getElementById('st5-dna-input');
    if (!inp) return;
    const clean = inp.value.toUpperCase().replace(/[^ATGC]/g, '');
    appState.st5Input = clean || 'A';
    renderStage5Arena();
}

function renderStage5Arena() {
    const src = appState.st5Input;
    const n = src.length;
    const rleOut = runRleCompress(src);
    const dictRes = runDictCompress(src);
    const huffRes = runHuffmanCompress(src);

    const rleRatio = Math.round((rleOut.length / n) * 100);
    const dictBodyRatio = Math.round((dictRes.body.length / n) * 100);
    const dictTotRatio = Math.round((dictRes.totalCost / n) * 100);

    const rleCard = document.getElementById('st5-card-rle');
    const dictCard = document.getElementById('st5-card-dict');
    const huffCard = document.getElementById('st5-card-huff');
    const rleBadge = document.getElementById('st5-rle-badge');
    const dictBadge = document.getElementById('st5-dict-badge');
    const huffBadge = document.getElementById('st5-huff-badge');
    const rleOutEl = document.getElementById('st5-rle-out');
    const dictOutEl = document.getElementById('st5-dict-out');
    const huffOutEl = document.getElementById('st5-huff-out');
    const rleStat = document.getElementById('st5-rle-stats');
    const dictStat = document.getElementById('st5-dict-stats');
    const huffStat = document.getElementById('st5-huff-stats');
    const verdict = document.getElementById('st5-verdict-note');

    if (rleOutEl) rleOutEl.textContent = rleOut;
    if (rleStat) rleStat.textContent = `元 ${n}文字 ➔ ${rleOut.length}文字（${rleRatio}%）`;

    if (dictOutEl) {
        dictOutEl.textContent = dictRes.dict.length > 0
            ? `${dictRes.body} [${dictRes.dict.join(', ')}]`
            : `${dictRes.body}（反復なし・圧縮不可）`;
    }
    if (dictStat) {
        dictStat.textContent = dictRes.dict.length > 0
            ? `本文 ${dictRes.body.length}文字(${dictBodyRatio}%) ／ 辞書込 ${dictRes.totalCost}文字(${dictTotRatio}%)`
            : `元 ${n}文字 ➔ 圧縮できず（100%）`;
    }

    const codeTableStr = Object.entries(huffRes.codes)
        .sort((a, b) => a[1].length - b[1].length)
        .map(([k, v]) => `${k}:${v}`)
        .join(' / ');
    if (huffOutEl) huffOutEl.textContent = `符号表：${codeTableStr}`;
    if (huffStat) huffStat.textContent = `2bit固定 ${huffRes.fixedBits}bit ➔ ${huffRes.totalBits}bit（${huffRes.ratio}%）`;

    // 勝者判定
    const minScore = Math.min(rleRatio, dictTotRatio, huffRes.ratio);
    const rleWins = rleRatio === minScore && rleRatio < 95;
    const dictWins = !rleWins && dictTotRatio === minScore && dictTotRatio < 95;
    const huffWins = !rleWins && !dictWins && huffRes.ratio === minScore && huffRes.ratio < 95;

    if (rleCard) rleCard.classList.toggle('winner', rleWins);
    if (dictCard) dictCard.classList.toggle('winner', dictWins);
    if (huffCard) huffCard.classList.toggle('winner', huffWins);

    if (rleBadge) {
        if (rleWins) { rleBadge.textContent = '🏆 圧勝！'; rleBadge.className = 'status-pill ok'; }
        else if (rleOut.length > n) { rleBadge.textContent = '💥 逆に膨張！'; rleBadge.className = 'status-pill warn'; }
        else { rleBadge.textContent = '健闘'; rleBadge.className = 'status-pill warn'; }
    }
    if (dictBadge) {
        if (dictWins) { dictBadge.textContent = '🏆 圧勝！'; dictBadge.className = 'status-pill ok'; }
        else if (dictRes.dict.length === 0) { dictBadge.textContent = '圧縮限界'; dictBadge.className = 'status-pill warn'; }
        else { dictBadge.textContent = '健闘'; dictBadge.className = 'status-pill ok'; }
    }
    if (huffBadge) {
        if (huffWins) { huffBadge.textContent = '🏆 ビット最小！'; huffBadge.className = 'status-pill ok'; }
        else if (huffRes.ratio < 90) { huffBadge.textContent = '有効圧縮'; huffBadge.className = 'status-pill ok'; }
        else { huffBadge.textContent = '均等(効果薄)'; huffBadge.className = 'status-pill warn'; }
    }

    if (verdict) {
        if (rleWins) {
            verdict.innerHTML = '🔥 <strong>ランレングス圧縮（RLE）の圧勝ブロ！</strong> 同じ1文字が長く連続する配列ではRLEがダントツの効率だ！';
            if (appState.screen === 'play' && appState.stage === 5) updateBubbleHud(`RLE ${rleRatio}%`, undefined, undefined, Math.max(20, 100 - rleRatio));
        } else if (dictWins) {
            verdict.innerHTML = '🧬 <strong>辞書式パターン圧縮の圧勝ブロ！</strong> <code>ATGATG...</code> のような「塊の反復」ではRLEが逆に膨張するけど、2026追試の辞書式なら劇的に圧縮できるんだブロ！';
            if (appState.screen === 'play' && appState.stage === 5) updateBubbleHud(`DICT ${dictTotRatio}%`, undefined, undefined, Math.max(20, 100 - dictTotRatio));
        } else if (huffWins) {
            verdict.innerHTML = `🌲 <strong>ハフマン符号の圧勝ブロ！</strong> 頻出文字に <strong>たった1bitの超短い符号</strong> を割り当てる可変長符号だから、2bit固定長（${huffRes.fixedBits}bit）をぶっちぎる <strong>${huffRes.totalBits}bit</strong> まで縮んだぞ！`;
            if (appState.screen === 'play' && appState.stage === 5) updateBubbleHud(`HUFF ${huffRes.ratio}%`, undefined, undefined, Math.max(20, 100 - huffRes.ratio));
        } else {
            verdict.innerHTML = '🤯 <strong>これが圧縮の限界だブロ！</strong> 連続も塊反復も頻度の偏りもないランダム配列は、3大可逆圧縮どれを使ってもほとんど縮まらないんだブロ！';
            if (appState.screen === 'play' && appState.stage === 5) updateBubbleHud('LIMIT 100%', undefined, undefined, 10);
        }
    }
}

function renderStage5Quiz() {
    const q = ST5_QUIZZES[appState.st5QuizIdx];
    const prog = document.getElementById('st5-quiz-prog');
    const qEl = document.getElementById('st5-quiz-q');
    const opts = document.getElementById('st5-quiz-opts');
    if (prog) prog.textContent = `問題 ${appState.st5QuizIdx + 1} / ${ST5_QUIZZES.length}`;
    if (qEl) qEl.textContent = q.q;
    if (opts) {
        const correctTxt = q.opts[q.ans];
        const distractors = q.opts.filter((_, i) => i !== q.ans);
        for (let i = distractors.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [distractors[i], distractors[j]] = [distractors[j], distractors[i]];
        }
        const ansSlot = Math.floor(Math.random() * q.opts.length);
        appState.st5QuizAnsSlot = ansSlot;
        const shuffled = [];
        let dIdx = 0;
        for (let s = 0; s < q.opts.length; s++) {
            shuffled.push(s === ansSlot ? correctTxt : distractors[dIdx++]);
        }
        opts.innerHTML = shuffled.map((t, i) =>
            `<button type="button" class="opt-pill" onclick="answerSt5Quiz(${i})">${i + 1}. ${t}</button>`
        ).join('');
    }
}

function answerSt5Quiz(idx) {
    const q = ST5_QUIZZES[appState.st5QuizIdx];
    const fb = document.getElementById('st5-quiz-fb');
    if (idx === appState.st5QuizAnsSlot) {
        triggerBubbleChain(260, '3大圧縮バトル検定 正解！', 'lime');
        if (fb) { fb.className = 'verdict-card ok'; fb.textContent = q.okMsg; }
        appState.st5QuizIdx = (appState.st5QuizIdx + 1) % ST5_QUIZZES.length;
        renderStage5Quiz();
    } else {
        sound.playHarisen();
        resetBubbleChain('上のサンプル①〜④を切り替えて勝者を比べるブロ！');
        if (fb) { fb.className = 'verdict-card ng'; fb.textContent = '❌ 惜しいブロ！上のサンプル①〜④を切り替えて勝者を見比べてみるんだブロ！'; }
    }
}

function renderSt5RateDrill() {
    const d = ST5_RATE_DRILLS[appState.st5RateIdx];
    const prog = document.getElementById('st5-rate-prog');
    const pr = document.getElementById('st5-rate-prompt');
    const opts = document.getElementById('st5-rate-opts');
    if (prog) prog.textContent = `ドリル ${appState.st5RateIdx + 1} / ${ST5_RATE_DRILLS.length}`;
    if (pr) pr.innerHTML = d.prompt;
    if (opts) {
        const order = [0, 1, 2];
        for (let i = order.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [order[i], order[j]] = [order[j], order[i]];
        }
        appState.st5RateMap = order;
        opts.innerHTML = order.map((origIdx, dispIdx) =>
            `<button type="button" class="cand-btn" data-ropt="${dispIdx}" onclick="answerSt5RateDrill(${dispIdx})">${d.opts[origIdx]}</button>`
        ).join('');
    }
}

function answerSt5RateDrill(dispIdx) {
    const d = ST5_RATE_DRILLS[appState.st5RateIdx];
    const origIdx = appState.st5RateMap[dispIdx];
    const fb = document.getElementById('st5-rate-fb');
    if (origIdx === d.ans) {
        triggerBubbleChain(280, `圧縮率 ${d.opts[origIdx]} パーフェクト！`, 'gold');
        if (fb) { fb.className = 'verdict-card ok'; fb.innerHTML = d.expByOpt[origIdx]; }
        appState.st5RateIdx = (appState.st5RateIdx + 1) % ST5_RATE_DRILLS.length;
        renderSt5RateDrill();
    } else {
        sound.playHarisen();
        resetBubbleChain('圧縮率＝圧縮後÷圧縮前×100 だブロ！');
        if (fb) { fb.className = 'verdict-card ng'; fb.innerHTML = d.expByOpt[origIdx]; }
    }
}

function renderStage5() {
    renderStage5Arena();
    renderStage5Quiz();
    if (appState.st5Mode === 'rate') renderSt5RateDrill();
}

// ============================================================================
// 8. 案⑤：ヘッダー常設「🔬 可逆 vs 非可逆（突然変異パニック）」モーダル
// ============================================================================
function openLossyModal() {
    sound.playClick();
    const modal = document.getElementById('modal-lossy');
    if (modal) modal.classList.add('active');
    renderLossyModal();
}

function closeLossyModal() {
    sound.playClick();
    const modal = document.getElementById('modal-lossy');
    if (modal) modal.classList.remove('active');
}

function setLossyMode(mode) {
    appState.lossyMode = mode;
    if (mode === 'lossy') sound.playAlert();
    else sound.playSuccess();
    document.querySelectorAll('#lossy-mode-btns .opt-pill').forEach(b => {
        b.classList.toggle('active', b.dataset.lm === mode);
    });
    renderLossyModal();
}

function renderLossyModal() {
    const isLossy = appState.lossyMode === 'lossy';
    const gCard = document.getElementById('lossy-genome-card');
    const gBadge = document.getElementById('lossy-genome-badge');
    const gSeq = document.getElementById('lossy-genome-seq');
    const gCrea = document.getElementById('lossy-genome-creature');
    const gNote = document.getElementById('lossy-genome-note');
    const pBadge = document.getElementById('lossy-photo-badge');
    const pPrev = document.getElementById('lossy-photo-preview');
    const pNote = document.getElementById('lossy-photo-note');

    if (gCard) gCard.classList.toggle('mutated', isLossy);

    if (!isLossy) {
        if (gBadge) { gBadge.textContent = '✅ 100%完全復元'; gBadge.className = 'status-pill ok'; }
        if (gSeq) gSeq.innerHTML = 'ATG - CCA - GTT - CGA（元の配列と完全一致！）';
        if (gCrea) gCrea.innerHTML = '🐧<small>正常なチルペンギン博士が誕生！</small>';
        if (gNote) gNote.textContent = '可逆圧縮（辞書式・ZIP等）なら1文字も欠けないので、設計図・プログラム・文書に必須だペン！';

        if (pBadge) { pBadge.textContent = '無劣化（容量大）'; pBadge.className = 'status-pill ok'; }
        if (pPrev) pPrev.className = 'photo-grad-box smooth';
        if (pNote) pNote.textContent = 'すべての色階調を完全保存中（PNG等）。きれいだけどファイルサイズは大きいペン。';
    } else {
        if (gBadge) { gBadge.textContent = '🚨 致命的エラー！突然変異'; gBadge.className = 'status-pill warn'; }
        if (gSeq) gSeq.innerHTML = 'ATG - <span style="color:#FF5E7E;text-decoration:underline;">AAA</span> - GTT - <span style="color:#FF5E7E;text-decoration:underline;">AAA</span>（CとGを丸めて欠落！）';
        if (gCrea) gCrea.innerHTML = '🍌🐧🥦<small style="color:#FF9EB1;">頭からバナナとブロッコリーが生えた謎キメラに突然変異！！</small>';
        if (gNote) gNote.textContent = '😱 たった数文字が丸められただけでDNA・プログラム・文書は完全に壊れる！だから絶対に可逆圧縮を使うペン！';

        if (pBadge) { pBadge.textContent = '✅ 見た目ほぼOK（超軽量！）'; pBadge.className = 'status-pill ok'; }
        if (pPrev) pPrev.className = 'photo-grad-box banded';
        if (pNote) pNote.textContent = '🖼️ 写真(JPEG)や音(MP3)は人間の目や耳に気づかれにくい部分を間引いても鑑賞OK！だから非可逆圧縮で超軽量化できるペン！';
    }
}

// ============================================================================
// 9. LEGO Suite 全マシマシ完全体（見開き2類題＋赤ペン＋60秒検定＋カルテ＋投影＋カンペ）
// ============================================================================
const genomeSuite = LegoSuite.create({
    appId: 'ch3-genome',
    appTitle: 'ゲノム文字列圧縮と脱力バイオラボ',
    unitTitle: 'データ圧縮（可逆圧縮・ランレングス・辞書式・ハフマン）',
    shortUnit: 'データ圧縮',
    chapter: 3,
    charName: 'ボクバナナ＆チルペンギン',
    mascotSrc: './avatar_banana.jpg',
    mascotQuote: '圧縮率は「圧縮後÷圧縮前」！辞書は一緒に送る！循環参照は無限ループだペン！',
    passcode: PASSCODE,
    sound,
    getScore: () => appState.score,
    addScore: (pts, title) => triggerBubbleChain(pts, title, 'gold'),
    onMiss: (title) => resetBubbleChain(title),
    onSyncVisuals: (emoji, job) => {
        const acc = document.getElementById('genome-title-acc');
        const jp = document.getElementById('genome-title-job');
        if (acc) acc.textContent = emoji;
        if (jp) jp.textContent = `🧬 ${job} // 2026追試対応`;
    },
    jobLadder: [
        { minScore: 0, title: '時給1,100円 圧縮見習い' },
        { minScore: 1000, title: 'RLE連鎖リーダー' },
        { minScore: 2500, title: '階層辞書 副博士' },
        { minScore: 4500, title: '氷山チル名誉博士' }
    ],
    epithets: [
        '50%圧縮の連鎖アルケミスト',
        '分子分母を絶対に間違えない博士',
        '循環参照を秒殺するバイオ助手',
        '氷山でチルるハフマンマスター'
    ],
    extraHubCards: [
        { icon: '🔬', title: '可逆 vs 非可逆（突然変異実験）', desc: 'ゲノムを非可逆圧縮したらどう壊れるか体感！', onClick: () => openLossyModal() },
        { icon: '📝', title: '共通テスト厳選4問（速攻）', desc: '2026追試問2の厳選4問スピード特訓', onClick: () => examModal.open() }
    ],
    cramFormulas: [
        { head: '① 4塩基(A,T,G,C)とビット数', body: '4種類 ＝ 2² なので固定長符号では1文字あたり最小 2ビット（00,01,10,11）！' },
        { head: '② 可逆圧縮 vs 非可逆圧縮', body: 'DNA・文書・プログラム＝可逆圧縮（完全復元必須）／ 写真JPEG・音MP3＝非可逆圧縮OK' },
        { head: '③ 圧縮率の鉄板公式', body: '圧縮率(%) ＝ 圧縮後 ÷ 圧縮前 × 100（分子分母を逆にしない＆辞書込みで計算！）' },
        { head: '④ 3大可逆圧縮の得意分野', body: 'ランレングス＝連続文字 ／ 辞書式＝頻出パターン（循環NG!）／ ハフマン＝出現頻度偏り' }
    ],
    problemSets: [
        {
            shortName: '類題1（基本）：4塩基2bit・可逆圧縮・ランレングス＆圧縮率',
            badge: '基本公式＆圧縮率計算（全7空欄）',
            rescueSteps: [
                { head: '① 4種類＝2ビット', body: 'A=00, T=01, G=10, C=11<br>2² = 4通りなので<b>1文字＝2bit</b>！' },
                { head: '② ランレングス法', body: '連続する同じ文字を「文字＋回数」へ！<br>例：<code>AAAAA</code> ➔ <code>A5</code><br>※連続が無いと逆に長くなる！' },
                { head: '③ 圧縮率の公式', body: '<b>圧縮後 ÷ 圧縮前 × 100</b><br>小さく縮むほど数字(%)が小さくなる！' }
            ],
            passageHtml: `
                <p class="ls-passage-text">
                    DNAの塩基配列は <strong>図1</strong> のとおり A, T, G, C の4種類の文字から成るため、固定長の2進数で1文字を表すには最小
                    <span class="ls-blank-chip" id="ls-chip-0">ア</span> 必要である。ゲノムやプログラムのように1文字の誤りも許されず元のデータを完全に復元できる圧縮方式を
                    <span class="ls-blank-chip" id="ls-chip-1">イ</span> という。
                </p>

                <div class="ls-figure-box">
                    <div class="ls-figure-title">🧬 図1：4塩基の2進固定長符号化表（A, T, G, C）</div>
                    <div class="ls-img-figure">
                        <img src="./genome_hero.jpg" alt="脱力バイオラボ" class="ls-img-thumb">
                        <table class="ls-table">
                            <thead><tr><th>塩基</th><th>A</th><th>T</th><th>G</th><th>C</th></tr></thead>
                            <tbody>
                                <tr><td><b>符号（［ア］）</b></td><td>00</td><td>01</td><td>10</td><td>11</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="ls-figure-box">
                    <div class="ls-figure-title">📊 図2：ランレングス法［ウ］ビフォー／アフター色分け比較図</div>
                    <div class="ls-svg-dark">
                        <svg viewBox="0 0 460 98" role="img" aria-label="ランレングス圧縮ビフォーアフター図">
                            <text x="10" y="16" fill="#CBD5E1" font-size="9.5" font-weight="900">圧縮前（16文字）：</text>
                            <rect x="112" y="4" width="96" height="20" rx="4" fill="rgba(251,113,133,0.3)" stroke="#FB7185"/>
                            <text x="160" y="18" fill="#FECDD3" font-family="JetBrains Mono" font-size="11" font-weight="900" text-anchor="middle">AAAAA (5)</text>
                            <rect x="212" y="4" width="64" height="20" rx="4" fill="rgba(250,204,21,0.28)" stroke="#FACC15"/>
                            <text x="244" y="18" fill="#FEF08A" font-family="JetBrains Mono" font-size="11" font-weight="900" text-anchor="middle">TTT (3)</text>
                            <rect x="280" y="4" width="84" height="20" rx="4" fill="rgba(52,211,153,0.28)" stroke="#34D399"/>
                            <text x="322" y="18" fill="#A7F3D0" font-family="JetBrains Mono" font-size="11" font-weight="900" text-anchor="middle">GGGG (4)</text>
                            <rect x="368" y="4" width="84" height="20" rx="4" fill="rgba(56,189,248,0.28)" stroke="#38BDF8"/>
                            <text x="410" y="18" fill="#BAE6FD" font-family="JetBrains Mono" font-size="11" font-weight="900" text-anchor="middle">CCCC (4)</text>

                            <text x="230" y="41" fill="#34D399" font-size="11" font-weight="900" text-anchor="middle">▼ ［ウ］で「文字＋回数」へ圧縮！（圧縮率 ＝ ［オ］ ＝ ［カ］）</text>

                            <text x="10" y="61" fill="#FEF08A" font-size="9.5" font-weight="900">圧縮後（8文字）：</text>
                            <rect x="112" y="49" width="176" height="22" rx="5" fill="rgba(250,204,21,0.2)" stroke="#FACC15" stroke-width="1.6"/>
                            <text x="200" y="64" fill="#FEF08A" font-family="JetBrains Mono" font-size="11.5" font-weight="900" text-anchor="middle">［エ］（8文字に半減!）</text>

                            <text x="10" y="88" fill="#FB7185" font-size="9.5" font-weight="900">⚠️ 弱点例：ATCG(4文字) ➔ A1T1C1G1(8文字) ＝ ［キ］！</text>
                        </svg>
                    </div>
                </div>
                <p class="ls-passage-text">
                    同じ文字の連続を「文字＋連続回数」にまとめる方式を <span class="ls-blank-chip" id="ls-chip-2">ウ</span> といい、<strong>図2</strong>の16文字を圧縮すると
                    <span class="ls-blank-chip" id="ls-chip-3">エ</span>（8文字）になる。圧縮率の公式は
                    <span class="ls-blank-chip" id="ls-chip-4">オ</span> であるため、この圧縮率は
                    <span class="ls-blank-chip" id="ls-chip-5">カ</span> となる。なお、<code>ATCGATCG</code> のように連続しないデータを圧縮すると
                    <span class="ls-blank-chip" id="ls-chip-6">キ</span> という弱点がある。
                </p>
            `,
            blanks: [
                { label: 'ア', title: '空欄［ア］：4種類の塩基（A,T,G,C）を固定長で表す最小ビット数', opts: ['2ビット', '4ビット', '3ビット', '8ビット'], ans: 0, hint: '2¹=2通り（不足）、2²=4通り（ピッタリ！）なので何ビット？', exp: '4種類 ＝ 2² なので、固定長2進数では最小 <strong>2ビット</strong>（00, 01, 10, 11）で表せます。' },
                { label: 'イ', title: '空欄［イ］：元のデータを100%完全復元できる圧縮方式', opts: ['可逆圧縮', '非可逆圧縮', '量子化圧縮', '標本化圧縮'], ans: 0, hint: '「逆に（元の姿へ）戻すことが可能」な圧縮を漢字4文字で何という？', exp: '完全復元できる方式を <strong>可逆圧縮</strong> といいます（ZIP・PNG・DNAデータ等）。' },
                { label: 'ウ', title: '空欄［ウ］：同じ文字の連続を「文字＋回数」で表す方式', opts: ['ランレングス法', 'ハフマン符号化法', 'サンプリング符号法', 'モンテカルロ圧縮法'], ans: 0, hint: '連続する長さ（Run Length）を記録する定番の可逆圧縮法！', exp: '連続回数で置き換える方式を <strong>ランレングス法（連長圧縮）</strong> といいます。' },
                { label: 'エ', title: '空欄［エ］：AAAAATTTGGGGCCCC をランレングス圧縮した結果', opts: ['A5T3G4C4', 'A4T3G4C4', '5A3T4G4C', 'A5T2G4C5'], ans: 0, hint: 'Aが5個、Tが3個、Gが4個、Cが4個！順番に「文字＋回数」で並べよう！', exp: 'Aが5・Tが3・Gが4・Cが4なので <strong>A5T3G4C4</strong>（8文字）になります。' },
                { label: 'オ', title: '空欄［オ］：圧縮率を求める正しい計算式', opts: ['圧縮後 ÷ 圧縮前', '圧縮前 ÷ 圧縮後', '圧縮前 − 圧縮後', '圧縮後 × 圧縮前'], ans: 0, hint: '元（圧縮前）に対して、圧縮後が何割になったか！割り算の分母（割る数）はどっち？', exp: '圧縮率は <strong>圧縮後 ÷ 圧縮前</strong>（×100%）で求めます（分子分母を逆にする定番ミス注意！）。' },
                { label: 'カ', title: '空欄［カ］：16文字 → 8文字になったときの圧縮率（％）', opts: ['50%', '200%', '25%', '80%'], ans: 0, hint: '<code>8 ÷ 16 × 100</code> を計算しよう！元のちょうど半分だね！', exp: '<code>8 ÷ 16 × 100 = 50%</code> です（200%は分子分母が逆！）。' },
                { label: 'キ', title: '空欄［キ］：連続しない文字列をランレングス法で圧縮したときの弱点', opts: ['元より長くなる', '必ず半分以下に縮む', '完全復元できなくなる', 'ハフマン木が壊れる'], ans: 0, hint: '<code>ATCG</code> を「文字＋回数」にすると <code>A1T1C1G1</code>（4文字➔8文字）になっちゃうよ！', exp: '1文字ずつに「1」が付いて倍増するため、<strong>元より長くなる</strong>（圧縮率200%！）という弱点があります。' }
            ]
        },
        {
            shortName: '類題2（応用）：2026追試 階層辞書圧縮・循環参照・ハフマン符号',
            badge: '階層展開＆3大圧縮（全6空欄）',
            rescueSteps: [
                { head: '① 階層辞書の展開', body: '内側の記号から順に置き換える！<br><code>β = αG</code> ➔ <code>α</code>に<code>AT</code>を代入 ➔ <code>ATG</code>！' },
                { head: '② 辞書送信＆循環禁止', body: '・受け手は<b>置換辞書がないと復元不可</b>！<br>・<code>α→β→α</code>の循環は無限ループでNG！' },
                { head: '③ ハフマン符号', body: 'よく出る文字に<b>短いビット</b>、珍しい文字に長いビットを割り当てる可逆圧縮！' }
            ],
            passageHtml: `
                <div class="ls-figure-box">
                    <div class="ls-figure-title">🌳 図1：階層辞書展開ツリー（2026追試型） ＆ 循環参照NGループ図</div>
                    <div class="ls-fig-grid2">
                        <div class="ls-fig-sub">
                            <div class="ls-fig-cap">階層展開ツリー（γ ➔ β ➔ α）</div>
                            <div class="ls-svg-dark">
                                <svg viewBox="0 0 210 108" role="img" aria-label="階層辞書展開ツリー">
                                    <rect x="82" y="6" width="46" height="22" rx="5" fill="#FACC15"/>
                                    <text x="105" y="21" fill="#060D1A" font-family="JetBrains Mono" font-size="11" font-weight="900" text-anchor="middle">γ</text>
                                    <line x1="94" y1="28" x2="55" y2="44" stroke="#38BDF8" stroke-width="1.8"/>
                                    <line x1="116" y1="28" x2="155" y2="44" stroke="#38BDF8" stroke-width="1.8"/>
                                    <rect x="30" y="44" width="50" height="22" rx="5" fill="#0284C7"/>
                                    <text x="55" y="59" fill="#FFF" font-family="JetBrains Mono" font-size="10.5" font-weight="900" text-anchor="middle">β (=αG)</text>
                                    <rect x="130" y="44" width="50" height="22" rx="5" fill="#0284C7"/>
                                    <text x="155" y="59" fill="#FFF" font-family="JetBrains Mono" font-size="10.5" font-weight="900" text-anchor="middle">β (=αG)</text>
                                    <line x1="55" y1="66" x2="55" y2="80" stroke="#34D399" stroke-width="1.8"/>
                                    <line x1="155" y1="66" x2="155" y2="80" stroke="#34D399" stroke-width="1.8"/>
                                    <rect x="18" y="80" width="74" height="22" rx="5" fill="rgba(52,211,153,0.22)" stroke="#34D399"/>
                                    <text x="55" y="95" fill="#A7F3D0" font-family="JetBrains Mono" font-size="10" font-weight="900" text-anchor="middle">［ア］</text>
                                    <rect x="118" y="80" width="74" height="22" rx="5" fill="rgba(52,211,153,0.22)" stroke="#34D399"/>
                                    <text x="155" y="95" fill="#A7F3D0" font-family="JetBrains Mono" font-size="10" font-weight="900" text-anchor="middle">［ア］</text>
                                </svg>
                            </div>
                        </div>
                        <div class="ls-fig-sub">
                            <div class="ls-fig-cap">表1：置換辞書 ＆ 循環NGルール</div>
                            <table class="ls-table">
                                <thead><tr><th>記号</th><th>定義</th><th>展開後</th></tr></thead>
                                <tbody>
                                    <tr><td>α</td><td>AT</td><td>AT (2字)</td></tr>
                                    <tr><td>β</td><td>αG</td><td class="hl-blank">［ア］</td></tr>
                                    <tr><td>γ</td><td>ββ</td><td class="hl-blank">［イ］</td></tr>
                                </tbody>
                            </table>
                            <div class="ls-mini-note" style="color:#FECDD3;">⛔ 循環禁止：α→β→α は <b>［エ］</b>！</div>
                        </div>
                    </div>
                </div>
                <p class="ls-passage-text">
                    <strong>図1・表1</strong>の階層辞書で <code>β</code> を展開すると <span class="ls-blank-chip" id="ls-chip-0">ア</span> 、<code>γ</code> を展開すると
                    <span class="ls-blank-chip" id="ls-chip-1">イ</span> となる。この圧縮データを復元するためには
                    <span class="ls-blank-chip" id="ls-chip-2">ウ</span> 必要があり、辞書内の循環定義は
                    <span class="ls-blank-chip" id="ls-chip-3">エ</span> ため禁止されている。
                </p>

                <div class="ls-figure-box">
                    <div class="ls-figure-title">📦 表2：主な圧縮方式（可逆圧縮 vs 非可逆圧縮）の比較表</div>
                    <table class="ls-table">
                        <thead><tr><th>分類</th><th>代表方式・形式</th><th>仕組み・特徴</th></tr></thead>
                        <tbody>
                            <tr><td><b>可逆圧縮</b></td><td class="hl-blank">［オ］（可変長符号）</td><td>高頻度文字に短いビットを割り当て完全復元</td></tr>
                            <tr><td><b>非可逆圧縮</b></td><td>JPEG（写真）・MP3（音楽）</td><td class="hl-blank">［カ］ため大幅に軽量化可能</td></tr>
                        </tbody>
                    </table>
                </div>

                <p class="ls-passage-text">
                    <strong>表2</strong>のように、出現頻度の高い文字に短いビット列を割り当てる可逆圧縮方式を
                    <span class="ls-blank-chip" id="ls-chip-4">オ</span> という。一方、写真(JPEG)や音楽(MP3)に非可逆圧縮がよく使われるのは
                    <span class="ls-blank-chip" id="ls-chip-5">カ</span> ためである。
                </p>
            `,
            blanks: [
                { label: 'ア', title: '空欄［ア］：階層辞書で β (= αG) を塩基だけで展開した文字列', opts: ['ATG', 'AGT', 'GAT', 'ATAG'], ans: 0, hint: '<code>α = AT</code> なので、<code>αG</code> の <code>α</code> をそのまま <code>AT</code> に置き換えよう！', exp: '<code>β = αG</code> に <code>α = AT</code> を代入すると <strong>ATG</strong> です。' },
                { label: 'イ', title: '空欄［イ］：階層辞書で γ (= ββ) を塩基だけで展開した文字列', opts: ['ATGATG', 'ATATGG', 'ATAGAT', 'GATGAT'], ans: 0, hint: '<code>β = ATG</code> をそのまま2回並べるとどうなる？', exp: '<code>γ = ββ</code> に <code>β = ATG</code> を2回並べて <strong>ATGATG</strong> になります。' },
                { label: 'ウ', title: '空欄［ウ］：辞書式圧縮データを受け手が復元するために必要なこと', opts: ['置換辞書も一緒に送る', '圧縮後の文字列だけを送る', '元の文字列も同時に全送信する', '非可逆変換で文字を間引く'], ans: 0, hint: '受け手が「γって結局何の塩基？」と分かるようにするために一緒に添付するものは？', exp: '復元にはルール表が不可欠なため <strong>置換辞書も一緒に送る</strong> 必要があります（総容量は辞書サイズ込み！）。' },
                { label: 'エ', title: '空欄［エ］：辞書内で循環参照（α→β→α）が禁止されている理由', opts: ['展開が無限ループする', 'ファイル名が文字化けする', '圧縮率が必ず0%になる', 'ビット数が自動的に半分になる'], ans: 0, hint: 'αを展開しようとするとβが出てきて、βを展開するとまたαが出てきて…永遠に終わらない！', exp: '互いを永遠に呼び出し合って <strong>展開が無限ループする</strong> ため、循環定義は禁止です。' },
                { label: 'オ', title: '空欄［オ］：出現頻度が高い文字に短いビットを割り当てる可逆圧縮', opts: ['ハフマン符号化', 'ランレングス圧縮', 'パルス符号変調法', 'チェックディジット'], ans: 0, hint: '出現回数をもとに2分木（ハフマン木）を作って可変長ビットを割り当てる方式！', exp: '高頻度文字ほど短い符号にする方式を <strong>ハフマン符号化</strong> といいます。' },
                { label: 'カ', title: '空欄［カ］：写真(JPEG)や音楽(MP3)に非可逆圧縮がよく使われる理由', opts: ['人間の知覚差が小さい', '文字を100%復元できる', '辞書サイズが常に0になる', '処理に論理回路が不要になる'], ans: 0, hint: '細かい色の違いや超高音は、少し間引いても人間の目や耳にはほとんどバレないよね！', exp: '少し情報を間引いても <strong>人間の知覚差が小さい</strong> ため、非可逆圧縮で大幅に軽量化できます。' }
            ]
        }
    ],
    diagnoseMistake: (q, txt) => {
        if (txt.includes('200%') || txt.includes('圧縮前 ÷ 圧縮後')) {
            return { id: 'ratio_flip', name: '圧縮率の分子分母ひっくり返り症候群', tip: '圧縮率は必ず「圧縮後 ÷ 圧縮前 × 100」！半分に縮めば50%になるよ！' };
        }
        if (txt.includes('文字列だけを送る') || txt.includes('非可逆')) {
            return { id: 'dict_forget', name: '置換辞書・可逆性うっかり症候群', tip: 'DNAは必ず可逆圧縮！辞書式圧縮では置換辞書も一緒に送る＆辞書容量も含めて考えるよ！' };
        }
        if (txt.includes('半分以下に縮む')) {
            return { id: 'rle_overtrust', name: 'ランレングス万能錯覚症候群', tip: 'ランレングス法は同じ文字が連続しないと「A1T1…」と逆に長くなる弱点があるよ！' };
        }
        return { id: 'genome_slip', name: '階層展開うっかり読みズレ症候群', tip: '左の置換辞書テーブルを見ながら、内側の記号（α➔β➔γ）から1段階ずつ丁寧に展開しよう！' };
    },
    redPenCases: [
        {
            id: 'g_rp1', tab: '答案1：チルペンギン', student: '🐧 チルペンギン博士の圧縮率答案',
            intro: '16文字のデータを8文字に圧縮したときの圧縮率計算だペン。<strong>勘違い箇所をタップ</strong>！',
            segments: [
                { text: '元データ16文字をランレングス法で8文字まで縮めたペン。', isWrong: false },
                { text: 'よって圧縮率は 16 ÷ 8 × 100 = 200% になるペン！', isWrong: true },
                { text: 'ランレングス法は完全に元に戻せる可逆圧縮だペン。', isWrong: false }
            ],
            tsukkomiPrompt: '🎯 そこが定番の逆算ミス！正しくツッコもう！',
            tsukkomiOpts: ['圧縮後÷圧縮前で 50% だよ！', '圧縮前−圧縮後で 8% だよ！', '圧縮前×圧縮後で 128% だよ！'],
            tsukkomiAns: 0,
            diag: { id: 'ratio_flip', name: '圧縮率の分子分母ひっくり返り症候群', tip: '圧縮率は必ず「圧縮後 ÷ 圧縮前」！8÷16＝50%だよ！' },
            exp: '圧縮率は <code>圧縮後 ÷ 圧縮前 × 100</code> ＝ <code>8 ÷ 16 × 100 = 50%</code> です！'
        },
        {
            id: 'g_rp2', tab: '答案2：ボクバナナ', student: '🍌 ボクバナナの辞書式圧縮答案',
            intro: '辞書式圧縮したデータの送信方法についての答案バナナ。<strong>ヤバい勘違いをタップ</strong>！',
            segments: [
                { text: '頻出する塩基パターンを α や β に置き換えて短くするバナナ。', isWrong: false },
                { text: '圧縮が終わったら変換後の短い文字列だけ送れば相手が復元できるバナナ！', isWrong: true },
                { text: '辞書内で循環参照を作ると無限ループするので禁止バナナ。', isWrong: false }
            ],
            tsukkomiPrompt: '🎯 ナイス発見！受け手を救うツッコミはどれ？',
            tsukkomiOpts: ['置換辞書も一緒に送るんだよ！', '元の文字列も全部送るんだよ！', '非可逆だから復元できないよ！'],
            tsukkomiAns: 0,
            diag: { id: 'dict_forget', name: '置換辞書送り忘れ症候群', tip: 'αやβの意味が分かる置換辞書も一緒に送らないと受け手が復元できないよ！' },
            exp: '記号の意味が分からなくなるため、必ず <strong>置換辞書も一緒に送る</strong> 必要があります！'
        },
        {
            id: 'g_rp3', tab: '答案3：ハムスター助手', student: '🐹 ハムスター助手のRLE答案',
            intro: 'ランレングス法の弱点についての答案ハム。<strong>勘違い箇所をタップ</strong>！',
            segments: [
                { text: 'AAAAA のように同じ文字が連続するデータにはランレングス法が強いハム。', isWrong: false },
                { text: 'だからランレングス法ならどんな文字列でも必ず半分以下に縮むハム！', isWrong: true },
                { text: '文字の出現頻度に偏りがあるときはハフマン符号化も有効だハム。', isWrong: false }
            ],
            tsukkomiPrompt: '🎯 万能じゃない！ズバッと弱点をツッコもう！',
            tsukkomiOpts: ['連続がないと逆に長くなるよ！', '同じ文字が続くと長くなるよ！', '元に戻せない非可逆圧縮だよ！'],
            tsukkomiAns: 0,
            diag: { id: 'rle_overtrust', name: 'ランレングス万能錯覚症候群', tip: '連続しない文字列（ATCG等）は A1T1C1G1 と2倍に増えてしまうよ！' },
            exp: '<code>ATCG</code> ➔ <code>A1T1C1G1</code> のように、<strong>連続がないと逆に長くなる</strong>のがランレングス法の弱点です！'
        }
    ],
    generateSpeedQ: () => {
        const pick = (opts, ansVal) => {
            const arr = [...opts].sort(() => Math.random() - 0.5);
            return { opts: arr, ans: arr.indexOf(ansVal) };
        };
        const t = Math.floor(Math.random() * 4);
        if (t === 0) {
            const pairs = [
                { before: 20, after: 10, ans: '50%' }, { before: 20, after: 5, ans: '25%' },
                { before: 10, after: 8, ans: '80%' }, { before: 40, after: 10, ans: '25%' },
                { before: 10, after: 4, ans: '40%' }
            ];
            const p = pairs[Math.floor(Math.random() * pairs.length)];
            const set = new Set([p.ans, `${Math.round((p.before / p.after) * 100)}%`, '10%', '60%', '75%']);
            return { tag: '圧縮率暗算', text: `圧縮前 ${p.before}文字 ➔ 圧縮後 ${p.after}文字 の圧縮率は？`, ...pick(Array.from(set).slice(0, 4), p.ans) };
        }
        if (t === 1) {
            const rles = [
                { src: 'AAAATT', ans: 'A4T2', dists: ['A3T2', 'A4T3', '4A2T'] },
                { src: 'GGGCCC', ans: 'G3C3', dists: ['G3C2', 'G4C3', '3G3C'] },
                { src: 'TTTTTA', ans: 'T5A1', dists: ['T4A1', 'T5A2', '5T1A'] }
            ];
            const r = rles[Math.floor(Math.random() * rles.length)];
            return { tag: 'RLE変換', text: `「${r.src}」をランレングス法で圧縮すると？`, ...pick([r.ans, ...r.dists], r.ans) };
        }
        if (t === 2) {
            const qs = [
                { text: 'DNAやプログラムに使うべき圧縮方式は？', ans: '可逆圧縮', opts: ['可逆圧縮', '非可逆圧縮', '量子化', '標本化'] },
                { text: '写真(JPEG)や音声(MP3)に主に使われるのは？', ans: '非可逆圧縮', opts: ['可逆圧縮', '非可逆圧縮', '辞書圧縮', 'RLE圧縮'] },
                { text: '高頻度文字に短いビットを割り当てる方式は？', ans: 'ハフマン符号', opts: ['ハフマン符号', 'ランレングス', '標本化定理', 'チェック桁'] }
            ];
            const q = qs[Math.floor(Math.random() * qs.length)];
            return { tag: '圧縮用語', text: q.text, ...pick(q.opts, q.ans) };
        }
        const dicts = [
            { text: '辞書「α=AT, β=αC」で β を展開すると？', ans: 'ATC', dists: ['ACT', 'CAT', 'ATAC'] },
            { text: '辞書「α=CG, β=αα」で β を展開すると？', ans: 'CGCG', dists: ['CCGG', 'GCGC', 'CGGC'] },
            { text: '4種類の塩基(A,T,G,C)を表す最小ビット数は？', ans: '2bit', dists: ['1bit', '3bit', '4bit'] }
        ];
        const d = dicts[Math.floor(Math.random() * dicts.length)];
        return { tag: '辞書＆ビット', text: d.text, ...pick([d.ans, ...d.dists], d.ans) };
    },
    projectorQuestions: [
        { badge: 'LIVE Q1 // 4塩基のビット数', q: 'DNAの4種類の塩基（A, T, G, C）を固定長2進数で表す最小ビット数は？', choices: ['① 1ビット', '② 2ビット', '③ 3ビット', '④ 4ビット'], ans: 1, exp: '2² = 4通りなので、00, 01, 10, 11 の最小 2ビットで表せます！' },
        { badge: 'LIVE Q2 // 圧縮率の罠', q: '元の20文字を圧縮して5文字にした！このときの圧縮率はいくつ？', choices: ['① 25%', '② 40%', '③ 75%', '④ 400%'], ans: 0, exp: '圧縮率 ＝ 圧縮後 ÷ 圧縮前 × 100 ＝ 5 ÷ 20 × 100 = 25%！（400%は分子分母が逆！）' },
        { badge: 'LIVE Q3 // ランレングス法の弱点', q: '「ATCG」のように同じ文字が連続しないデータをランレングス法で圧縮すると？', choices: ['① 半分に縮む', '② 元と同じ長さ', '③ 逆に2倍に長くなる', '④ 復元できなくなる'], ans: 2, exp: '「A1T1C1G1」と各文字に1が付くため、4文字➔8文字と逆に2倍に膨張します！' },
        { badge: 'LIVE Q4 // 2026追試 階層辞書', q: '辞書「α = AT、β = αG、γ = ββ」のとき、γ を塩基だけで展開すると？', choices: ['① ATATGG', '② ATGATG', '③ GATGAT', '④ ATAGAT'], ans: 1, exp: 'β = ATG なので、γ = ββ = ATGATG！内側から1段階ずつ展開すれば確実！' },
        { badge: 'LIVE Q5 // 可逆 vs 非可逆', q: 'DNA配列やプログラムのファイルに「非可逆圧縮」を使ってはいけない理由は？', choices: ['① 圧縮に時間がかかるから', '② 1文字でも欠けると壊れるから', '③ 辞書が必要になるから', '④ ファイル名が変わるから'], ans: 1, exp: 'DNAやプログラムは1ビットでも変わると致命的エラーになるため完全復元できる可逆圧縮が必須！' }
    ]
});

window.genomeSuite = genomeSuite;

// ============================================================================
// 10. 起動初期化
// ============================================================================
window.addEventListener('DOMContentLoaded', () => {
    sound.syncButtons();
    mountSt1Orders();
    mountSt2Orders();
    renderStage1();
    genomeSuite.syncVisuals();
    updateBubbleHud('READY (2bit)', 'TITLE LAB', '🫧 CHAIN COMPRESS! // 辞書置換・RLE・ハフマンで連鎖圧縮せよ！', 20);
    const lm = document.getElementById('modal-lossy');
    if (lm) {
        lm.addEventListener('click', (e) => {
            if (e.target === lm) closeLossyModal();
        });
    }
});
