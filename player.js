/**
 * ==========================================================================
 * player.js - 媒体播放器核心控制引擎 (三端进度/时间联动、独立取景框与画幅中枢)
 * ==========================================================================
 */
window.PlayerEngine = {
    isVideoMode: false,
    previewVideo: null,
    previewImg: null,
    renderTarget: null,
    trimStart: 0,
    trimEnd: 0,
    videoDuration: 0,

    getTrimRange() {
        const dur = (this.previewVideo && this.previewVideo.duration && isFinite(this.previewVideo.duration))
            ? this.previewVideo.duration
            : (this.videoDuration || 5);
        const start = Math.max(0, Math.min(this.trimStart || 0, dur - 0.2));
        const end = (this.trimEnd && this.trimEnd > start + 0.2) ? Math.min(this.trimEnd, dur) : dur;
        return { start, end, duration: Math.max(0.2, end - start), total: dur };
    },

    secToMinSec(sec, showTenths = false) {
        if (!isFinite(sec) || sec < 0) sec = 0;
        if (!showTenths) {
            const m = Math.floor(sec / 60);
            const s = Math.floor(sec % 60);
            return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }
        const totalTenths = Math.round(sec * 10);
        const wholeSec = Math.floor(totalTenths / 10);
        const tenth = totalTenths % 10;
        const m = Math.floor(wholeSec / 60);
        const s = wholeSec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenth}`;
    },

    timeToSec(timeStr) {
        if (!timeStr) return 0;
        const normalized = String(timeStr).trim().replace(/：/g, ':');
        const parts = normalized.split(':').map(Number);
        if (parts.length === 3) return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
        if (parts.length === 2) return (parts[0] || 0) * 60 + (parts[1] || 0);
        return parseInt(normalized, 10) || 0;
    },
    secToTime(totalSec) {
        if (isNaN(totalSec) || totalSec < 0) totalSec = 0;
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = Math.floor(totalSec % 60);
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    },
    secToShortTime(totalSec) {
        if (isNaN(totalSec) || totalSec < 0) totalSec = 0;
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = Math.floor(totalSec % 60);
        return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    },
    formatVirtualTimeForDyl(sec, totalSec) {
        if (isNaN(sec) || sec < 0) sec = 0;
        if ((totalSec && totalSec >= 3600) || sec >= 3600) {
            return this.secToTime(sec);
        }
        return this.secToMinSec(sec, false);
    },
    getMediaNaturalDimensions() {
        if (this.isVideoMode && this.previewVideo) {
            return {
                width: this.previewVideo.videoWidth || 1280,
                height: this.previewVideo.videoHeight || 720
            };
        } else if (this.previewImg) {
            return {
                width: this.previewImg.naturalWidth || 1280,
                height: this.previewImg.naturalHeight || 720
            };
        }
        return { width: 1280, height: 720 };
    }
};

(function () {
    const renderTarget = document.getElementById('render-target');
    const playerMediaWrap = document.getElementById('player-media-wrap');
    const previewImg = document.getElementById('preview-img');
    const previewVideo = document.getElementById('preview-video');
    const mediaUploader = document.getElementById('media-uploader');
    const dyFullscreenPill = document.getElementById('dy-fullscreen-pill');
    const swDyLandBox = document.getElementById('sw-dy-land-box');
    const selCropFit = document.getElementById('sel-crop-fit');
    // 电脑端播放控件
    const btnTogglePlayback = document.getElementById('btn-toggle-playback');
    const btnBotPlayState = document.getElementById('btn-bot-play-state');
    const iconCenterPlay = document.getElementById('icon-center-play');
    const iconCenterPause = document.getElementById('icon-center-pause');
    const iconBotPlay = document.getElementById('icon-bot-play');
    const iconBotPause = document.getElementById('icon-bot-pause');
    const dispCenterPill = document.getElementById('disp-center-pill');
    // 手机横屏影音专属控件
    const mBtnTogglePlay = document.getElementById('m-btn-toggle-play');
    const mIconPlay = document.getElementById('m-icon-play');
    const mIconPause = document.getElementById('m-icon-pause');
    const mBtnCenterPlay = document.getElementById('m-btn-center-play');
    const mCenterIconPlay = document.getElementById('m-center-icon-play');
    const mCenterIconPause = document.getElementById('m-center-icon-pause');
    const mDispSubTitle = document.getElementById('m-disp-sub-title');
    const inMSubTitle = document.getElementById('in-m-sub-title');
    const swMAutoSub = document.getElementById('sw-m-auto-sub');
    const mDispTime = document.getElementById('m-disp-time');
    const mProgressContainer = document.getElementById('m-progress-container');
    const mDispProgress = document.getElementById('m-disp-progress');
    const mDispBuffer = document.getElementById('m-disp-buffer');
    // 手机竖屏底部进度条
    const dyTinyFill = document.getElementById('dy-tiny-fill');
    const dyTinyBuffer = document.getElementById('dy-tiny-buffer');
    // 图4 (mode-dy-land) 专属控件
    const dylBtnBack = document.getElementById('dyl-btn-back');
    const dylBtnCenterPlay = document.getElementById('dyl-btn-center-play');
    const dylSvgPause = document.getElementById('dyl-svg-pause');
    const dylSvgPlay = document.getElementById('dyl-svg-play');
    const dylDispCur = document.getElementById('dyl-disp-cur');
    const dylDispDur = document.getElementById('dyl-disp-dur');
    const dylProgressWrap = document.getElementById('dyl-progress-wrap');
    const dylProgressFill = document.getElementById('dyl-progress-fill');
    const btnEnterDyFullscreen = document.getElementById('btn-enter-dy-fullscreen');
    const btnExitDyFullscreen = document.getElementById('btn-exit-dy-fullscreen');
    // 时间与进度控制输入框
    const inStartTime = document.getElementById('in-start-time');
    const inTotalTime = document.getElementById('in-total-time');
    const dispTime = document.getElementById('disp-time');
    const swSyncVideoTime = document.getElementById('sw-sync-video-time');
    const inProgress = document.getElementById('in-progress');
    const txtProgress = document.getElementById('txt-progress');
    const dispProgressBar = document.getElementById('disp-progress-bar');
    const inBuffer = document.getElementById('in-buffer');
    const txtBuffer = document.getElementById('txt-buffer');
    const dispBufferBar = document.getElementById('disp-buffer-bar');
    const progressClickBar = document.getElementById('progress-click-bar');
    // 构图与缩放滑块
    const inPosY = document.getElementById('in-pos-y');
    const txtPosY = document.getElementById('txt-pos-y');
    const inPosX = document.getElementById('in-pos-x');
    const txtPosX = document.getElementById('txt-pos-x');
    const inMediaScale = document.getElementById('in-media-scale');
    const txtMediaScale = document.getElementById('txt-media-scale');
    const btnResetPos = document.getElementById('btn-reset-pos');
    const btnFacePreset = document.getElementById('btn-face-preset');
    // 独立取景框浮窗 DOM
    const swCropWindow = document.getElementById('sw-crop-window');
    const cropInspectorWindow = document.getElementById('crop-inspector-window');
    const cropWindowHeader = document.getElementById('crop-window-header');
    const btnCloseCropWindow = document.getElementById('btn-close-crop-window');
    const btnCropOrientPort = document.getElementById('btn-crop-orient-port');
    const btnCropOrientLand = document.getElementById('btn-crop-orient-land');
    const selCropOrient = document.getElementById('sel-crop-orient');
    const cropThumbImg = document.getElementById('crop-thumb-img');
    const cropSelectionBox = document.getElementById('crop-selection-box');
    const cropWindowBody = document.getElementById('crop-window-body');
    const btnCropBoxShrink = document.getElementById('btn-crop-box-shrink');
    const btnCropBoxGrow = document.getElementById('btn-crop-box-grow');
    const btnCropReset = document.getElementById('btn-crop-reset');
    const txtCropWinSize = document.getElementById('txt-crop-win-size');
    // 顶部与剪映栏原声开关 & 预览倍速选择器
    const btnHeaderSound = document.getElementById('btn-header-sound');
    const selPreviewSpeed = document.getElementById('sel-preview-speed');
    const jySelSpeed = document.getElementById('jy-sel-speed');
    // 剪映风格时间轴裁剪面板 DOM
    const jyTrimmerPanel = document.getElementById('jy-trimmer-panel');
    const jyBtnPlay = document.getElementById('jy-btn-play');
    const jyDispCur = document.getElementById('jy-disp-cur');
    const jyDispTotal = document.getElementById('jy-disp-total');
    const jyDispStart = document.getElementById('jy-disp-start');
    const jyDispEnd = document.getElementById('jy-disp-end');
    const jyDispDur = document.getElementById('jy-disp-dur');
    const jyBtnSetIn = document.getElementById('jy-btn-set-in');
    const jyBtnSetOut = document.getElementById('jy-btn-set-out');
    const jyBtnReset = document.getElementById('jy-btn-reset');
    const jyRuler = document.getElementById('jy-ruler');
    const jyBtnMute = document.getElementById('jy-btn-mute');
    const jyBtnMuteRight = document.getElementById('jy-btn-mute-right');
    const jyBtnMuteToolbar = document.getElementById('jy-btn-mute-toolbar');
    const jyAudioLabel = document.getElementById('jy-audio-label');
    const stageVolWrap = document.getElementById('stage-volume-rail-wrap');
    const stageVolTrack = document.getElementById('stage-vol-track');
    const stageVolFill = document.getElementById('stage-vol-fill');
    const stageVolThumb = document.getElementById('stage-vol-thumb');
    const stageVolPct = document.getElementById('stage-vol-pct');
    const stageVolIco = document.getElementById('stage-vol-ico');
    const jyTrackMain = document.getElementById('jy-track-main');
    const jyFilmstrip = document.getElementById('jy-filmstrip');
    const jyWaveCanvas = document.getElementById('jy-wave-canvas');
    const jyMaskLeft = document.getElementById('jy-mask-left');
    const jyMaskRight = document.getElementById('jy-mask-right');
    const jySelectionBox = document.getElementById('jy-selection-box');
    const jyHandleLeft = document.getElementById('jy-handle-left');
    const jyHandleRight = document.getElementById('jy-handle-right');
    const jyTipLeft = document.getElementById('jy-tip-left');
    const jyTipRight = document.getElementById('jy-tip-right');
    const jyPlayhead = document.getElementById('jy-playhead');

    window.PlayerEngine.renderTarget = renderTarget;
    window.PlayerEngine.previewImg = previewImg;
    window.PlayerEngine.previewVideo = previewVideo;
    window.PlayerEngine.cropOrient = 'land';

    const toast = (msg) => {
        if (typeof window.showToast === 'function') window.showToast(msg);
    };

    /* ==========================================================================
       0. 页面预览原声常开守护、右侧双态拖动音量条 & 预览倍速同步中枢
       规则：上传视频默认一直有声音，只有用户点击时间轴右侧静音按键才静音！
       ========================================================================== */
    const PREVIEW_VOL_STORAGE_KEY = 'LAYA_PREVIEW_VOLUME_V1';
    let currentVolume = (() => {
        try {
            const raw = parseFloat(localStorage.getItem(PREVIEW_VOL_STORAGE_KEY) || '1');
            if (isFinite(raw) && raw > 0.02 && raw <= 1) return Number(raw.toFixed(2));
        } catch (e) {}
        return 1.0;
    })();
    let userExplicitlyMuted = false;     // 仅当用户主动点击时间轴静音键才为 true
    let _tempAutoplayBlocked = false;    // 仅刷新页面尚未点击屏幕前的临时策略标记，用户一碰页面立即自动恢复出声
    let _gestureUnmuteArmed = false;

    function armFirstGestureAutoUnmute() {
        if (_gestureUnmuteArmed) return;
        _gestureUnmuteArmed = true;
        const restoreNow = (ev) => {
            // 如果用户第一下点的刚好就是时间轴静音键，交由静音键自身处理
            if (ev && ev.target && ev.target.closest && ev.target.closest('#jy-btn-mute, #jy-btn-mute-right, #jy-btn-mute-toolbar')) {
                cleanup();
                return;
            }
            _tempAutoplayBlocked = false;
            if (!userExplicitlyMuted && previewVideo) {
                previewVideo.muted = false;
                previewVideo.volume = currentVolume;
                if (window._audioCtx && window._audioCtx.state === 'suspended') {
                    window._audioCtx.resume().catch(() => {});
                }
                syncSoundUI();
            }
            cleanup();
        };
        const cleanup = () => {
            _gestureUnmuteArmed = false;
            ['pointerdown', 'mousedown', 'keydown', 'touchstart'].forEach(evt => {
                window.removeEventListener(evt, restoreNow, true);
            });
        };
        ['pointerdown', 'mousedown', 'keydown', 'touchstart'].forEach(evt => {
            window.addEventListener(evt, restoreNow, true);
        });
    }

    function syncSoundUI() {
        const isMuted = !!userExplicitlyMuted;
        const volPct = isMuted ? 0 : Math.round(currentVolume * 100);
        const icoChar = (isMuted || volPct === 0) ? '🔇' : (volPct < 35 ? '🔈' : (volPct < 75 ? '🔉' : '🔊'));

        if (jyBtnMute) jyBtnMute.textContent = isMuted ? '🔇' : '🔊';
        if (jyBtnMuteRight) {
            jyBtnMuteRight.textContent = isMuted ? '🔇' : '🔊';
            const parentSide = jyBtnMuteRight.closest('.jy-track-side-right');
            if (parentSide) parentSide.classList.toggle('is-muted', isMuted);
        }
        if (jyBtnMuteToolbar) {
            jyBtnMuteToolbar.textContent = isMuted ? '🔇 已静音' : '🔊 静音开关';
            jyBtnMuteToolbar.classList.toggle('is-muted', isMuted);
        }
        if (jyAudioLabel) {
            jyAudioLabel.textContent = isMuted
                ? '🔇 已手动静音 (点击时间轴右侧喇叭可恢复声音)'
                : `🎵 视频原声轨道 (音量 ${Math.round(currentVolume * 100)}% · 含导出音频)`;
        }
        if (btnHeaderSound) {
            btnHeaderSound.textContent = isMuted ? '🔇 已静音(点此恢复)' : `🔊 原声 ${Math.round(currentVolume * 100)}%`;
            btnHeaderSound.style.borderColor = isMuted ? 'rgba(248, 113, 113, 0.5)' : 'rgba(56, 189, 248, 0.5)';
            btnHeaderSound.style.color = isMuted ? '#fca5a5' : '#38bdf8';
        }
        if (stageVolWrap) {
            stageVolWrap.classList.toggle('is-muted', isMuted || volPct === 0);
        }
        if (stageVolFill) {
            stageVolFill.style.height = `${volPct}%`;
        }
        if (stageVolThumb) {
            stageVolThumb.style.bottom = `${volPct}%`;
        }
        if (stageVolPct) {
            stageVolPct.textContent = isMuted ? '静音' : `${volPct}%`;
        }
        if (stageVolIco) {
            stageVolIco.textContent = icoChar;
        }
    }

    function setVideoVolume(nextVol, showMsg = false, fromUserSlider = false) {
        const clamped = Math.min(1, Math.max(0, Number(nextVol)));
        currentVolume = Number((isFinite(clamped) ? clamped : 1).toFixed(2));
        try {
            localStorage.setItem(PREVIEW_VOL_STORAGE_KEY, String(currentVolume));
        } catch (e) {}

        // 用户主动拖动右侧音量条调高音量时，若之前点过静音则自动解除静音立即出声
        if (fromUserSlider && currentVolume > 0.005 && userExplicitlyMuted) {
            userExplicitlyMuted = false;
        }
        _tempAutoplayBlocked = false;

        if (previewVideo && !window.__isExportRecording) {
            previewVideo.volume = currentVolume;
            previewVideo.muted = !!userExplicitlyMuted;
        }
        if (!userExplicitlyMuted && currentVolume > 0 && window._audioCtx && window._audioCtx.state === 'suspended') {
            window._audioCtx.resume().catch(() => {});
        }
        syncSoundUI();
        if (showMsg) {
            toast(`🔊 音量已调至 ${Math.round(currentVolume * 100)}%`);
        }
    }
    window.PlayerEngine.setVideoVolume = setVideoVolume;
    window.PlayerEngine.getVolume = () => currentVolume;
    window.PlayerEngine.isUserMuted = () => !!userExplicitlyMuted;

    function setVideoSoundMuted(isMuted, showMsg = false, allowExplicitMute = false) {
        if (isMuted) {
            // ★ 严格守护：除非点击时间轴右侧静音键（或导出结束还原之前的明确静音态），否则绝不允许把视频静音！
            if (!allowExplicitMute) {
                return;
            }
            userExplicitlyMuted = true;
        } else {
            userExplicitlyMuted = false;
            _tempAutoplayBlocked = false;
            if (currentVolume <= 0.02) {
                currentVolume = 1.0;
                try { localStorage.setItem(PREVIEW_VOL_STORAGE_KEY, '1'); } catch (e) {}
            }
        }
        if (previewVideo && !window.__isExportRecording) {
            previewVideo.muted = !!userExplicitlyMuted;
            previewVideo.volume = currentVolume;
        }
        if (!userExplicitlyMuted && window._audioCtx && window._audioCtx.state === 'suspended') {
            window._audioCtx.resume().catch(() => {});
        }
        syncSoundUI();
        if (showMsg) {
            toast(userExplicitlyMuted ? '🔇 已静音视频（再次点击时间轴静音键可恢复声音）' : `🔊 已开启视频声音（当前音量 ${Math.round(currentVolume * 100)}%）`);
        }
    }
    window.PlayerEngine.setVideoSoundMuted = setVideoSoundMuted;
    window.PlayerEngine.setSoundMuted = setVideoSoundMuted;

    function toggleTimelineMuteButton() {
        setVideoSoundMuted(!userExplicitlyMuted, true, true);
    }

    function setPreviewPlaybackSpeed(rateVal, showMsg = false) {
        const rate = parseFloat(rateVal) || 1.0;
        if (previewVideo) {
            previewVideo.playbackRate = rate;
            previewVideo.defaultPlaybackRate = rate;
        }
        const rateStr = String(rateVal);
        if (selPreviewSpeed && selPreviewSpeed.value !== rateStr) selPreviewSpeed.value = rateStr;
        if (jySelSpeed && jySelSpeed.value !== rateStr) jySelSpeed.value = rateStr;
        const dispSpeedVal = document.getElementById('disp-speed-val');
        if (dispSpeedVal) dispSpeedVal.textContent = rate + 'X';
        const dylBtnSpeed = document.getElementById('dyl-btn-speed');
        if (dylBtnSpeed) dylBtnSpeed.textContent = '倍速 ' + rate + 'X';
        if (showMsg) {
            toast(`⚡ 预览播放倍速已切换为：${rate}x`);
        }
    }
    window.PlayerEngine.setPreviewPlaybackSpeed = setPreviewPlaybackSpeed;

    // 顶部状态按钮不会误关声音：若已静音点它可恢复原声，若未静音则提示一直保持开启
    if (btnHeaderSound) {
        btnHeaderSound.addEventListener('click', () => {
            if (userExplicitlyMuted) {
                setVideoSoundMuted(false, true, true);
            } else {
                setVideoSoundMuted(false, false, false);
                toast(`🔊 视频声音默认一直开启（音量 ${Math.round(currentVolume * 100)}%，如需静音请点下方时间轴右侧静音按键）`);
            }
        });
    }
    if (selPreviewSpeed) {
        selPreviewSpeed.addEventListener('change', (e) => {
            setPreviewPlaybackSpeed(e.target.value, true);
        });
    }
    if (jySelSpeed) {
        jySelSpeed.addEventListener('change', (e) => {
            setPreviewPlaybackSpeed(e.target.value, true);
        });
    }
    if (previewVideo) {
        previewVideo.volume = currentVolume;
        previewVideo.muted = false;
        previewVideo.addEventListener('play', () => {
            if (!window.__isExportRecording && !userExplicitlyMuted && !_tempAutoplayBlocked) {
                previewVideo.muted = false;
                previewVideo.volume = currentVolume;
            }
            if (window._audioCtx && window._audioCtx.state === 'suspended') {
                window._audioCtx.resume().catch(() => {});
            }
        });
        // 底层防篡改守护：只要非导出过程且用户没按时间轴静音键，任何意外静音都自动拉回有声状态！
        previewVideo.addEventListener('volumechange', () => {
            if (window.__isExportRecording) return;
            if (!userExplicitlyMuted && !_tempAutoplayBlocked && previewVideo.muted) {
                previewVideo.muted = false;
            }
            if (!userExplicitlyMuted && Math.abs(previewVideo.volume - currentVolume) > 0.015) {
                previewVideo.volume = currentVolume;
            }
        });
    }

    // ★ 视频画面右侧「平时细细一条、碰上去自动放大可拖动」悬浮音量条交互
    if (stageVolWrap && stageVolTrack) {
        let isDraggingVol = false;

        const updateVolFromClientY = (clientY) => {
            const rect = stageVolTrack.getBoundingClientRect();
            if (!rect || rect.height <= 4) return;
            // 从底部 0% 到顶部 100%
            const ratio = 1 - ((clientY - rect.top) / rect.height);
            const clamped = Math.min(1, Math.max(0, ratio));
            setVideoVolume(clamped, false, true);
        };

        const onMouseDownVol = (e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            isDraggingVol = true;
            stageVolWrap.classList.add('is-dragging-vol');
            // 直接按住圆钮时不发生瞬间跳变，由拖动过程平滑接管；点击轨道时立即定位音量
            if (e.target !== stageVolThumb) {
                updateVolFromClientY(e.clientY);
            }
        };

        stageVolTrack.addEventListener('mousedown', onMouseDownVol);
        if (stageVolThumb) {
            stageVolThumb.addEventListener('mousedown', onMouseDownVol);
        }
        stageVolWrap.addEventListener('mousedown', (e) => {
            if (e.target === stageVolTrack || e.target === stageVolThumb) return;
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            isDraggingVol = true;
            stageVolWrap.classList.add('is-dragging-vol');
            requestAnimationFrame(() => updateVolFromClientY(e.clientY));
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDraggingVol) return;
            updateVolFromClientY(e.clientY);
        }, { passive: true });

        window.addEventListener('mouseup', () => {
            if (!isDraggingVol) return;
            isDraggingVol = false;
            stageVolWrap.classList.remove('is-dragging-vol');
        });

        // 触屏设备展开与上下滑动调节音量支持
        stageVolWrap.addEventListener('touchstart', (e) => {
            if (!e.touches || !e.touches.length) return;
            e.preventDefault();
            e.stopPropagation();
            isDraggingVol = true;
            stageVolWrap.classList.add('is-dragging-vol');
            if (e.target !== stageVolThumb) {
                const y = e.touches[0].clientY;
                requestAnimationFrame(() => updateVolFromClientY(y));
            }
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            if (!isDraggingVol || !e.touches || !e.touches.length) return;
            updateVolFromClientY(e.touches[0].clientY);
        }, { passive: true });

        const endTouchVol = () => {
            if (!isDraggingVol) return;
            isDraggingVol = false;
            stageVolWrap.classList.remove('is-dragging-vol');
        };
        window.addEventListener('touchend', endTouchVol);
        window.addEventListener('touchcancel', endTouchVol);

        // 鼠标悬停在音量条上时，也支持滚轮微调音量（不触发舞台缩放）
        stageVolWrap.addEventListener('wheel', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const step = e.deltaY < 0 ? 0.05 : -0.05;
            const base = userExplicitlyMuted ? 0 : currentVolume;
            setVideoVolume(Math.min(1, Math.max(0, base + step)), false, true);
        }, { passive: false });
    }

    syncSoundUI();

    /* ==========================================================================
       1. 视口画幅切换器 (支持 mode-pc / mode-mobile-land / mode-mobile-port / mode-dy-land)
       ========================================================================== */
    const VALID_VIEWPORT_MODES = ['mode-pc', 'mode-mobile-land', 'mode-mobile-port', 'mode-dy-land', 'mode-pc-game', 'mode-mobile-game'];
    const tabButtons = document.querySelectorAll('.viewport-tabs-stack .tab-btn[data-mode], .viewport-tabs .tab-btn[data-mode]');
    const isBoxPortraitHelper = (el) => {
        const node = el || renderTarget;
        if (!node) return false;
        return node.classList.contains('mode-mobile-port') || (node.classList.contains('mode-mobile-game') && !node.classList.contains('gm-mobile-orient-land'));
    };
    function activateViewportMode(targetMode) {
        if (!targetMode || !VALID_VIEWPORT_MODES.includes(targetMode)) {
            targetMode = VALID_VIEWPORT_MODES.includes(window.PlayerEngine.currentMode)
                ? window.PlayerEngine.currentMode
                : 'mode-pc';
        }
        tabButtons.forEach(b => {
            b.classList.toggle('active', b.dataset.mode === targetMode);
        });
        window.PlayerEngine.currentMode = targetMode;
        const skinVal = document.getElementById('sel-mobile-skin')?.value || 'laya-app';
        const currentSkin = skinVal === 'laya-app' ? 'skin-laya-app' : (skinVal === 'laya' ? 'skin-laya' : 'skin-douyin');
        const isCmtOpen = !!(
            (window.CommentEngine && window.CommentEngine.isOpen) ||
            document.getElementById('sw-dy-comment-drawer')?.checked ||
            document.getElementById('sw-dy-cmt-open')?.checked ||
            document.getElementById('sw-dy-cmt-open-card')?.checked ||
            renderTarget.classList.contains('dy-comment-open')
        );
        const isCmtExpanded = renderTarget.classList.contains('dy-comment-expanded');
        const cmtClass = (targetMode === 'mode-mobile-port' && isCmtOpen)
            ? (' dy-comment-open' + (isCmtExpanded ? ' dy-comment-expanded' : ''))
            : '';
        const liveOverlayNode = document.getElementById('laya-live-room-overlay');
        const wasLiveOpen = renderTarget.classList.contains('dy-live-open') || !!(liveOverlayNode && liveOverlayNode.style.display === 'flex');
        const wasLivePreview = renderTarget.classList.contains('dy-live-preview');
        const liveClass = (targetMode === 'mode-mobile-port' && wasLiveOpen)
            ? (' dy-live-open' + (wasLivePreview ? ' dy-live-preview' : ''))
            : '';
        const themeClass = renderTarget.classList.contains('theme-light') ? ' theme-light' : '';
        const fontOsClass = renderTarget.classList.contains('font-os-android')
            ? ' font-os-android'
            : (renderTarget.classList.contains('font-os-ios') ? ' font-os-ios' : '');
        const gmMobLandClass = (targetMode === 'mode-mobile-game' && window.GameHudEngine && window.GameHudEngine.state && window.GameHudEngine.state.mobileOrient === 'land')
            ? ' gm-mobile-orient-land'
            : '';
        renderTarget.className = `player-box ${targetMode} ${currentSkin}${cmtClass}${liveClass}${themeClass}${fontOsClass}${gmMobLandClass}`;

        if (targetMode === 'mode-mobile-land') {
            if (typeof window.switchRightTab === 'function') window.switchRightTab('m-cinema');
            window.PlayerEngine.cropOrient = 'land';
        } else if (targetMode === 'mode-mobile-port') {
            if (typeof window.switchRightTab === 'function') window.switchRightTab('dy');
            window.PlayerEngine.cropOrient = 'port';
            if (swDyLandBox) swDyLandBox.checked = false;
        } else if (targetMode === 'mode-dy-land') {
            if (typeof window.switchRightTab === 'function') window.switchRightTab('dy');
            window.PlayerEngine.cropOrient = 'land';
        } else if (targetMode === 'mode-pc-game') {
            if (typeof window.switchRightTab === 'function') window.switchRightTab('game');
            window.PlayerEngine.cropOrient = 'land';
            if (window.GameHudEngine) {
                window.GameHudEngine.applyTransforms();
                setTimeout(() => window.GameHudEngine.refreshPips(), 30);
            }
        } else if (targetMode === 'mode-mobile-game') {
            if (typeof window.switchRightTab === 'function') window.switchRightTab('game');
            const isLandMob = !!(window.GameHudEngine && window.GameHudEngine.state && window.GameHudEngine.state.mobileOrient === 'land');
            window.PlayerEngine.cropOrient = isLandMob ? 'land' : 'port';
            if (window.GameHudEngine) {
                window.GameHudEngine.applyTransforms();
                setTimeout(() => window.GameHudEngine.refreshPips(), 30);
            }
        } else {
            if (typeof window.switchRightTab === 'function') window.switchRightTab('web');
            window.PlayerEngine.cropOrient = 'land';
        }
        // 切换横/竖屏模式时，取景绿框默认最大化 (100%) 并居中
        if (inMediaScale) inMediaScale.value = 100;
        if (inPosX) inPosX.value = 50;
        if (inPosY) inPosY.value = 50;
        checkMediaAspect();
        updateTransform();
        if (typeof window.updateStageFitScale === 'function') {
            window.updateStageFitScale();
        }
        setTimeout(() => {
            updateTransform();
            if (typeof window.updateStageFitScale === 'function') {
                window.updateStageFitScale();
            }
            if (typeof window.drawWaveform === 'function') window.drawWaveform();
        }, 60);
        if (!window.__isRestoringStorage && typeof window.triggerSaveStorage === 'function') {
            window.triggerSaveStorage();
        }
    }
    window.PlayerEngine.activateViewportMode = activateViewportMode;

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.dataset.mode) {
                activateViewportMode(btn.dataset.mode);
            }
        });
    });

    /* ==========================================================================
       2. 媒体上传、IndexedDB 跨刷新持久化、格式嗅探与剪映时间轴初始化
       ========================================================================== */
    const MEDIA_DB_NAME = 'LayaPlayerMediaCacheDB';
    const MEDIA_STORE_NAME = 'mediaStore';
    const MEDIA_RECORD_KEY = 'activeMedia';
    const MEDIA_STATE_KEY = 'LAYA_LAST_MEDIA_STATE';

    function openMediaCacheDB() {
        return new Promise((resolve, reject) => {
            if (!window.indexedDB) {
                reject(new Error('IndexedDB not supported'));
                return;
            }
            const req = window.indexedDB.open(MEDIA_DB_NAME, 1);
            req.onupgradeneeded = (ev) => {
                const db = ev.target.result;
                if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) {
                    db.createObjectStore(MEDIA_STORE_NAME);
                }
            };
            req.onsuccess = (ev) => resolve(ev.target.result);
            req.onerror = (ev) => reject(ev.target.error);
        });
    }

    window.LayaMediaPersistDB = {
        async saveMedia(blob, mediaType, fileName) {
            try {
                const db = await openMediaCacheDB();
                return await new Promise((resolve, reject) => {
                    const tx = db.transaction(MEDIA_STORE_NAME, 'readwrite');
                    const store = tx.objectStore(MEDIA_STORE_NAME);
                    store.put({
                        blob,
                        mediaType,
                        fileName: fileName || '',
                        savedAt: Date.now()
                    }, MEDIA_RECORD_KEY);
                    tx.oncomplete = () => { db.close(); resolve(true); };
                    tx.onerror = (err) => { db.close(); reject(err); };
                });
            } catch (e) {
                console.warn('IndexedDB saveMedia warning:', e);
                return false;
            }
        },
        async loadMedia() {
            try {
                const db = await openMediaCacheDB();
                return await new Promise((resolve, reject) => {
                    const tx = db.transaction(MEDIA_STORE_NAME, 'readonly');
                    const store = tx.objectStore(MEDIA_STORE_NAME);
                    const req = store.get(MEDIA_RECORD_KEY);
                    req.onsuccess = () => { db.close(); resolve(req.result || null); };
                    req.onerror = (err) => { db.close(); reject(err); };
                });
            } catch (e) {
                return null;
            }
        },
        async clearMedia() {
            try {
                localStorage.removeItem(MEDIA_STATE_KEY);
                const db = await openMediaCacheDB();
                return await new Promise((resolve) => {
                    const tx = db.transaction(MEDIA_STORE_NAME, 'readwrite');
                    const store = tx.objectStore(MEDIA_STORE_NAME);
                    store.delete(MEDIA_RECORD_KEY);
                    tx.oncomplete = () => { db.close(); resolve(true); };
                    tx.onerror = () => { db.close(); resolve(false); };
                });
            } catch (e) {
                return false;
            }
        }
    };

    let lastMediaStateSaveTs = 0;
    function saveMediaPlayStateNow(force = false) {
        if (window.__isResettingAll) return;
        const now = Date.now();
        if (!force && now - lastMediaStateSaveTs < 450) return;
        lastMediaStateSaveTs = now;
        try {
            const state = {
                isVideoMode: !!window.PlayerEngine.isVideoMode,
                currentTime: (previewVideo && isFinite(previewVideo.currentTime)) ? previewVideo.currentTime : 0,
                trimStart: window.PlayerEngine.trimStart || 0,
                trimEnd: window.PlayerEngine.trimEnd || 0,
                userHasTrimmed: !!window.PlayerEngine.userHasTrimmed,
                posX: inPosX ? inPosX.value : '50',
                posY: inPosY ? inPosY.value : '50',
                scale: inMediaScale ? inMediaScale.value : '100',
                fileName: window.__lastUploadedMediaName || ''
            };
            localStorage.setItem(MEDIA_STATE_KEY, JSON.stringify(state));
        } catch (e) {}
    }
    window.PlayerEngine.saveMediaPlayStateNow = () => saveMediaPlayStateNow(true);

    if (previewVideo) {
        previewVideo.addEventListener('timeupdate', () => saveMediaPlayStateNow(false));
        previewVideo.addEventListener('seeked', () => saveMediaPlayStateNow(true));
    }

    function applyLoadedMediaBlob(fileOrBlob, mediaType, fileName, isRestoring = false) {
        if (!fileOrBlob) return;
        window.__lastUploadedMediaName = String(fileName || '').replace(/\.[^.]+$/, '');
        const isVideo = mediaType === 'video';
        let savedPlayState = null;
        if (isRestoring) {
            try {
                const rawSt = localStorage.getItem(MEDIA_STATE_KEY);
                if (rawSt) savedPlayState = JSON.parse(rawSt);
            } catch (e) {}
        }

        if (isVideo) {
            window.PlayerEngine.isVideoMode = true;
            window.PlayerEngine._userExplicitlyPaused = false;
            window.PlayerEngine._stoppedAtClipEnd = false;
            previewImg.style.display = 'none';
            previewVideo.style.display = 'block';
            previewVideo.loop = false;
            previewVideo.playsInline = true;
            // ★ 每次上传或恢复视频时，强制默认开启声音（绝不默认静音！若历史音量被拖到接近 0 则自动拉回 100%）
            userExplicitlyMuted = false;
            _tempAutoplayBlocked = false;
            if (currentVolume <= 0.02) {
                currentVolume = 1.0;
                try { localStorage.setItem(PREVIEW_VOL_STORAGE_KEY, '1'); } catch (e) {}
            }
            setVideoSoundMuted(false, false, true);
            requestAnimationFrame(() => {
                if (typeof window.syncStageVolumeRailPosition === 'function') window.syncStageVolumeRailPosition();
            });
            const curSpeed = selPreviewSpeed ? (parseFloat(selPreviewSpeed.value) || 1.0) : 1.0;
            if (previewVideo.src && previewVideo.src.startsWith('blob:')) {
                URL.revokeObjectURL(previewVideo.src);
            }
            const vidUrl = URL.createObjectURL(fileOrBlob);
            previewVideo.src = vidUrl;
            previewVideo.playbackRate = curSpeed;
            previewVideo.defaultPlaybackRate = curSpeed;
            previewVideo.muted = false;
            previewVideo.volume = currentVolume;

            if (savedPlayState) {
                const restoreMetaHandler = () => {
                    previewVideo.removeEventListener('loadedmetadata', restoreMetaHandler);
                    const vidDur = previewVideo.duration || 99999;
                    if (typeof savedPlayState.currentTime === 'number' && isFinite(savedPlayState.currentTime) && savedPlayState.currentTime > 0 && savedPlayState.currentTime < Math.max(0.2, vidDur - 0.25)) {
                        previewVideo.currentTime = savedPlayState.currentTime;
                    } else {
                        previewVideo.currentTime = 0;
                    }
                    if (inPosX) inPosX.value = 50;
                    if (inPosY) inPosY.value = 50;
                    if (inMediaScale) inMediaScale.value = 100;
                    checkMediaAspect();
                    updateTransform();
                };
                previewVideo.addEventListener('loadedmetadata', restoreMetaHandler);
            } else {
                if (inPosX) inPosX.value = 50;
                if (inPosY) inPosY.value = 50;
                if (inMediaScale) inMediaScale.value = 100;
            }

            const attemptPlayWithSound = () => {
                if (!window.PlayerEngine.isVideoMode || window.PlayerEngine._userExplicitlyPaused) return;
                previewVideo.muted = !!userExplicitlyMuted;
                previewVideo.volume = currentVolume;
                previewVideo.play().then(() => {
                    _tempAutoplayBlocked = false;
                    updatePlayStateUI(true);
                    syncSoundUI();
                }).catch((err) => {
                    // 仅当刷新页面尚未交互、浏览器明确抛出 NotAllowedError 时，临时让画面跑起来并在用户首次触碰页面瞬间自动开声，绝不把静音状态写死！
                    if (err && err.name === 'NotAllowedError' && !userExplicitlyMuted) {
                        _tempAutoplayBlocked = true;
                        previewVideo.muted = true;
                        armFirstGestureAutoUnmute();
                        previewVideo.play().then(() => {
                            updatePlayStateUI(true);
                        }).catch(() => {
                            updatePlayStateUI(false);
                        });
                    } else if (err && err.name === 'AbortError') {
                        setTimeout(() => {
                            if (window.PlayerEngine.isVideoMode && !window.PlayerEngine._userExplicitlyPaused) {
                                previewVideo.muted = !!userExplicitlyMuted;
                                previewVideo.volume = currentVolume;
                                previewVideo.play().then(() => updatePlayStateUI(true)).catch(() => {});
                            }
                        }, 60);
                    } else {
                        updatePlayStateUI(false);
                    }
                });
            };

            if (previewVideo.readyState >= 2) {
                attemptPlayWithSound();
            } else {
                previewVideo.addEventListener('loadeddata', attemptPlayWithSound, { once: true });
            }

            if (jyTrimmerPanel) jyTrimmerPanel.style.display = 'flex';
            buildJianyingTimeline(vidUrl, isRestoring);
            if (!isRestoring) {
                toast('🎬 视频加载成功！已自动开启跨刷新保存（刷新页面视频不会消失，点一键重置可清除）');
            }
        } else {
            window.PlayerEngine.isVideoMode = false;
            window.PlayerEngine._userExplicitlyPaused = true;
            previewVideo.pause();
            previewVideo.style.display = 'none';
            previewImg.style.display = 'block';
            if (jyTrimmerPanel) jyTrimmerPanel.style.display = 'none';
            if (previewImg.src && previewImg.src.startsWith('blob:')) {
                URL.revokeObjectURL(previewImg.src);
            }
            const imgUrl = URL.createObjectURL(fileOrBlob);
            previewImg.src = imgUrl;
            if (cropThumbImg) cropThumbImg.src = imgUrl;
            previewImg.onload = () => {
                const isPortNow = isBoxPortraitHelper(renderTarget);
                window.PlayerEngine.cropOrient = isPortNow ? 'port' : 'land';
                if (isPortNow && swDyLandBox) swDyLandBox.checked = false;
                if (inPosX) inPosX.value = 50;
                if (inPosY) inPosY.value = 50;
                if (inMediaScale) inMediaScale.value = 100;
                checkMediaAspect();
                updateTransform();
                try {
                    const iw = previewImg.naturalWidth || 640;
                    const ih = previewImg.naturalHeight || 360;
                    const c = document.createElement('canvas');
                    c.width = Math.min(480, iw);
                    c.height = Math.round(c.width * (ih / iw)) || 270;
                    c.getContext('2d').drawImage(previewImg, 0, 0, c.width, c.height);
                    const imgFrameUrl = c.toDataURL('image/jpeg', 0.78);
                    window.__lastExtractedVideoFrames = [imgFrameUrl];
                    if (!isRestoring && typeof window.onVideoUploadedForLiveAi === 'function') {
                        window.onVideoUploadedForLiveAi(window.__lastUploadedMediaName || '', [imgFrameUrl]);
                    }
                    if (!isRestoring && window.GameHudEngine && typeof window.GameHudEngine.onMediaUploaded === 'function') {
                        window.GameHudEngine.onMediaUploaded(window.__lastUploadedMediaName || '');
                    }
                } catch (e) {}
            };
            updatePlayStateUI(false);
            if (!isRestoring) {
                toast('🖼️ 图片素材加载成功！（刷新页面不会消失，点一键重置可清除）');
            }
        }
    }

    async function restorePersistedMediaOnBoot() {
        const record = await window.LayaMediaPersistDB.loadMedia();
        if (record && record.blob) {
            applyLoadedMediaBlob(record.blob, record.mediaType || 'video', record.fileName || '', true);
        }
    }

    if (mediaUploader) {
        mediaUploader.addEventListener('click', () => {
            mediaUploader.value = '';
        });
        mediaUploader.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const fileName = file.name || '';
            const fileType = file.type || '';
            const isVideo = fileType.startsWith('video/') || /\.(mp4|webm|mov|m4v|avi|mkv)$/i.test(fileName);
            const mediaType = isVideo ? 'video' : 'image';
            applyLoadedMediaBlob(file, mediaType, fileName, false);
            window.LayaMediaPersistDB.saveMedia(file, mediaType, fileName);
            saveMediaPlayStateNow(true);
            if (typeof window.triggerSaveStorage === 'function') window.triggerSaveStorage();
        });
    }

    /* ==========================================================================
       2.5 剪映风格视频时间轴裁剪器 (图2：刻度尺、胶片缩略图、青色音频波形、区间手柄)
       ========================================================================== */
    function renderJianyingRuler(dur) {
        if (!jyRuler) return;
        jyRuler.innerHTML = '';
        const steps = 6;
        for (let i = 0; i <= steps; i++) {
            const t = (dur / steps) * i;
            const span = document.createElement('span');
            span.className = 'jy-ruler-tick';
            span.textContent = window.PlayerEngine.secToMinSec(t, false);
            jyRuler.appendChild(span);
            if (i < steps) {
                const dot = document.createElement('span');
                dot.className = 'jy-ruler-dot';
                jyRuler.appendChild(dot);
            }
        }
    }

    function renderJianyingWaveform() {
        if (!jyWaveCanvas) return;
        const w = jyWaveCanvas.clientWidth || 720;
        const h = jyWaveCanvas.clientHeight || 22;
        jyWaveCanvas.width = w;
        jyWaveCanvas.height = h;
        const ctx = jyWaveCanvas.getContext('2d');
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(130, 245, 255, 0.55)';
        const barW = 2;
        const gap = 2;
        const midY = h / 2;
        let seed = 42;
        for (let x = 0; x < w; x += barW + gap) {
            seed = (seed * 1664525 + 1013904223) % 4294967296;
            const norm = (seed / 4294967296);
            const env = 0.35 + 0.65 * Math.abs(Math.sin(x * 0.035));
            const amp = Math.max(2, Math.round(norm * env * (h * 0.85)));
            ctx.fillRect(x, midY - amp / 2, barW, amp);
        }
    }

    function getDesiredClipDuration() {
        const selRecSecEl = document.getElementById('sel-record-sec');
        const inCustomSecEl = document.getElementById('in-custom-sec');
        if (selRecSecEl) {
            const val = selRecSecEl.value === 'custom'
                ? (parseFloat(inCustomSecEl ? inCustomSecEl.value : 10) || 10)
                : (parseFloat(selRecSecEl.value) || 10);
            if (val > 0) return val;
        }
        return 10;
    }

    function syncTopDurationControl(clipDur) {
        const selRecSecEl = document.getElementById('sel-record-sec');
        const inCustomSecEl = document.getElementById('in-custom-sec');
        if (!selRecSecEl || !inCustomSecEl) return;
        const rounded = Math.round(clipDur * 10) / 10;
        if (Math.abs(rounded - 5) < 0.05) {
            selRecSecEl.value = '5';
            inCustomSecEl.style.display = 'none';
        } else if (Math.abs(rounded - 10) < 0.05) {
            selRecSecEl.value = '10';
            inCustomSecEl.style.display = 'none';
        } else if (Math.abs(rounded - 15) < 0.05) {
            selRecSecEl.value = '15';
            inCustomSecEl.style.display = 'none';
        } else {
            selRecSecEl.value = 'custom';
            inCustomSecEl.style.display = 'inline-block';
            inCustomSecEl.value = String(Math.max(0.5, rounded));
        }
    }

    function updateJianyingTrimUI() {
        const dur = window.PlayerEngine.videoDuration || 1;
        const start = window.PlayerEngine.trimStart || 0;
        const end = window.PlayerEngine.trimEnd || dur;
        const leftPct = Math.max(0, Math.min(100, (start / dur) * 100));
        const rightPct = Math.max(0, Math.min(100, 100 - (end / dur) * 100));

        if (jySelectionBox) {
            jySelectionBox.style.left = leftPct + '%';
            jySelectionBox.style.right = rightPct + '%';
        }
        if (jyMaskLeft) jyMaskLeft.style.width = leftPct + '%';
        if (jyMaskRight) jyMaskRight.style.width = rightPct + '%';

        const startStr = window.PlayerEngine.secToMinSec(start, true);
        const endStr = window.PlayerEngine.secToMinSec(end, true);
        const clipDur = Math.max(0.1, end - start);

        if (jyDispStart) jyDispStart.textContent = startStr;
        if (jyDispEnd) jyDispEnd.textContent = endStr;
        if (jyDispDur) jyDispDur.textContent = clipDur.toFixed(1) + 's';
        if (jyTipLeft) jyTipLeft.textContent = startStr;
        if (jyTipRight) jyTipRight.textContent = endStr;
        if (jyDispTotal) jyDispTotal.textContent = window.PlayerEngine.secToMinSec(dur, true);

        if (window.PlayerEngine.userHasTrimmed) {
            syncTopDurationControl(clipDur);
        }
        if (typeof window.PlayerEngine.refreshTimeUI === 'function') {
            window.PlayerEngine.refreshTimeUI();
        }
    }

    window.PlayerEngine.applyDropdownDuration = function (sec) {
        const targetSec = Math.max(0.5, Math.round((parseFloat(sec) || 10) * 10) / 10);
        if (!window.PlayerEngine.isVideoMode || !previewVideo) return;
        const dur = (previewVideo.duration && isFinite(previewVideo.duration))
            ? previewVideo.duration
            : (window.PlayerEngine.videoDuration || targetSec);
        const clipLen = Math.min(targetSec, dur);
        let anchorStart = window.PlayerEngine.trimStart || 0;
        if (anchorStart + clipLen > dur) {
            anchorStart = Math.max(0, dur - clipLen);
        }
        window.PlayerEngine.trimStart = anchorStart;
        window.PlayerEngine.trimEnd = Math.min(dur, anchorStart + clipLen);
        window.PlayerEngine.userHasTrimmed = true;
        window.PlayerEngine._allowPlayOutsideTrim = false;
        window.PlayerEngine._stoppedAtClipEnd = false;
        previewVideo.currentTime = window.PlayerEngine.trimStart;
        updateJianyingTrimUI();
        updateJianyingPlayheadUI();
        saveMediaPlayStateNow(true);
    };

    function updateJianyingPlayheadUI() {
        if (!window.PlayerEngine.isVideoMode || !previewVideo) return;
        const dur = window.PlayerEngine.videoDuration || previewVideo.duration || 1;
        const cur = previewVideo.currentTime || 0;
        const pct = Math.max(0, Math.min(100, (cur / dur) * 100));
        if (jyPlayhead) jyPlayhead.style.left = pct + '%';
        if (jyDispCur) jyDispCur.textContent = window.PlayerEngine.secToMinSec(cur, true);
        if (typeof window.__onLiveVideoProgressSync === 'function') {
            try {
                window.__onLiveVideoProgressSync(cur, previewVideo.paused);
            } catch (e) {}
        }
    }

    function buildJianyingTimeline(vidUrl, isRestoring = false) {
        const tempVid = document.createElement('video');
        tempVid.src = vidUrl;
        tempVid.muted = true;
        tempVid.playsInline = true;

        tempVid.addEventListener('loadedmetadata', async () => {
            const dur = (tempVid.duration && isFinite(tempVid.duration)) ? tempVid.duration : 10;
            window.PlayerEngine.videoDuration = dur;
            let restoredTrim = false;
            if (isRestoring) {
                try {
                    const savedState = JSON.parse(localStorage.getItem('LAYA_LAST_MEDIA_STATE') || 'null');
                    if (savedState && savedState.userHasTrimmed && isFinite(savedState.trimStart) && isFinite(savedState.trimEnd) && savedState.trimEnd > savedState.trimStart) {
                        window.PlayerEngine.trimStart = Math.max(0, Math.min(dur - 0.5, Number(savedState.trimStart)));
                        window.PlayerEngine.trimEnd = Math.min(dur, Math.max(window.PlayerEngine.trimStart + 0.5, Number(savedState.trimEnd)));
                        window.PlayerEngine.userHasTrimmed = true;
                        restoredTrim = true;
                    }
                } catch (_e) {}
            }
            if (!restoredTrim) {
                window.PlayerEngine.trimStart = 0;
                window.PlayerEngine.trimEnd = dur;
                window.PlayerEngine.userHasTrimmed = false;
            }
            window.PlayerEngine._allowPlayOutsideTrim = false;

            if (dur > 0 && dur <= 300) {
                const activeSpan = window.PlayerEngine.userHasTrimmed
                    ? Math.max(0.5, window.PlayerEngine.trimEnd - window.PlayerEngine.trimStart)
                    : dur;
                syncTopDurationControl(activeSpan);
            }

            renderJianyingRuler(dur);
            renderJianyingWaveform();
            updateJianyingTrimUI();
            updateJianyingPlayheadUI();
            if (typeof window.PlayerEngine.refreshTimeUI === 'function') {
                window.PlayerEngine.refreshTimeUI();
            }

            // 提取 8 张轻量帧缩略图铺满胶片轨道，完成后立即释放临时解码器防止主视频卡顿
            const thumbCount = 8;
            if (jyFilmstrip) jyFilmstrip.innerHTML = '';
            const thumbDivs = [];
            for (let i = 0; i < thumbCount; i++) {
                const d = document.createElement('div');
                d.className = 'jy-film-thumb';
                if (jyFilmstrip) jyFilmstrip.appendChild(d);
                thumbDivs.push(d);
            }

            const c = document.createElement('canvas');
            const vw = tempVid.videoWidth || 640;
            const vh = tempVid.videoHeight || 360;
            c.width = 128;
            c.height = Math.round(128 * (vh / vw)) || 72;
            const ctx = c.getContext('2d');
            const aiFrames = [];

            for (let i = 0; i < thumbCount; i++) {
                if (window.__isExportRecording) break;
                const seekTime = Math.min(dur - 0.05, Math.max(0.05, ((i + 0.5) / thumbCount) * dur));
                await new Promise((resolve) => {
                    const timer = setTimeout(resolve, 180);
                    const onSeeked = () => {
                        clearTimeout(timer);
                        tempVid.removeEventListener('seeked', onSeeked);
                        try {
                            ctx.drawImage(tempVid, 0, 0, c.width, c.height);
                            const dataUrl = c.toDataURL('image/jpeg', 0.6);
                            if (thumbDivs[i]) thumbDivs[i].style.backgroundImage = `url(${dataUrl})`;
                            if (i === 0 || i === 3 || i === 6) {
                                const bigC = document.createElement('canvas');
                                bigC.width = Math.min(480, vw);
                                bigC.height = Math.round(bigC.width * (vh / vw)) || 270;
                                bigC.getContext('2d').drawImage(tempVid, 0, 0, bigC.width, bigC.height);
                                const bigUrl = bigC.toDataURL('image/jpeg', 0.78);
                                aiFrames.push(bigUrl);
                                if (i === 0 && cropThumbImg) {
                                    cropThumbImg.src = bigUrl;
                                }
                            }
                        } catch (e) {}
                        resolve();
                    };
                    tempVid.addEventListener('seeked', onSeeked);
                    tempVid.currentTime = seekTime;
                });
            }

            window.__lastExtractedVideoFrames = aiFrames;
            if (!isRestoring && typeof window.onVideoUploadedForLiveAi === 'function') {
                try {
                    window.onVideoUploadedForLiveAi(window.__lastUploadedMediaName || '', aiFrames);
                } catch (e) {}
            }
            if (!isRestoring && window.GameHudEngine && typeof window.GameHudEngine.onMediaUploaded === 'function') {
                try {
                    window.GameHudEngine.onMediaUploaded(window.__lastUploadedMediaName || '');
                } catch (e) {}
            }

            // 彻底释放临时视频解码器，避免与主预览视频争抢硬件加速管线导致卡顿
            try {
                tempVid.pause();
                tempVid.removeAttribute('src');
                tempVid.load();
            } catch (e) {}
        }, { once: true });
    }

    // 剪映手柄与播放指针拖拽交互
    let jyDragMode = null; // 'left' | 'right' | 'range' | 'playhead'
    let jyRangeDragStartX = 0;
    let jyRangeDragStartTime = 0;
    let jyRangeInitialStart = 0;
    let jyRangeInitialEnd = 0;
    let jyRangeHasMoved = false;

    function getTrackTimeFromClientX(clientX) {
        if (!jyTrackMain) return 0;
        const rect = jyTrackMain.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / (rect.width || 1)));
        const dur = window.PlayerEngine.videoDuration || previewVideo.duration || 1;
        return ratio * dur;
    }

    if (jyHandleLeft) {
        jyHandleLeft.addEventListener('mousedown', (e) => {
            jyDragMode = 'left';
            jyRangeInitialStart = window.PlayerEngine.trimStart || 0;
            jyRangeInitialEnd = window.PlayerEngine.trimEnd || window.PlayerEngine.videoDuration || 1;
            window.PlayerEngine.userHasTrimmed = true;
            window.PlayerEngine._allowPlayOutsideTrim = false;
            window.PlayerEngine._stoppedAtClipEnd = false;
            jyHandleLeft.classList.add('dragging');
            e.stopPropagation();
            e.preventDefault();
        });
    }
    if (jyHandleRight) {
        jyHandleRight.addEventListener('mousedown', (e) => {
            jyDragMode = 'right';
            jyRangeInitialStart = window.PlayerEngine.trimStart || 0;
            jyRangeInitialEnd = window.PlayerEngine.trimEnd || window.PlayerEngine.videoDuration || 1;
            window.PlayerEngine.userHasTrimmed = true;
            window.PlayerEngine._allowPlayOutsideTrim = true;
            window.PlayerEngine._stoppedAtClipEnd = false;
            jyHandleRight.classList.add('dragging');
            e.stopPropagation();
            e.preventDefault();
        });
    }
    if (jySelectionBox) {
        jySelectionBox.addEventListener('mousedown', (e) => {
            if (e.target === jyHandleLeft || e.target === jyHandleRight || (jyHandleLeft && jyHandleLeft.contains(e.target)) || (jyHandleRight && jyHandleRight.contains(e.target))) {
                return;
            }
            window.PlayerEngine._stoppedAtClipEnd = false;
            const dur = window.PlayerEngine.videoDuration || previewVideo.duration || 1;
            const curStart = window.PlayerEngine.trimStart || 0;
            const curEnd = window.PlayerEngine.trimEnd || dur;
            // 若当前已裁剪出子区间，支持直接按住选框整体左右平移（保持选定秒数如 10s 不变）
            if (curEnd - curStart < dur - 0.2) {
                jyDragMode = 'range';
                jyRangeDragStartX = e.clientX;
                jyRangeDragStartTime = getTrackTimeFromClientX(e.clientX);
                jyRangeInitialStart = curStart;
                jyRangeInitialEnd = curEnd;
                jyRangeHasMoved = false;
                jySelectionBox.classList.add('dragging');
                e.stopPropagation();
                e.preventDefault();
            }
        });
    }
    if (jyPlayhead) {
        jyPlayhead.addEventListener('mousedown', (e) => {
            jyDragMode = 'playhead';
            window.PlayerEngine._allowPlayOutsideTrim = true;
            window.PlayerEngine._stoppedAtClipEnd = false;
            e.stopPropagation();
            e.preventDefault();
        });
    }
    if (jyTrackMain) {
        jyTrackMain.addEventListener('mousedown', (e) => {
            if (e.target === jyHandleLeft || e.target === jyHandleRight) return;
            jyDragMode = 'playhead';
            window.PlayerEngine._stoppedAtClipEnd = false;
            const t = getTrackTimeFromClientX(e.clientX);
            const range = window.PlayerEngine.getTrimRange();
            window.PlayerEngine._allowPlayOutsideTrim = (t < range.start || t >= range.end - 0.1);
            if (previewVideo && window.PlayerEngine.isVideoMode) {
                previewVideo.currentTime = t;
                updateJianyingPlayheadUI();
                syncPreviewVideoProgress();
            }
        });
    }

    window.addEventListener('mousemove', (e) => {
        if (!jyDragMode || !window.PlayerEngine.isVideoMode) return;
        const t = getTrackTimeFromClientX(e.clientX);
        const dur = window.PlayerEngine.videoDuration || previewVideo.duration || 1;
        const minClip = Math.min(1.0, dur);

        if (jyDragMode === 'left') {
            const newStart = Math.max(0, Math.min(t, dur - minClip));
            let curEnd = window.PlayerEngine.trimEnd || dur;
            if (newStart >= curEnd - minClip) {
                const prevSpan = Math.max(minClip, (jyRangeInitialEnd - jyRangeInitialStart) || getDesiredClipDuration());
                curEnd = Math.min(dur, newStart + prevSpan);
                window.PlayerEngine.trimEnd = curEnd;
            }
            window.PlayerEngine.trimStart = Math.min(newStart, curEnd - minClip);
            previewVideo.currentTime = window.PlayerEngine.trimStart;
            updateJianyingTrimUI();
            updateJianyingPlayheadUI();
        } else if (jyDragMode === 'right') {
            const newEnd = Math.min(dur, Math.max(t, minClip));
            let curStart = window.PlayerEngine.trimStart || 0;
            if (newEnd <= curStart + minClip) {
                const prevSpan = Math.max(minClip, (jyRangeInitialEnd - jyRangeInitialStart) || getDesiredClipDuration());
                curStart = Math.max(0, newEnd - prevSpan);
                window.PlayerEngine.trimStart = curStart;
            }
            window.PlayerEngine.trimEnd = Math.max(newEnd, curStart + minClip);
            previewVideo.currentTime = window.PlayerEngine.trimEnd;
            updateJianyingTrimUI();
            updateJianyingPlayheadUI();
        } else if (jyDragMode === 'range') {
            if (Math.abs(e.clientX - jyRangeDragStartX) > 3) {
                jyRangeHasMoved = true;
            }
            if (jyRangeHasMoved) {
                const span = Math.max(minClip, jyRangeInitialEnd - jyRangeInitialStart);
                const delta = t - jyRangeDragStartTime;
                let newStart = jyRangeInitialStart + delta;
                if (newStart < 0) newStart = 0;
                if (newStart + span > dur) newStart = Math.max(0, dur - span);
                window.PlayerEngine.trimStart = newStart;
                window.PlayerEngine.trimEnd = Math.min(dur, newStart + span);
                window.PlayerEngine.userHasTrimmed = true;
                window.PlayerEngine._allowPlayOutsideTrim = false;
                previewVideo.currentTime = newStart;
                updateJianyingTrimUI();
                updateJianyingPlayheadUI();
            }
        } else if (jyDragMode === 'playhead') {
            const clampedT = Math.max(0, Math.min(dur, t));
            const range = window.PlayerEngine.getTrimRange();
            window.PlayerEngine._allowPlayOutsideTrim = (clampedT < range.start || clampedT >= range.end - 0.1);
            previewVideo.currentTime = clampedT;
            updateJianyingPlayheadUI();
        }
    });

    window.addEventListener('mouseup', (e) => {
        if (!jyDragMode) return;
        const finishedMode = jyDragMode;
        jyDragMode = null;
        if (jyHandleLeft) jyHandleLeft.classList.remove('dragging');
        if (jyHandleRight) jyHandleRight.classList.remove('dragging');
        if (jySelectionBox) jySelectionBox.classList.remove('dragging');

        if (finishedMode === 'right') {
            // 拖动右把手松开后，将播放指针回到裁剪起点，避免停留在终点导致下一帧自动跳回或误触设为起点变成0.3s
            window.PlayerEngine._allowPlayOutsideTrim = false;
            if (previewVideo && window.PlayerEngine.isVideoMode) {
                previewVideo.currentTime = window.PlayerEngine.trimStart || 0;
                updateJianyingPlayheadUI();
            }
        } else if (finishedMode === 'range' && !jyRangeHasMoved) {
            // 若在选框内部仅点击未拖拽，则将播放指针定位到点击处
            const clickT = getTrackTimeFromClientX(e.clientX);
            if (previewVideo && window.PlayerEngine.isVideoMode) {
                window.PlayerEngine._allowPlayOutsideTrim = false;
                previewVideo.currentTime = clickT;
                updateJianyingPlayheadUI();
            }
        }
        saveMediaPlayStateNow(true);
    });

    if (jyBtnPlay) {
        jyBtnPlay.addEventListener('click', () => togglePlayback());
    }
    if (jyBtnSetIn) {
        jyBtnSetIn.addEventListener('click', () => {
            if (!window.PlayerEngine.isVideoMode) return;
            const dur = window.PlayerEngine.videoDuration || previewVideo.duration || 1;
            const cur = Math.max(0, Math.min(dur - 0.5, previewVideo.currentTime || 0));
            const prevEnd = window.PlayerEngine.trimEnd || dur;
            const prevSpan = prevEnd - (window.PlayerEngine.trimStart || 0);
            const desiredSpan = (window.PlayerEngine.userHasTrimmed && prevSpan >= 1.0 && prevSpan < dur - 0.5)
                ? prevSpan
                : getDesiredClipDuration();

            window.PlayerEngine.trimStart = cur;
            // 若新起点大于等于原终点（或距离过近），自动将终点向后顺延选定秒数（如 10s），绝不压缩成 0.3s
            if (cur >= prevEnd - 0.8) {
                window.PlayerEngine.trimEnd = Math.min(dur, cur + desiredSpan);
                if (window.PlayerEngine.trimEnd - window.PlayerEngine.trimStart < 1.0) {
                    window.PlayerEngine.trimStart = Math.max(0, window.PlayerEngine.trimEnd - Math.min(desiredSpan, dur));
                }
            }
            window.PlayerEngine.userHasTrimmed = true;
            window.PlayerEngine._allowPlayOutsideTrim = false;
            window.PlayerEngine._stoppedAtClipEnd = false;
            updateJianyingTrimUI();
            saveMediaPlayStateNow(true);
            const clipDur = (window.PlayerEngine.trimEnd - window.PlayerEngine.trimStart).toFixed(1);
            toast(`✂️ 已设起点 ${window.PlayerEngine.secToMinSec(window.PlayerEngine.trimStart, true)}（当前区间 ${clipDur}s）`);
        });
    }
    if (jyBtnSetOut) {
        jyBtnSetOut.addEventListener('click', () => {
            if (!window.PlayerEngine.isVideoMode) return;
            const dur = window.PlayerEngine.videoDuration || previewVideo.duration || 1;
            const cur = Math.max(0, Math.min(dur, previewVideo.currentTime || 0));
            const prevStart = window.PlayerEngine.trimStart || 0;
            const prevSpan = (window.PlayerEngine.trimEnd || dur) - prevStart;
            const desiredSpan = (window.PlayerEngine.userHasTrimmed && prevSpan >= 1.0 && prevSpan < dur - 0.5)
                ? prevSpan
                : getDesiredClipDuration();

            if (cur <= prevStart + 0.8) {
                // 若游标在起点之前或重合，自动按期望时长（如10s）向前推导起点或向后顺延终点，绝不缩成 0.3s
                if (cur >= 1.5) {
                    window.PlayerEngine.trimEnd = cur;
                    window.PlayerEngine.trimStart = Math.max(0, cur - desiredSpan);
                } else {
                    window.PlayerEngine.trimStart = cur;
                    window.PlayerEngine.trimEnd = Math.min(dur, cur + desiredSpan);
                }
            } else {
                window.PlayerEngine.trimEnd = cur;
            }
            window.PlayerEngine.userHasTrimmed = true;
            window.PlayerEngine._allowPlayOutsideTrim = false;
            window.PlayerEngine._stoppedAtClipEnd = false;
            previewVideo.currentTime = window.PlayerEngine.trimStart;
            updateJianyingTrimUI();
            updateJianyingPlayheadUI();
            saveMediaPlayStateNow(true);
            const clipDur = (window.PlayerEngine.trimEnd - window.PlayerEngine.trimStart).toFixed(1);
            toast(`✂️ 已设终点 ${window.PlayerEngine.secToMinSec(window.PlayerEngine.trimEnd, true)}（共截取 ${clipDur}s）`);
        });
    }
    if (jyBtnReset) {
        jyBtnReset.addEventListener('click', () => {
            if (!window.PlayerEngine.isVideoMode) return;
            window.PlayerEngine.trimStart = 0;
            window.PlayerEngine.trimEnd = window.PlayerEngine.videoDuration || previewVideo.duration || 1;
            window.PlayerEngine.userHasTrimmed = false;
            window.PlayerEngine._allowPlayOutsideTrim = false;
            window.PlayerEngine._stoppedAtClipEnd = false;
            updateJianyingTrimUI();
            saveMediaPlayStateNow(true);
            toast('✂️ 已恢复完整视频导出区间');
        });
    }
    [jyBtnMute, jyBtnMuteRight, jyBtnMuteToolbar].forEach(btn => {
        if (!btn) return;
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleTimelineMuteButton();
            btn.blur();
        });
    });

    /* ==========================================================================
       2.8 取景边框横竖自由切换 (竖着框 9:16 / 横着框 16:9) & 全屏观看联动
       ========================================================================== */
    function checkMediaAspect() {
        const orient = window.PlayerEngine.cropOrient || 'land';
        const isPortMode = isBoxPortraitHelper(renderTarget);
        const dims = window.PlayerEngine.getMediaNaturalDimensions();
        const isLandscapeMedia = dims.width >= dims.height;

        if (btnCropOrientPort) btnCropOrientPort.classList.toggle('active', orient === 'port');
        if (btnCropOrientLand) btnCropOrientLand.classList.toggle('active', orient === 'land');
        if (selCropOrient && selCropOrient.value !== orient) selCropOrient.value = orient;
        if (isPortMode && swDyLandBox) swDyLandBox.checked = (orient === 'land');

        if (isPortMode) {
            renderTarget.classList.remove('land-port-box');
            if (orient === 'land') {
                renderTarget.classList.add('port-land-box');
                if (dyFullscreenPill) dyFullscreenPill.style.display = 'inline-flex';
            } else {
                renderTarget.classList.remove('port-land-box');
                if (dyFullscreenPill) dyFullscreenPill.style.display = isLandscapeMedia ? 'inline-flex' : 'none';
            }
        } else {
            renderTarget.classList.remove('port-land-box');
            if (dyFullscreenPill) dyFullscreenPill.style.display = 'none';
            if (orient === 'port') {
                renderTarget.classList.add('land-port-box');
            } else {
                renderTarget.classList.remove('land-port-box');
            }
        }
    }
    window.PlayerEngine.checkMediaAspect = checkMediaAspect;

    function ensureGreenBoxMovable() {
        // 默认保持 100% 最大化撑满可用取景范围（拖拽绿框时由 startGreenBoxDrag 自动按需解锁移动）
    }

    function setCropOrientation(orient, showMsg = false) {
        window.PlayerEngine.cropOrient = (orient === 'port') ? 'port' : 'land';
        if (inMediaScale) inMediaScale.value = 100;
        if (inPosX) inPosX.value = 50;
        if (inPosY) inPosY.value = 50;
        checkMediaAspect();
        updateTransform();
        setTimeout(updateTransform, 50);
        if (showMsg) {
            toast(orient === 'port'
                ? '📱 已切换为：竖着取景框 (9:16)，已默认最大化！'
                : '🖼️ 已切换为：横着取景框 (16:9)，已默认最大化！');
        }
        if (typeof window.triggerSaveStorage === 'function') window.triggerSaveStorage();
    }
    window.PlayerEngine.setCropOrientation = setCropOrientation;

    if (btnCropOrientPort) {
        btnCropOrientPort.addEventListener('click', () => setCropOrientation('port', true));
    }
    if (btnCropOrientLand) {
        btnCropOrientLand.addEventListener('click', () => setCropOrientation('land', true));
    }
    if (selCropOrient) {
        selCropOrient.addEventListener('change', (e) => setCropOrientation(e.target.value, true));
    }

    previewVideo.addEventListener('loadedmetadata', () => {
        const isPortMode = isBoxPortraitHelper(renderTarget);
        // 严格跟随当前画幅模式：手机竖屏默认竖屏取景框 (9:16)，横屏模式默认横屏取景框 (16:9)，且默认最大化 (100%)
        window.PlayerEngine.cropOrient = isPortMode ? 'port' : 'land';
        if (isPortMode && swDyLandBox) swDyLandBox.checked = false;
        if (inMediaScale) inMediaScale.value = 100;
        if (inPosX) inPosX.value = 50;
        if (inPosY) inPosY.value = 50;
        checkMediaAspect();
        updateTransform();
        const realDur = (previewVideo.duration && isFinite(previewVideo.duration) && previewVideo.duration > 0)
            ? previewVideo.duration
            : (window.PlayerEngine.videoDuration || 15);
        if (typeof window.randomizeViralMetricsByDuration === 'function') {
            window.randomizeViralMetricsByDuration(realDur, true);
        }
        syncPreviewVideoProgress();
    });

    if (swDyLandBox) {
        swDyLandBox.addEventListener('change', () => {
            setCropOrientation(swDyLandBox.checked ? 'land' : 'port', true);
        });
    }

    // 点击竖屏中央的「全屏观看」胶囊 -> 画面直接变成横屏全屏预览 (mode-dy-land)
    if (dyFullscreenPill) {
        dyFullscreenPill.addEventListener('click', () => {
            activateViewportMode('mode-dy-land');
            toast('🔄 已进入全屏观看模式 (16:9横屏)，右侧面板可自由输入片名并开关所有控件！');
        });
    }
    if (btnEnterDyFullscreen) {
        btnEnterDyFullscreen.addEventListener('click', () => {
            activateViewportMode('mode-dy-land');
            toast('🔄 已切换为全屏观看横屏模式');
        });
    }
    // 点击左上角返回箭头 < 或右侧返回按钮 -> 回到手机竖屏社区
    if (dylBtnBack) {
        dylBtnBack.addEventListener('click', () => {
            activateViewportMode('mode-mobile-port');
            toast('📱 已退出全屏，返回手机竖屏社区');
        });
    }
    if (btnExitDyFullscreen) {
        btnExitDyFullscreen.addEventListener('click', () => {
            activateViewportMode('mode-mobile-port');
            toast('📱 已返回手机竖屏社区');
        });
    }

    /* ==========================================================================
       3. 播放与暂停状态双向联动
       ========================================================================== */
    function updatePlayStateUI(isPlaying) {
        if (jyBtnPlay) jyBtnPlay.textContent = isPlaying ? '❚❚' : '▶';
        if (dylSvgPause) dylSvgPause.style.display = isPlaying ? 'block' : 'none';
        if (dylSvgPlay) dylSvgPlay.style.display = isPlaying ? 'none' : 'block';
        if (isPlaying) {
            if (iconBotPlay) iconBotPlay.style.display = 'none';
            if (iconBotPause) iconBotPause.style.display = 'block';
            if (iconCenterPlay) iconCenterPlay.style.display = 'none';
            if (iconCenterPause) iconCenterPause.style.display = 'flex';
            if (dispCenterPill) dispCenterPill.textContent = '點擊暫停播放';
            if (mIconPlay) mIconPlay.style.display = 'none';
            if (mIconPause) mIconPause.style.display = 'flex';
            if (mCenterIconPlay) mCenterIconPlay.style.display = 'none';
            if (mCenterIconPause) mCenterIconPause.style.display = 'flex';
            if (swMAutoSub && swMAutoSub.checked && mDispSubTitle) {
                mDispSubTitle.textContent = '正在播放 · 橫屏播放';
                if (inMSubTitle) inMSubTitle.value = '正在播放 · 橫屏播放';
            }
        } else {
            if (iconBotPlay) iconBotPlay.style.display = 'block';
            if (iconBotPause) iconBotPause.style.display = 'none';
            if (iconCenterPlay) iconCenterPlay.style.display = 'block';
            if (iconCenterPause) iconCenterPause.style.display = 'none';
            if (dispCenterPill) dispCenterPill.textContent = '點擊繼續播放';
            if (mIconPlay) mIconPlay.style.display = 'block';
            if (mIconPause) mIconPause.style.display = 'none';
            if (mCenterIconPlay) mCenterIconPlay.style.display = 'block';
            if (mCenterIconPause) mCenterIconPause.style.display = 'none';
            if (swMAutoSub && swMAutoSub.checked && mDispSubTitle) {
                mDispSubTitle.textContent = '正在暫停 · 橫屏播放';
                if (inMSubTitle) inMSubTitle.value = '正在暫停 · 橫屏播放';
            }
        }
    }
    window.PlayerEngine.updatePlayStateUI = updatePlayStateUI;

    function ensureVideoPlayingIfActive(forceResume = false) {
        if (!window.PlayerEngine.isVideoMode || !previewVideo || !previewVideo.src) return;
        if (window.__isExportRecording || window.__isOcrScanning) return;
        if (window.PlayerEngine._stoppedAtClipEnd) return;
        if (forceResume) {
            window.PlayerEngine._userExplicitlyPaused = false;
        }
        if (window.PlayerEngine._userExplicitlyPaused) return;
        if (previewVideo.paused) {
            const range = window.PlayerEngine.getTrimRange();
            if (previewVideo.currentTime < range.start || previewVideo.currentTime >= range.end - 0.05) {
                try { previewVideo.currentTime = range.start; } catch (e) {}
            }
            previewVideo.muted = !!userExplicitlyMuted;
            previewVideo.volume = currentVolume;
            previewVideo.play().then(() => {
                _tempAutoplayBlocked = false;
                updatePlayStateUI(true);
            }).catch((err) => {
                if (err && err.name === 'NotAllowedError' && !userExplicitlyMuted) {
                    _tempAutoplayBlocked = true;
                    previewVideo.muted = true;
                    armFirstGestureAutoUnmute();
                    previewVideo.play().then(() => updatePlayStateUI(true)).catch(() => {});
                }
            });
        }
    }
    window.PlayerEngine.ensureVideoPlayingIfActive = ensureVideoPlayingIfActive;

    function togglePlayback() {
        if (!window.PlayerEngine.isVideoMode) {
            const currentlyPaused = mIconPlay ? (mIconPlay.style.display !== 'none') : true;
            updatePlayStateUI(currentlyPaused);
            toast(currentlyPaused ? '已切換圖標為：播放狀態 (❚❚)' : '已切換圖標為：暫停狀態 (▶)');
            return;
        }
        if (previewVideo.paused) {
            window.PlayerEngine._userExplicitlyPaused = false;
            window.PlayerEngine._stoppedAtClipEnd = false;
            _tempAutoplayBlocked = false;
            previewVideo.muted = !!userExplicitlyMuted;
            previewVideo.volume = currentVolume;
            const range = window.PlayerEngine.getTrimRange();
            if (previewVideo.currentTime < range.start || previewVideo.currentTime >= range.end - 0.08) {
                previewVideo.currentTime = range.start;
            }
            previewVideo.play().then(() => updatePlayStateUI(true)).catch(console.warn);
        } else {
            window.PlayerEngine._userExplicitlyPaused = true;
            previewVideo.pause();
            updatePlayStateUI(false);
        }
    }
    window.PlayerEngine.togglePlayback = togglePlayback;

    // ★ 全局空格键（Space）独占播放/暂停控制：
    // 除了正在文字输入框（textarea / 文本类 input / contenteditable）打字以外，
    // 无论当前焦点停留在哪个按钮、开关、下拉框或滑块上，按空格键一律禁止触发其他控件或滚动页面，只能用于视频播放和暂停！
    function isActivelyTypingText(el) {
        if (!el || !el.tagName) return false;
        const tag = el.tagName.toUpperCase();
        if (tag === 'TEXTAREA') return !el.readOnly && !el.disabled;
        if (el.isContentEditable) return true;
        if (tag === 'INPUT') {
            const tp = String(el.type || 'text').toLowerCase();
            const textTypes = ['text', 'password', 'search', 'url', 'email', 'tel', 'number'];
            return textTypes.includes(tp) && !el.readOnly && !el.disabled;
        }
        return false;
    }

    window.addEventListener('keydown', (e) => {
        const isSpace = (e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar');
        if (!isSpace) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const activeEl = document.activeElement;
        if (isActivelyTypingText(e.target) || isActivelyTypingText(activeEl)) return;

        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();

        // 若焦点停留在按钮/勾选框/下拉框/滑块上，立即移出焦点，防止松开空格时误点按钮
        if (activeEl && activeEl !== document.body && typeof activeEl.blur === 'function' && !isActivelyTypingText(activeEl)) {
            try { activeEl.blur(); } catch (_err) {}
        }

        if (e.repeat || window.__isExportRecording) return;
        togglePlayback();
    }, true);

    window.addEventListener('keyup', (e) => {
        const isSpace = (e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar');
        if (!isSpace) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (isActivelyTypingText(e.target) || isActivelyTypingText(document.activeElement)) return;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
    }, true);

    if (btnTogglePlayback) btnTogglePlayback.addEventListener('click', togglePlayback);
    if (btnBotPlayState) btnBotPlayState.addEventListener('click', togglePlayback);
    if (mBtnTogglePlay) mBtnTogglePlay.addEventListener('click', togglePlayback);
    if (mBtnCenterPlay) mBtnCenterPlay.addEventListener('click', togglePlayback);
    if (dylBtnCenterPlay) dylBtnCenterPlay.addEventListener('click', togglePlayback);

    /* ==========================================================================
       4. 三端时间码、虚拟超长总时长进度条与播完即停同步系统
       ========================================================================== */
    const swMSyncVideoTime = document.getElementById('sw-m-sync-video-time');
    const inMStartTime = document.getElementById('in-m-start-time');
    const inMTotalTime = document.getElementById('in-m-total-time');
    const inMProgress = document.getElementById('in-m-progress');
    const txtMProgress = document.getElementById('txt-m-progress');
    const inMBuffer = document.getElementById('in-m-buffer');
    const txtMBuffer = document.getElementById('txt-m-buffer');
    const inDylStartTime = document.getElementById('in-dyl-start-time');
    const inDylTotalTime = document.getElementById('in-dyl-total-time');
    const inDylProgress = document.getElementById('in-dyl-progress');
    const txtDylProgress = document.getElementById('txt-dyl-progress');
    const txtVirtualRangeWeb = document.getElementById('txt-virtual-range-web');
    const txtVirtualRangeM = document.getElementById('txt-virtual-range-m');
    const txtVirtualRangeDyl = document.getElementById('txt-virtual-range-dyl');
    const btnRandomTime = document.getElementById('btn-random-time');

    function getActiveClipSpanSec() {
        if (window.PlayerEngine.isVideoMode && previewVideo) {
            const range = window.PlayerEngine.getTrimRange();
            if (range && range.duration > 0) {
                return Math.max(1, Math.round(range.duration));
            }
        }
        return 20;
    }

    function updateVirtualRangeHintUI(baseStartSec, totalSec) {
        const clipSpan = getActiveClipSpanSec();
        const endSec = Math.min(totalSec, baseStartSec + clipSpan);
        const startStr = window.PlayerEngine.secToTime(baseStartSec);
        const endStr = window.PlayerEngine.secToTime(endSec);
        const totalStr = window.PlayerEngine.secToTime(totalSec);
        const msg = `虚拟播放范围：${startStr} ～ ${endStr}（片段 ${clipSpan}秒 / 总长 ${totalStr}，走完即停）`;
        if (txtVirtualRangeWeb) txtVirtualRangeWeb.textContent = msg;
        if (txtVirtualRangeM) txtVirtualRangeM.textContent = msg;
        if (txtVirtualRangeDyl) txtVirtualRangeDyl.textContent = msg;
    }

    function syncAllProgressBars(pct) {
        const clamped = Math.min(100, Math.max(0, Number(pct) || 0));
        const widthStr = clamped.toFixed(3) + '%';
        const sliderVal = Number(clamped.toFixed(1));
        const labelStr = (clamped % 1 === 0 ? Math.round(clamped) : clamped.toFixed(1).replace(/\.0$/, '')) + '%';
        if (dispProgressBar) dispProgressBar.style.width = widthStr;
        if (mDispProgress) mDispProgress.style.width = widthStr;
        if (dyTinyFill) dyTinyFill.style.width = widthStr;
        if (dylProgressFill) dylProgressFill.style.width = widthStr;
        if (inProgress) inProgress.value = sliderVal;
        if (inMProgress) inMProgress.value = sliderVal;
        if (inDylProgress) inDylProgress.value = sliderVal;
        if (txtProgress) txtProgress.textContent = labelStr;
        if (txtMProgress) txtMProgress.textContent = labelStr;
        if (txtDylProgress) txtDylProgress.textContent = labelStr;

        const curBuf = inBuffer ? (parseFloat(inBuffer.value) || 0) : 68;
        if (curBuf < clamped + 2) {
            syncAllBufferBars(Math.min(100, Math.round(clamped + 12)));
        }
    }

    function syncAllBufferBars(pct) {
        const clamped = Math.min(100, Math.max(0, Number(pct) || 0));
        const widthStr = clamped + '%';
        if (dispBufferBar) dispBufferBar.style.width = widthStr;
        if (mDispBuffer) mDispBuffer.style.width = widthStr;
        if (dyTinyBuffer) dyTinyBuffer.style.width = widthStr;
        if (inBuffer) inBuffer.value = clamped;
        if (inMBuffer) inMBuffer.value = clamped;
        if (txtBuffer) txtBuffer.textContent = widthStr;
        if (txtMBuffer) txtMBuffer.textContent = widthStr;
    }

    let __lastRefreshedTimeSig = '';
    function refreshTimeUI(overrideCurSec = null) {
        const baseStart = window.PlayerEngine.timeToSec(inStartTime ? inStartTime.value : '00:04:07');
        const clipSpan = getActiveClipSpanSec();
        const rawTotal = window.PlayerEngine.timeToSec(inTotalTime ? inTotalTime.value : '02:06:21');
        const t = Math.max(baseStart + clipSpan, rawTotal || 7200);
        const s = (overrideCurSec !== null && isFinite(overrideCurSec))
            ? Math.max(0, Math.floor(overrideCurSec))
            : baseStart;
        const nextSig = `${s}|${t}|${baseStart}|${clipSpan}`;
        if (nextSig === __lastRefreshedTimeSig) return;
        __lastRefreshedTimeSig = nextSig;

        if (dispTime) {
            const nextTxt = `${window.PlayerEngine.secToTime(s)} / ${window.PlayerEngine.secToTime(t)}`;
            if (dispTime.textContent !== nextTxt) dispTime.textContent = nextTxt;
        }
        if (mDispTime) {
            const nextShort = `${window.PlayerEngine.secToShortTime(s)} / ${window.PlayerEngine.secToShortTime(t)}`;
            if (mDispTime.textContent !== nextShort) mDispTime.textContent = nextShort;
        }
        if (dylDispCur) {
            const nextCur = window.PlayerEngine.formatVirtualTimeForDyl(s, t);
            if (dylDispCur.textContent !== nextCur) dylDispCur.textContent = nextCur;
        }
        if (dylDispDur) {
            const nextDur = window.PlayerEngine.formatVirtualTimeForDyl(t, t);
            if (dylDispDur.textContent !== nextDur) dylDispDur.textContent = nextDur;
        }
        updateVirtualRangeHintUI(baseStart, t);
    }
    window.PlayerEngine.refreshTimeUI = refreshTimeUI;

    function applyStartAndTotalTime(startStr, totalStr, save = true, isTyping = false) {
        if (startStr !== null && startStr !== undefined) {
            if (inStartTime && inStartTime.value !== startStr) inStartTime.value = startStr;
            if (inMStartTime && inMStartTime.value !== startStr) inMStartTime.value = startStr;
            if (inDylStartTime && inDylStartTime.value !== startStr) inDylStartTime.value = startStr;
        }
        if (totalStr !== null && totalStr !== undefined) {
            if (inTotalTime && inTotalTime.value !== totalStr) inTotalTime.value = totalStr;
            if (inMTotalTime && inMTotalTime.value !== totalStr) inMTotalTime.value = totalStr;
            if (inDylTotalTime && inDylTotalTime.value !== totalStr) inDylTotalTime.value = totalStr;
        }
        const wasStoppedAtClipEnd = !!window.PlayerEngine._stoppedAtClipEnd;
        window.PlayerEngine._stoppedAtClipEnd = false;
        const clipSpan = getActiveClipSpanSec();
        let startSec = window.PlayerEngine.timeToSec(inStartTime ? inStartTime.value : '00:04:07');
        let totalSec = window.PlayerEngine.timeToSec(inTotalTime ? inTotalTime.value : '02:06:21');
        if (totalSec > 0) {
            if (!isTyping && startSec > Math.max(0, totalSec - clipSpan)) {
                startSec = Math.max(0, totalSec - clipSpan);
                const fixedStart = window.PlayerEngine.secToTime(startSec);
                if (inStartTime) inStartTime.value = fixedStart;
                if (inMStartTime) inMStartTime.value = fixedStart;
                if (inDylStartTime) inDylStartTime.value = fixedStart;
            }
            const effTotal = Math.max(startSec + clipSpan, totalSec);
            if ((startStr !== null && startStr !== undefined || wasStoppedAtClipEnd) && window.PlayerEngine.isVideoMode && previewVideo) {
                const range = window.PlayerEngine.getTrimRange();
                try { previewVideo.currentTime = range.start; } catch (e) {}
                updateJianyingPlayheadUI();
                if (!isTyping && wasStoppedAtClipEnd && previewVideo.paused) {
                    previewVideo.play().then(() => updatePlayStateUI(true)).catch(() => {});
                }
            }
            const pct = Math.min(100, Math.max(0, (startSec / effTotal) * 100));
            syncAllProgressBars(pct);
        }
        refreshTimeUI(startSec);
        if (save && typeof window.triggerSaveStorage === 'function') {
            window.triggerSaveStorage();
        }
    }

    function randomizeStartTimeOnly(showMsg = false) {
        const clipSpan = getActiveClipSpanSec();
        const totalSec = Math.max(clipSpan + 60, window.PlayerEngine.timeToSec(inTotalTime ? inTotalTime.value : '01:54:21') || 6861);
        const maxStart = Math.max(15, Math.min(totalSec - clipSpan, Math.floor(totalSec * 0.82)));
        const randomStartSec = Math.floor(15 + Math.random() * Math.max(1, maxStart - 15));
        const formattedStart = window.PlayerEngine.secToTime(randomStartSec);
        const curTotalStr = inTotalTime ? inTotalTime.value : '01:54:21';
        applyStartAndTotalTime(formattedStart, curTotalStr, true, false);
        if (showMsg) {
            toast(`已随机切换起始时间：${window.PlayerEngine.secToTime(randomStartSec)}（走 ${clipSpan}秒后停在 ${window.PlayerEngine.secToTime(randomStartSec + clipSpan)}）`);
        }
    }
    window.PlayerEngine.randomizeStartTimeOnly = randomizeStartTimeOnly;

    function randomizeDuration(showMsg = false) {
        const minSec = 1 * 3600 + 20 * 60;
        const maxSec = 2 * 3600 + 30 * 60;
        const randomTotalSec = Math.floor(Math.random() * (maxSec - minSec + 1)) + minSec;
        const formattedTotal = window.PlayerEngine.secToTime(randomTotalSec);
        const curStartStr = inStartTime ? inStartTime.value : '00:04:07';
        applyStartAndTotalTime(curStartStr, formattedTotal, showMsg, false);
        if (showMsg) {
            toast(`已随机切换结尾总时长：${window.PlayerEngine.secToTime(randomTotalSec)}`);
        }
    }
    window.PlayerEngine.randomizeDuration = randomizeDuration;

    function randomizeBothStartAndTotalTime(showMsg = false) {
        const clipSpan = getActiveClipSpanSec();
        const minSec = 1 * 3600 + 20 * 60;
        const maxSec = 2 * 3600 + 30 * 60;
        const randomTotalSec = Math.floor(Math.random() * (maxSec - minSec + 1)) + minSec;
        const formattedTotal = window.PlayerEngine.secToTime(randomTotalSec);
        const maxStart = Math.max(15, Math.min(randomTotalSec - clipSpan, Math.floor(randomTotalSec * 0.78)));
        const randomStartSec = Math.floor(15 + Math.random() * Math.max(1, maxStart - 15));
        const formattedStart = window.PlayerEngine.secToTime(randomStartSec);
        applyStartAndTotalTime(formattedStart, formattedTotal, true, false);
        if (showMsg) {
            toast(`已随机切换时间区间：${window.PlayerEngine.secToTime(randomStartSec)} ～ ${window.PlayerEngine.secToTime(randomStartSec + clipSpan)} / 总长 ${window.PlayerEngine.secToTime(randomTotalSec)}`);
        }
    }
    window.PlayerEngine.randomizeBothStartAndTotalTime = randomizeBothStartAndTotalTime;

    [
        'btn-random-start-time',
        'btn-random-start-time-link',
        'btn-random-m-start-time',
        'btn-random-m-start-time-link',
        'btn-random-dyl-start-time',
        'btn-random-dyl-start-time-link'
    ].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                randomizeStartTimeOnly(true);
            });
        }
    });

    [
        'btn-random-total-time',
        'btn-random-total-time-link',
        'btn-random-m-total-time',
        'btn-random-m-total-time-link',
        'btn-random-dyl-total-time',
        'btn-random-dyl-total-time-link'
    ].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                randomizeDuration(true);
            });
        }
    });

    [
        'btn-random-time',
        'btn-web-random-time-all',
        'btn-dyl-random-prog-time'
    ].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                randomizeBothStartAndTotalTime(true);
            });
        }
    });

    if (swSyncVideoTime && swMSyncVideoTime) {
        swSyncVideoTime.addEventListener('change', (e) => {
            swMSyncVideoTime.checked = e.target.checked;
            if (typeof window.triggerSaveStorage === 'function') window.triggerSaveStorage();
        });
        swMSyncVideoTime.addEventListener('change', (e) => {
            swSyncVideoTime.checked = e.target.checked;
            if (typeof window.triggerSaveStorage === 'function') window.triggerSaveStorage();
        });
    }

    [inStartTime, inMStartTime, inDylStartTime].forEach(inp => {
        if (!inp) return;
        inp.addEventListener('input', (e) => applyStartAndTotalTime(e.target.value, null, true, true));
        inp.addEventListener('change', (e) => applyStartAndTotalTime(e.target.value, null, true, false));
    });
    [inTotalTime, inMTotalTime, inDylTotalTime].forEach(inp => {
        if (!inp) return;
        inp.addEventListener('input', (e) => applyStartAndTotalTime(null, e.target.value, true, true));
        inp.addEventListener('change', (e) => applyStartAndTotalTime(null, e.target.value, true, false));
    });

    function handleProgressSliderInput(val, seekVideo = true) {
        const numVal = Math.min(100, Math.max(0, parseFloat(val) || 0));
        const clipSpan = getActiveClipSpanSec();
        const total = Math.max(clipSpan + 10, window.PlayerEngine.timeToSec(inTotalTime ? inTotalTime.value : '02:06:21') || 7581);
        const maxStartSec = Math.max(0, total - clipSpan);
        const newSec = Math.min(maxStartSec, Math.max(0, Math.round((numVal / 100) * total)));
        const actualPct = (newSec / total) * 100;
        const newStartStr = window.PlayerEngine.secToTime(newSec);

        if (inStartTime) inStartTime.value = newStartStr;
        if (inMStartTime) inMStartTime.value = newStartStr;
        if (inDylStartTime) inDylStartTime.value = newStartStr;

        const wasStoppedAtClipEnd = !!window.PlayerEngine._stoppedAtClipEnd;
        window.PlayerEngine._stoppedAtClipEnd = false;

        if (seekVideo && window.PlayerEngine.isVideoMode && previewVideo) {
            const range = window.PlayerEngine.getTrimRange();
            try {
                previewVideo.currentTime = range.start;
            } catch (e) {}
            updateJianyingPlayheadUI();
            if (wasStoppedAtClipEnd && previewVideo.paused) {
                window.PlayerEngine._userExplicitlyPaused = false;
                previewVideo.play().then(() => updatePlayStateUI(true)).catch(() => {});
            }
        }

        syncAllProgressBars(actualPct);
        refreshTimeUI(newSec);
        if (typeof window.triggerSaveStorage === 'function') window.triggerSaveStorage();
    }

    if (inProgress) {
        inProgress.addEventListener('input', (e) => handleProgressSliderInput(e.target.value));
    }
    if (inMProgress) {
        inMProgress.addEventListener('input', (e) => handleProgressSliderInput(e.target.value));
    }
    if (inDylProgress) {
        inDylProgress.addEventListener('input', (e) => handleProgressSliderInput(e.target.value));
    }

    if (inBuffer) {
        inBuffer.addEventListener('input', (e) => {
            syncAllBufferBars(e.target.value);
            if (typeof window.triggerSaveStorage === 'function') window.triggerSaveStorage();
        });
    }
    if (inMBuffer) {
        inMBuffer.addEventListener('input', (e) => {
            syncAllBufferBars(e.target.value);
            if (typeof window.triggerSaveStorage === 'function') window.triggerSaveStorage();
        });
    }

    // 支持在电脑端、手机横屏、竖屏全屏观看及竖屏底部的进度条上直接点击或按住鼠标拖动定位虚拟起始时间
    function bindStageProgressBarScrub(barEl) {
        if (!barEl) return;
        let isScrubbing = false;
        const scrubAt = (clientX) => {
            const rect = barEl.getBoundingClientRect();
            if (!rect.width) return;
            const pct = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
            handleProgressSliderInput(pct, true);
        };
        barEl.addEventListener('mousedown', (e) => {
            isScrubbing = true;
            scrubAt(e.clientX);
            e.stopPropagation();
        });
        window.addEventListener('mousemove', (e) => {
            if (!isScrubbing) return;
            scrubAt(e.clientX);
        });
        window.addEventListener('mouseup', () => {
            isScrubbing = false;
        });
        barEl.addEventListener('click', (e) => {
            scrubAt(e.clientX);
            e.stopPropagation();
        });
    }

    bindStageProgressBarScrub(progressClickBar);
    bindStageProgressBarScrub(mProgressContainer);
    bindStageProgressBarScrub(dylProgressWrap);
    const dyTinyProgressbarEl = document.getElementById('dy-tiny-progressbar') || document.querySelector('.dy-tiny-progressbar');
    bindStageProgressBarScrub(dyTinyProgressbarEl);

    function syncPreviewVideoProgress() {
        if (!window.PlayerEngine.isVideoMode || !previewVideo) return;
        if (window.__isExportRecording) return;

        updateJianyingPlayheadUI();

        if (window.SubtitleEngine && typeof window.SubtitleEngine.onTimeUpdate === 'function') {
            window.SubtitleEngine.onTimeUpdate(previewVideo.currentTime);
        }

        const range = window.PlayerEngine.getTrimRange();
        const clipDur = Math.max(0.2, range.duration);
        const curVidSec = Math.max(0, previewVideo.currentTime || 0);
        const baseStart = window.PlayerEngine.timeToSec(inStartTime ? inStartTime.value : '00:04:07');
        const clipSpanInt = Math.max(1, Math.round(clipDur));
        const totalSec = Math.max(baseStart + clipSpanInt, window.PlayerEngine.timeToSec(inTotalTime ? inTotalTime.value : '02:06:21') || 7581);
        const syncOn = !swSyncVideoTime || swSyncVideoTime.checked;

        // ★ 当上传的 20 秒视频片段走完对应范围（例如 01:20:20 走到 01:20:40）后，立即停止在该结束秒数，不再循环重头跑
        if (!jyDragMode && !window.PlayerEngine._allowPlayOutsideTrim && (window.PlayerEngine._stoppedAtClipEnd || (!previewVideo.paused && curVidSec >= range.end - 0.03))) {
            if (!previewVideo.paused) {
                window.PlayerEngine._stoppedAtClipEnd = true;
                window.PlayerEngine._userExplicitlyPaused = true;
                try { previewVideo.pause(); } catch (e) {}
                updatePlayStateUI(false);
            }
            const endVirtualSec = syncOn ? (baseStart + clipSpanInt) : baseStart;
            const endVirtualPct = Math.min(100, Math.max(0, (endVirtualSec / totalSec) * 100));
            syncAllProgressBars(endVirtualPct);
            refreshTimeUI(endVirtualSec);
            return;
        }

        // ★ 播放过程中：进度条严格按照用户设定的超长总时长（如 02:00:00）一秒一秒走过这 20 秒所在的区间，绝不变成 00:00~00:20
        const elapsedInClip = Math.min(clipDur, Math.max(0, curVidSec - range.start));
        const curVirtualSecFloat = syncOn ? (baseStart + elapsedInClip) : baseStart;
        const curVirtualSecInt = syncOn ? (baseStart + Math.floor(elapsedInClip)) : baseStart;
        const virtualPct = Math.min(100, Math.max(0, (curVirtualSecFloat / totalSec) * 100));

        syncAllProgressBars(virtualPct);
        refreshTimeUI(curVirtualSecInt);
    }

    let previewProgRafId = null;
    function tickPreviewProgressRaf() {
        if (!window.PlayerEngine.isVideoMode || !previewVideo || previewVideo.paused || window.__isExportRecording) {
            previewProgRafId = null;
            return;
        }
        // 标签页切到后台且非导出录制时，自动挂起 60fps UI 进度帧循环，零空转省 CPU/GPU
        if (document.hidden) {
            previewProgRafId = null;
            return;
        }
        syncPreviewVideoProgress();
        previewProgRafId = requestAnimationFrame(tickPreviewProgressRaf);
    }

    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && window.PlayerEngine.isVideoMode && previewVideo && !previewVideo.paused && !window.__isExportRecording) {
            syncPreviewVideoProgress();
            if (!previewProgRafId) {
                previewProgRafId = requestAnimationFrame(tickPreviewProgressRaf);
            }
        }
    });

    previewVideo.addEventListener('play', () => {
        window.PlayerEngine._stoppedAtClipEnd = false;
        if (previewProgRafId) cancelAnimationFrame(previewProgRafId);
        previewProgRafId = requestAnimationFrame(tickPreviewProgressRaf);
        updatePlayStateUI(true);

        // 自动探测源视频真实帧率（若源视频为 60fps 则标记 window.__detectedSourceFps = 60，否则默认 30fps）
        if (typeof previewVideo.requestVideoFrameCallback === 'function' && !previewVideo.__fpsProbed) {
            previewVideo.__fpsProbed = true;
            let lastMediaTime = null;
            const deltas = [];
            const probeStep = (now, metadata) => {
                if (window.__isExportRecording || previewVideo.paused) return;
                if (metadata && typeof metadata.mediaTime === 'number') {
                    if (lastMediaTime !== null) {
                        const dt = (metadata.mediaTime - lastMediaTime) / Math.max(0.25, previewVideo.playbackRate || 1);
                        if (dt > 0.004 && dt < 0.1) deltas.push(dt);
                    }
                    lastMediaTime = metadata.mediaTime;
                }
                if (deltas.length < 6) {
                    previewVideo.requestVideoFrameCallback(probeStep);
                } else {
                    const avgDt = deltas.reduce((a, b) => a + b, 0) / deltas.length;
                    const estFps = avgDt > 0 ? (1 / avgDt) : 30;
                    window.__detectedSourceFps = (estFps >= 48) ? 60 : 30;
                }
            };
            previewVideo.requestVideoFrameCallback(probeStep);
        }
    });
    previewVideo.addEventListener('pause', () => {
        if (previewProgRafId) {
            cancelAnimationFrame(previewProgRafId);
            previewProgRafId = null;
        }
        syncPreviewVideoProgress();
        // 若非用户主动点击暂停、非片段自然播完停止、且非导出/识别过程（例如打开评论区弹窗导致重排），才自动恢复播放
        if (window.PlayerEngine.isVideoMode && !window.PlayerEngine._userExplicitlyPaused && !window.PlayerEngine._stoppedAtClipEnd && !window.__isExportRecording && !window.__isOcrScanning) {
            setTimeout(() => {
                ensureVideoPlayingIfActive(false);
            }, 16);
        }
    });
    previewVideo.addEventListener('ended', () => {
        if (!window.PlayerEngine.isVideoMode || window.__isExportRecording || window.__isOcrScanning) return;
        window.PlayerEngine._stoppedAtClipEnd = true;
        window.PlayerEngine._userExplicitlyPaused = true;
        syncPreviewVideoProgress();
        updatePlayStateUI(false);
    });
    previewVideo.addEventListener('seeked', syncPreviewVideoProgress);
    previewVideo.addEventListener('timeupdate', syncPreviewVideoProgress);

    randomizeDuration(false);
    checkMediaAspect();

    /* ==========================================================================
       5. 独立取景框浮窗：滚轮缩放小窗、红绿选框拖拽与双向联动
       ========================================================================== */
    window.getPlayerCropRect = function (targetW, targetH) {
        const isVideo = previewVideo && previewVideo.style.display !== 'none' && previewVideo.videoWidth > 0;
        const mediaW = isVideo ? previewVideo.videoWidth : (previewImg.naturalWidth || 1280);
        const mediaH = isVideo ? previewVideo.videoHeight : (previewImg.naturalHeight || 720);
        const mAspect = mediaW / mediaH;
        const cAspect = (targetW || 800) / (targetH || 450);
        const fitMode = selCropFit ? selCropFit.value : 'cover';
        const rawScale = parseFloat(inMediaScale.value);
        const scaleVal = Number.isNaN(rawScale) ? 100 : rawScale;
        const zoom = fitMode === 'cover' ? Math.max(1.0, scaleVal / 100) : (scaleVal / 100);
        const rawX = parseFloat(inPosX.value);
        const rawY = parseFloat(inPosY.value);
        const xPct = Math.min(100, Math.max(0, Number.isNaN(rawX) ? 50 : rawX));
        const yPct = Math.min(100, Math.max(0, Number.isNaN(rawY) ? 50 : rawY));
        const posX = xPct / 100;
        const posY = yPct / 100;
        let baseW, baseH;
        if (fitMode === 'contain') {
            if (mAspect > cAspect) {
                baseW = targetW;
                baseH = baseW / mAspect;
            } else {
                baseH = targetH;
                baseW = baseH * mAspect;
            }
        } else {
            if (mAspect > cAspect) {
                baseH = targetH;
                baseW = baseH * mAspect;
            } else {
                baseW = targetW;
                baseH = baseW / mAspect;
            }
        }
        // ★ 边缘防亚像素亮线出血量 (bleed=2px)：既消除亚像素缝隙，又保证 100% 最大化时画面完整不裁边
        const bleed = fitMode === 'cover' ? 2 : 0;
        const coreW = baseW * zoom;
        const coreH = baseH * zoom;
        const renderW = Math.ceil(coreW + bleed * 2);
        const renderH = Math.ceil(coreH + bleed * 2);
        const offX = Math.floor(-bleed + (targetW - coreW) * posX);
        const offY = Math.floor(-bleed + (targetH - coreH) * posY);
        return {
            mediaW, mediaH, mAspect, cAspect, baseW, baseH,
            zoom, scaleVal, posX, posY, xPct, yPct,
            renderW, renderH, offX, offY
        };
    };

    function getActiveMediaViewportSize() {
        if (playerMediaWrap && playerMediaWrap.clientWidth > 0 && playerMediaWrap.clientHeight > 0) {
            return {
                w: playerMediaWrap.clientWidth,
                h: playerMediaWrap.clientHeight
            };
        }
        return {
            w: renderTarget.clientWidth || 800,
            h: renderTarget.clientHeight || 450
        };
    }

    function updateTransform() {
        const vp = getActiveMediaViewportSize();
        const targetW = vp.w;
        const targetH = vp.h;
        const rect = window.getPlayerCropRect(targetW, targetH);
        [previewImg, previewVideo].forEach(el => {
            if (!el) return;
            el.style.width = rect.renderW + 'px';
            el.style.height = rect.renderH + 'px';
            el.style.left = rect.offX + 'px';
            el.style.top = rect.offY + 'px';
        });
        if (txtPosX) txtPosX.textContent = Math.round(rect.xPct) + '%';
        if (txtPosY) txtPosY.textContent = Math.round(rect.yPct) + '%';
        if (txtMediaScale) txtMediaScale.textContent = Math.round(rect.scaleVal) + '%';
        if (txtCropWinSize) txtCropWinSize.textContent = '缩放: ' + Math.round(rect.scaleVal) + '%';
        syncCropBoxPosition();
        if (typeof window.triggerSaveStorage === 'function') window.triggerSaveStorage();
    }
    window.PlayerEngine.updateTransform = updateTransform;

    function syncCropBoxPosition() {
        if (!cropInspectorWindow || cropInspectorWindow.style.display === 'none') return;
        const vp = getActiveMediaViewportSize();
        const targetW = vp.w;
        const targetH = vp.h;
        const rect = window.getPlayerCropRect(targetW, targetH);

        // 让独立取景框画布严格贴合上传视频/图片的真实宽高比 (横屏或竖屏)
        const mAspect = rect.mAspect || (16 / 9);
        const maxW = 240;
        const maxH = 260;
        let bodyW, bodyH;
        if (mAspect >= maxW / maxH) {
            bodyW = maxW;
            bodyH = Math.max(80, Math.round(maxW / mAspect));
        } else {
            bodyH = maxH;
            bodyW = Math.max(80, Math.round(maxH * mAspect));
        }
        cropWindowBody.style.width = bodyW + 'px';
        cropWindowBody.style.height = bodyH + 'px';

        const userZoom = Math.max(1, (rect.scaleVal || 100) / 100);
        const visWFrac = Math.min(1, targetW / ((rect.baseW || targetW) * userZoom));
        const visHFrac = Math.min(1, targetH / ((rect.baseH || targetH) * userZoom));
        const boxW = Math.max(24, Math.round(bodyW * visWFrac));
        const boxH = Math.max(24, Math.round(bodyH * visHFrac));
        cropSelectionBox.style.width = boxW + 'px';
        cropSelectionBox.style.height = boxH + 'px';
        const maxLeft = Math.max(0, bodyW - boxW);
        const maxTop = Math.max(0, bodyH - boxH);
        cropSelectionBox.style.left = (maxLeft * rect.posX) + 'px';
        cropSelectionBox.style.top = (maxTop * rect.posY) + 'px';
    }

    if (previewImg) previewImg.addEventListener('load', updateTransform);
    if (previewVideo) previewVideo.addEventListener('loadedmetadata', updateTransform);
    if (cropThumbImg) cropThumbImg.addEventListener('load', updateTransform);
    window.addEventListener('resize', updateTransform);
    [inPosY, inPosX, inMediaScale].forEach(el => {
        if (el) el.addEventListener('input', updateTransform);
    });
    if (selCropFit) selCropFit.addEventListener('change', updateTransform);

    if (swCropWindow && cropInspectorWindow) {
        swCropWindow.addEventListener('change', (e) => {
            cropInspectorWindow.style.display = e.target.checked ? 'flex' : 'none';
            if (e.target.checked) {
                if (!window.PlayerEngine.isVideoMode && previewImg.src) {
                    cropThumbImg.src = previewImg.src;
                }
                setTimeout(updateTransform, 30);
            }
        });
    }
    if (btnCloseCropWindow) {
        btnCloseCropWindow.addEventListener('click', () => {
            cropInspectorWindow.style.display = 'none';
            if (swCropWindow) swCropWindow.checked = false;
        });
    }
    if (cropInspectorWindow) {
        cropInspectorWindow.addEventListener('wheel', (e) => {
            e.preventDefault();
            const curScale = parseFloat(inMediaScale.value) || 100;
            const delta = e.deltaY < 0 ? 5 : -5;
            const nextScale = Math.min(250, Math.max(100, curScale + delta));
            inMediaScale.value = nextScale;
            updateTransform();
        }, { passive: false });
    }

    // ★ 1. 独立取景框浮窗任意位置自由拖拽 (通过顶部标题栏 #crop-window-header)
    let isDraggingCropWin = false;
    let winDragStartX = 0, winDragStartY = 0;
    let winStartLeft = 0, winStartTop = 0;

    if (cropWindowHeader && cropInspectorWindow) {
        cropWindowHeader.addEventListener('mousedown', (e) => {
            if (e.target && e.target.closest('#btn-close-crop-window')) return;
            isDraggingCropWin = true;
            winDragStartX = e.clientX;
            winDragStartY = e.clientY;
            winStartLeft = cropInspectorWindow.offsetLeft;
            winStartTop = cropInspectorWindow.offsetTop;
            cropInspectorWindow.style.right = 'auto';
            cropInspectorWindow.style.bottom = 'auto';
            cropInspectorWindow.style.left = winStartLeft + 'px';
            cropInspectorWindow.style.top = winStartTop + 'px';
            e.preventDefault();
            e.stopPropagation();
        });
    }

    // ★ 2. 绿色取景框四角缩放手柄拖拽 & 变小/变大按钮
    let isResizingCropBox = false;
    let resizeCornerDir = '';
    let resizeStartX = 0, resizeStartY = 0;
    let resizeStartScale = 100;

    if (cropSelectionBox) {
        const corners = cropSelectionBox.querySelectorAll('.crop-corner');
        corners.forEach(corner => {
            corner.addEventListener('mousedown', (e) => {
                isResizingCropBox = true;
                resizeCornerDir = corner.dataset.dir || corner.dataset.corner || 'se';
                resizeStartX = e.clientX;
                resizeStartY = e.clientY;
                resizeStartScale = parseFloat(inMediaScale.value) || 100;
                e.preventDefault();
                e.stopPropagation();
            });
        });
    }

    if (btnCropBoxShrink) {
        btnCropBoxShrink.addEventListener('click', () => {
            const cur = parseFloat(inMediaScale.value) || 100;
            inMediaScale.value = Math.min(250, cur + 15);
            updateTransform();
        });
    }
    if (btnCropBoxGrow) {
        btnCropBoxGrow.addEventListener('click', () => {
            const cur = parseFloat(inMediaScale.value) || 100;
            inMediaScale.value = Math.max(100, cur - 15);
            updateTransform();
        });
    }

    // ★ 3. 绿色取景框上下左右自由拖拽 (若处于100%满框状态则自动解锁缩放以便全方位挪动)
    let isDraggingCrop = false;
    let cropStartX = 0, cropStartY = 0;
    let cropBoxStartLeft = 0, cropBoxStartTop = 0;

    function startGreenBoxDrag(clientX, clientY) {
        let bodyW = cropWindowBody.clientWidth;
        let bodyH = cropWindowBody.clientHeight;
        let boxW = cropSelectionBox.offsetWidth;
        let boxH = cropSelectionBox.offsetHeight;
        let maxLeft = Math.max(0, bodyW - boxW);
        let maxTop = Math.max(0, bodyH - boxH);

        // 若当前绿框撑满整个缩略图无法移动，自动将缩放提升至 125% 解锁全方位拖动
        if (maxLeft < 6 && maxTop < 6) {
            inMediaScale.value = 125;
            updateTransform();
        }

        isDraggingCrop = true;
        cropStartX = clientX;
        cropStartY = clientY;
        cropBoxStartLeft = cropSelectionBox.offsetLeft;
        cropBoxStartTop = cropSelectionBox.offsetTop;
    }

    if (cropSelectionBox && cropWindowBody) {
        cropSelectionBox.addEventListener('mousedown', (e) => {
            if (e.target && e.target.classList.contains('crop-corner')) return;
            startGreenBoxDrag(e.clientX, e.clientY);
            e.preventDefault();
            e.stopPropagation();
        });

        // 点击黑色缩略图背景区域也可直接将绿框中心移过来并开始拖动
        cropWindowBody.addEventListener('mousedown', (e) => {
            if (e.target === cropSelectionBox || cropSelectionBox.contains(e.target)) return;
            const rect = cropWindowBody.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;
            let bodyW = cropWindowBody.clientWidth;
            let bodyH = cropWindowBody.clientHeight;
            let boxW = cropSelectionBox.offsetWidth;
            let boxH = cropSelectionBox.offsetHeight;
            if (bodyW - boxW < 6 && bodyH - boxH < 6) {
                inMediaScale.value = 125;
                updateTransform();
                boxW = cropSelectionBox.offsetWidth;
                boxH = cropSelectionBox.offsetHeight;
            }
            const maxLeft = Math.max(0, bodyW - boxW);
            const maxTop = Math.max(0, bodyH - boxH);
            const targetLeft = Math.min(maxLeft, Math.max(0, clickX - boxW / 2));
            const targetTop = Math.min(maxTop, Math.max(0, clickY - boxH / 2));
            if (maxLeft > 0) inPosX.value = Math.round((targetLeft / maxLeft) * 100);
            if (maxTop > 0) inPosY.value = Math.round((targetTop / maxTop) * 100);
            updateTransform();
            startGreenBoxDrag(e.clientX, e.clientY);
            e.preventDefault();
        });
    }

    window.addEventListener('mousemove', (e) => {
        if (isDraggingCropWin && cropInspectorWindow) {
            const parent = cropInspectorWindow.offsetParent || document.body;
            const maxWinLeft = Math.max(0, parent.clientWidth - cropInspectorWindow.offsetWidth - 4);
            const maxWinTop = Math.max(0, parent.clientHeight - cropInspectorWindow.offsetHeight - 4);
            const nextLeft = Math.min(maxWinLeft, Math.max(4, winStartLeft + (e.clientX - winDragStartX)));
            const nextTop = Math.min(maxWinTop, Math.max(4, winStartTop + (e.clientY - winDragStartY)));
            cropInspectorWindow.style.left = nextLeft + 'px';
            cropInspectorWindow.style.top = nextTop + 'px';
            return;
        }

        if (isResizingCropBox) {
            const dx = e.clientX - resizeStartX;
            const dy = e.clientY - resizeStartY;
            const signX = (resizeCornerDir === 'nw' || resizeCornerDir === 'sw') ? 1 : -1;
            const signY = (resizeCornerDir === 'nw' || resizeCornerDir === 'ne') ? 1 : -1;
            const dragDelta = (dx * signX + dy * signY) * 0.65;
            const nextScale = Math.min(250, Math.max(100, Math.round(resizeStartScale + dragDelta)));
            inMediaScale.value = nextScale;
            updateTransform();
            return;
        }

        if (!isDraggingCrop) return;
        const deltaX = e.clientX - cropStartX;
        const deltaY = e.clientY - cropStartY;
        const bodyW = cropWindowBody.clientWidth;
        const bodyH = cropWindowBody.clientHeight;
        let boxW = cropSelectionBox.offsetWidth;
        let boxH = cropSelectionBox.offsetHeight;
        let maxLeft = Math.max(0, bodyW - boxW);
        let maxTop = Math.max(0, bodyH - boxH);

        // 如果用户在单轴贴边状态下往受限方向拖动，自动稍微缩小绿框以允许全方向自由移动
        if ((maxLeft < 4 && Math.abs(deltaX) > 10) || (maxTop < 4 && Math.abs(deltaY) > 10)) {
            const curS = parseFloat(inMediaScale.value) || 100;
            if (curS <= 105) {
                inMediaScale.value = 120;
                syncCropBoxPosition();
                boxW = cropSelectionBox.offsetWidth;
                boxH = cropSelectionBox.offsetHeight;
                maxLeft = Math.max(0, bodyW - boxW);
                maxTop = Math.max(0, bodyH - boxH);
                cropBoxStartLeft = cropSelectionBox.offsetLeft;
                cropBoxStartTop = cropSelectionBox.offsetTop;
            }
        }

        const newLeft = Math.min(maxLeft, Math.max(0, cropBoxStartLeft + deltaX));
        const newTop = Math.min(maxTop, Math.max(0, cropBoxStartTop + deltaY));
        const curXPct = maxLeft > 0 ? Math.round((newLeft / maxLeft) * 100) : 50;
        const curYPct = maxTop > 0 ? Math.round((newTop / maxTop) * 100) : 50;
        inPosX.value = curXPct;
        inPosY.value = curYPct;
        updateTransform();
    });

    window.addEventListener('mouseup', () => {
        isDraggingCropWin = false;
        isResizingCropBox = false;
        isDraggingCrop = false;
    });

    if (btnCropReset) {
        btnCropReset.addEventListener('click', () => {
            inPosX.value = 50;
            inPosY.value = 50;
            inMediaScale.value = 100;
            updateTransform();
            toast('🎯 绿框构图已居中重置');
        });
    }
    if (btnResetPos) {
        btnResetPos.addEventListener('click', () => {
            inPosY.value = 50;
            inPosX.value = 50;
            inMediaScale.value = 100;
            updateTransform();
            toast('畫面位置與縮放已居中重置');
        });
    }
    if (btnFacePreset) {
        btnFacePreset.addEventListener('click', () => {
            inPosY.value = 18;
            inPosX.value = 50;
            inMediaScale.value = 120;
            updateTransform();
            toast('已應用快速露臉構圖預設');
        });
    }

    refreshTimeUI();
    updateTransform();
    restorePersistedMediaOnBoot();
})();
