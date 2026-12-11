/**
 * ==========================================================================
 * game-hud.js - SuSu 互动模拟器游戏界面生成引擎 (电脑游戏端 & 手机游戏端)
 * 特性：
 * 1. 0 Emoji 纯矢量高精度游戏级 SVG 图标库 (50+ 拟物/线性图标 + AI 动态矢量 SVG 安全渲染)
 * 2. AI 多模态视觉识别视频/截图自动生成全套情景游戏 HUD + 本地像素特征无拦截智能引擎
 * 3. 实景画中画 (PiP) 监控小图实时从当前视频/截图多机位智能取景合成（支持单独换图）
 * 4. 9 大 HUD 模块独立自由拖拽位置、滚轮/手柄独立调整大小、双击原地改字、单击切换开关
 * ==========================================================================
 */
(function () {
    'use strict';

    const GAME_HUD_STORAGE_KEY = 'SUSU_GAME_HUD_STATE_V1';

    /* ======================================================================
       1. 纯矢量高精度游戏 SVG 图标引擎（彻底杜绝任何 Emoji 表情包）
       ====================================================================== */
    const GAME_SVG_ICONS = {
        // --- 标题旁彩色拟物矢量徽章 ---
        badge_letter: `<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="1.5" y="2.5" width="33" height="23" rx="4" fill="#FFF7ED" stroke="#334155" stroke-width="2"/><path d="M2.5 4L18 16L33.5 4" stroke="#64748B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 24L13 14.5M33.5 24L23 14.5" stroke="#CBD5E1" stroke-width="1.8" stroke-linecap="round"/><path d="M18 19.2C18 19.2 12.6 15.6 12.6 12.3C12.6 10.6 14 9.4 15.6 9.4C16.7 9.4 17.5 10 18 10.8C18.5 10 19.3 9.4 20.4 9.4C22 9.4 23.4 10.6 23.4 12.3C23.4 15.6 18 19.2 18 19.2Z" fill="#EF4444" stroke="#B91C1C" stroke-width="1.2"/></svg>`,
        badge_keycard: `<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="3" width="32" height="22" rx="4" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/><rect x="2" y="7.5" width="32" height="4.5" fill="#0284C7"/><rect x="6" y="15.5" width="8" height="5.5" rx="1.2" fill="#FBBF24"/><path d="M18 16.5H29M18 20H25" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round"/></svg>`,
        badge_heart_pulse: `<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2.5" width="32" height="23" rx="5" fill="#2E1025" stroke="#F472B6" stroke-width="2"/><path d="M18 22.2C18 22.2 8.5 16.4 8.5 10.6C8.5 7.9 10.7 6 13.3 6C15.1 6 16.8 7 18 8.6C19.2 7 20.9 6 22.7 6C25.3 6 27.5 7.9 27.5 10.6C27.5 16.4 18 22.2 18 22.2Z" fill="#EC4899"/><path d="M6 14.5H13L15.2 10.5L18.4 18.2L20.8 13.2L22.5 14.5H30" stroke="#FDF2F8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
        badge_cam: `<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="30" height="19" rx="4" fill="#1E293B" stroke="#22D3EE" stroke-width="2"/><circle cx="18" cy="14.5" r="5.5" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/><circle cx="18" cy="14.5" r="2.2" fill="#EF4444"/><circle cx="28" cy="9" r="1.6" fill="#EF4444"/></svg>`,
        badge_wine: `<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2.5" width="32" height="23" rx="5" fill="#27131A" stroke="#FB7185" stroke-width="2"/><path d="M13 6H23L21.8 13.2C21.4 15.4 19.8 17 18 17C16.2 17 14.6 15.4 14.2 13.2L13 6Z" fill="#E11D48" stroke="#FFE4E6" stroke-width="1.6"/><path d="M18 17V22.5M14.5 22.5H21.5" stroke="#FFE4E6" stroke-width="1.8" stroke-linecap="round"/></svg>`,
        badge_spa: `<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2.5" width="32" height="23" rx="5" fill="#1C1917" stroke="#F59E0B" stroke-width="2"/><path d="M15 8H21V11L23.5 14.5V21C23.5 22.1 22.6 23 21.5 23H14.5C13.4 23 12.5 22.1 12.5 21V14.5L15 11V8Z" fill="#D97706" stroke="#FEF3C7" stroke-width="1.5"/><path d="M16.5 5.5H19.5M18 5.5V8" stroke="#FDE68A" stroke-width="1.8" stroke-linecap="round"/></svg>`,
        badge_medical: `<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2.5" width="32" height="23" rx="5" fill="#0F172A" stroke="#34D399" stroke-width="2"/><path d="M18 8V20M12 14H24" stroke="#10B981" stroke-width="3.6" stroke-linecap="round"/></svg>`,
        badge_train: `<svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="3" width="32" height="22" rx="4" fill="#0F172A" stroke="#60A5FA" stroke-width="2"/><rect x="8" y="6.5" width="20" height="12" rx="2.5" stroke="#E2E8F0" stroke-width="1.8"/><path d="M8 13H28M13 22L11 19M23 22L25 19" stroke="#93C5FD" stroke-width="1.8" stroke-linecap="round"/></svg>`,

        // --- 通用线性 / 拟物纯白矢量图标 ---
        book_open: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.5h6.5a3.5 3.5 0 0 1 3.5 3.5v12a2.8 2.8 0 0 0-2.8-2.5H2z"/><path d="M22 4.5h-6.5A3.5 3.5 0 0 0 12 8v12a2.8 2.8 0 0 1 2.8-2.5H22z"/></svg>`,
        eye_scan: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.2 12S5.8 5.5 12 5.5 21.8 12 21.8 12 18.2 18.5 12 18.5 2.2 12 2.2 12z"/><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>`,
        dice_3d: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5L20.5 7.2V16.8L12 21.5L3.5 16.8V7.2L12 2.5Z"/><path d="M3.5 7.2L12 12L20.5 7.2M12 12V21.5"/><circle cx="12" cy="7.2" r="0.9" fill="currentColor"/><circle cx="7.5" cy="13.2" r="0.85" fill="currentColor"/><circle cx="9.2" cy="16.2" r="0.85" fill="currentColor"/><circle cx="16.2" cy="12.8" r="0.85" fill="currentColor"/><circle cx="16.2" cy="16.4" r="0.85" fill="currentColor"/></svg>`,
        gear_cog: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
        cctv_cam: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5C3 6.6 6.8 5 12 5s9 1.6 9 3.5V10H3V8.5z"/><path d="M5.5 10c0 4.2 2.9 7.5 6.5 7.5s6.5-3.3 6.5-7.5"/><circle cx="12" cy="13.2" r="2.1"/><path d="M8.5 19.8l-2 1.7M15.5 19.8l2 1.7"/></svg>`,
        warn_triangle: `<svg viewBox="0 0 24 24" fill="none" stroke="#F87171" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9L1.9 18.2a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" fill="rgba(239,68,68,0.18)"/><line x1="12" y1="9" x2="12" y2="13.5"/><circle cx="12" cy="17.2" r="0.9" fill="#F87171"/></svg>`,
        drawer_box: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.2"/><line x1="3" y1="10.5" x2="21" y2="10.5"/><path d="M9.5 14.5h5"/></svg>`,
        uniform_shirt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 4L12 7.2 15.5 4l4.8 2.6-2.1 4.4-2.7-1.1V20H8.5V9.9L5.8 11 3.7 6.6 8.5 4z"/><path d="M12 7.2V13"/></svg>`,
        desk_mat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12.5" rx="2"/><path d="M7.5 6v3.5l2.2-1.4 2.3 1.4V6"/><line x1="7" y1="14.5" x2="17" y2="14.5"/></svg>`,
        locker_door: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><line x1="8.5" y1="7" x2="15.5" y2="7"/><line x1="8.5" y1="9.8" x2="15.5" y2="9.8"/><circle cx="15.5" cy="13.8" r="1" fill="currentColor"/></svg>`,
        hand_note: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="12.5" y="3.5" width="8" height="6.5" rx="1.2" transform="rotate(10 12.5 3.5)"/><path d="M4 15.5c1.8-2.2 4.2-3.5 7.2-3.5h3.8c1.2 0 2 .8 2 1.9 0 1-.8 1.8-1.9 1.8H11"/><path d="M4 19.5h9.5c2.5 0 4.8-1.1 6.2-3"/></svg>`,
        arc_aim: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18.5C5.8 9.2 14.5 6.8 20.5 13.5"/><polyline points="17 13.8 20.7 13.8 20.4 10.1"/><line x1="3" y1="18.5" x2="21" y2="18.5" stroke-dasharray="2.2 2.2"/><path d="M9.5 8.2v3M13.5 7.4v2.6"/></svg>`,
        duo_pass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.2" cy="8.2" r="2.7"/><path d="M2.8 18.5c0-2.4 2-4.3 4.4-4.3s4.4 1.9 4.4 4.3"/><circle cx="16.8" cy="8.2" r="2.7"/><path d="M12.4 18.5c0-2.4 2-4.3 4.4-4.3s4.4 1.9 4.4 4.3"/><path d="M10.5 11.5h3"/></svg>`,
        pause_book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5.5h6a3 3 0 0 1 3 3v10.5a2.5 2.5 0 0 0-2.5-2H3z"/><path d="M21 5.5h-6a3 3 0 0 0-3 3v10.5a2.5 2.5 0 0 1 2.5-2H21z"/><line x1="6" y1="9.5" x2="9" y2="9.5"/><line x1="15" y1="9.5" x2="18" y2="9.5"/></svg>`,
        paper_plane: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 3.5L10.8 14.2"/><path d="M21.5 3.5L14.6 21.2L10.8 14.2L3.2 10.4L21.5 3.5Z"/></svg>`,
        heart_beat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5S3.5 15.2 3.5 9.3A4.8 4.8 0 0 1 12 6.3a4.8 4.8 0 0 1 8.5 3c0 5.9-8.5 11.2-8.5 11.2z"/><polyline points="6.5 12 9.8 12 11.3 9.2 13.1 14.8 14.6 12 17.5 12"/></svg>`,
        door_lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2.8" width="14" height="18.4" rx="2"/><circle cx="15.2" cy="12" r="1.2" fill="currentColor"/><path d="M12.8 12h2.4"/></svg>`,
        curtain_blind: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="4.5" x2="21" y2="4.5"/><rect x="4.5" y="4.5" width="15" height="3.2"/><rect x="4.5" y="9.2" width="15" height="3.2"/><rect x="4.5" y="13.9" width="15" height="3.2"/><path d="M18 17.1v3.4"/><circle cx="18" cy="21" r="0.9" fill="currentColor"/></svg>`,
        phone_mute: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="2.8" width="11" height="18.4" rx="2.2"/><line x1="10.5" y1="18.2" x2="13.5" y2="18.2"/><line x1="3.5" y1="4.5" x2="20.5" y2="19.5"/></svg>`,
        ear_listen: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5a5.5 5.5 0 1 1 10.2 2.8c-.9 1.6-1.7 2.6-2.1 4.2-.3 1.4-1.4 2.5-2.9 2.5a2.6 2.6 0 0 1-2.5-2"/><path d="M9.5 9.8a2.5 2.5 0 0 1 4.8.8c0 1.2-.9 1.8-1.5 2.7"/><path d="M3.2 7.5a8.5 8.5 0 0 1 2-3.2"/></svg>`,
        sofa_bed: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11V7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5V11"/><rect x="2.5" y="11" width="19" height="6" rx="2"/><line x1="5" y1="17" x2="5" y2="19.5"/><line x1="19" y1="17" x2="19" y2="19.5"/></svg>`,
        briefcase: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2.2"/><path d="M8.5 7V5.2A1.7 1.7 0 0 1 10.2 3.5h3.6a1.7 1.7 0 0 1 1.7 1.7V7"/><line x1="3" y1="12.5" x2="21" y2="12.5"/></svg>`,
        folder_doc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A2 2 0 0 1 5 4.5h4.2l2.1 2.2H19a2 2 0 0 1 2 2v9.8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.5z"/><line x1="7.5" y1="13" x2="16.5" y2="13"/></svg>`,
        wine_glass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 3.5h9l-1 6.5a4.5 4.5 0 0 1-7 0l-1-6.5z"/><line x1="7.2" y1="8.2" x2="16.8" y2="8.2"/><line x1="12" y1="13.8" x2="12" y2="20.2"/><line x1="8.5" y1="20.2" x2="15.5" y2="20.2"/></svg>`,
        towel_steam: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3.5c0 1.4 1.2 1.8 1.2 3.2S8 8.5 8 9.8M12 3.5c0 1.4 1.2 1.8 1.2 3.2S12 8.5 12 9.8M16 3.5c0 1.4 1.2 1.8 1.2 3.2S16 8.5 16 9.8"/><rect x="4" y="12.5" width="16" height="7.5" rx="2.5"/></svg>`,
        timer_clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7.8"/><polyline points="12 9 12 13 14.8 14.8"/><line x1="9.5" y1="2.8" x2="14.5" y2="2.8"/></svg>`,
        shield_hide: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8l7.5 3.2v5.6c0 5-3.2 8.6-7.5 10-4.3-1.4-7.5-5-7.5-10V6L12 2.8z"/><path d="M9.2 12l2 2 3.8-4"/></svg>`,
        bolt_rush: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><polygon points="13.2 2.5 4.5 13.5 11.5 13.5 10.6 21.5 19.5 10.5 12.5 10.5 13.2 2.5"/></svg>`,
        flame_heat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12.4 2.8c.8 3.4-1.8 5.2-1.8 8 0 1.6 1.2 2.8 2.7 2.8 1.8 0 2.6-1.6 2.5-3.4 2.3 1.8 3.4 4.1 3.4 6.5a7.2 7.2 0 1 1-14.4 0c0-3.6 2.3-6.6 5.4-8.8.7 1.3 1.4 1.9 2.2-5.1z"/></svg>`,
        whisper_mic: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="10.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><line x1="12" y1="17.5" x2="12" y2="21"/><line x1="8.5" y1="21" x2="15.5" y2="21"/></svg>`,
        radar_target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><line x1="12" y1="2" x2="12" y2="5.5"/><line x1="12" y1="18.5" x2="12" y2="22"/><line x1="2" y1="12" x2="5.5" y2="12"/><line x1="18.5" y1="12" x2="22" y2="12"/></svg>`,
        key_secret: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4.2"/><path d="M11.2 11.8L20.5 3.5M17 6.6l2.5 2.5M14.5 9l2.2 2.2"/></svg>`,
        candle_dim: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1.6 1.8 2.2 3.1 2.2 4.2a2.2 2.2 0 1 1-4.4 0C9.8 6.1 10.4 4.8 12 3z"/><rect x="9" y="10" width="6" height="10.5" rx="1.2"/><line x1="6" y1="20.5" x2="18" y2="20.5"/></svg>`,
        stethoscope: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 4v5.5a4.5 4.5 0 0 0 9 0V4"/><path d="M10 14v2.5a4.5 4.5 0 0 0 9 0V13"/><circle cx="19" cy="11" r="2"/><line x1="4" y1="4" x2="7" y2="4"/><line x1="13" y1="4" x2="16" y2="4"/></svg>`,
        train_handle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="4" x2="20" y2="4"/><line x1="12" y1="4" x2="12" y2="9.5"/><circle cx="12" cy="14.5" r="4.8"/></svg>`,
        bag_shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7.5" width="14" height="13" rx="3"/><path d="M9 7.5V5.8a3 3 0 0 1 6 0v1.7"/><path d="M8.5 13.5h7"/></svg>`,
        massage_oil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 7.5h5v2.5l2.5 3v6.5a1.8 1.8 0 0 1-1.8 1.8H8.8A1.8 1.8 0 0 1 7 19.5V13l2.5-3V7.5z"/><path d="M12 3.5v4M9.5 4.5h5"/></svg>`,
        check_box_off: `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.2" y="2.2" width="13.6" height="13.6" rx="2.6"/></svg>`,
        check_box_on: `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2.2" y="2.2" width="13.6" height="13.6" rx="2.6" fill="rgba(251,191,36,0.2)" stroke="#FBBF24"/><polyline points="5.2 9.3 7.9 12 13 6.2" stroke="#FDE047" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
        caret_gold: `<svg viewBox="0 0 10 12" fill="currentColor"><polygon points="2,1.5 8.8,6 2,10.5"/></svg>`
    };

    const ALL_ICON_KEYS = Object.keys(GAME_SVG_ICONS).filter(k => !/^badge_|^check_box|^caret_/.test(k));
    const ALL_BADGE_KEYS = Object.keys(GAME_SVG_ICONS).filter(k => /^badge_/.test(k));

    // 安全净化 AI 动态生成的纯矢量 SVG（彻底剥离脚本与 Emoji，仅保留几何矢量图元）
    function sanitizeAiPureSvg(svgRaw) {
        if (!svgRaw || typeof svgRaw !== 'string' || !svgRaw.includes('<svg')) return '';
        let cleaned = svgRaw
            .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]+/gu, '')
            .replace(/<script[\s\S]*?<\/script>/gi, '')
            .replace(/<text[\s\S]*?<\/text>/gi, '')
            .replace(/\son\w+\s*=\s*["'][^"']*["']/gi, '');
        const match = cleaned.match(/<svg[\s\S]*?<\/svg>/i);
        if (!match) return '';
        const svgStr = match[0];
        if (!/<(path|circle|rect|line|polyline|polygon|ellipse)\b/i.test(svgStr)) return '';
        return svgStr;
    }

    function getGameSvgHtml(iconKeyOrSvg, fallbackKey = 'radar_target') {
        if (iconKeyOrSvg && typeof iconKeyOrSvg === 'string') {
            if (iconKeyOrSvg.trim().startsWith('<svg')) {
                const safe = sanitizeAiPureSvg(iconKeyOrSvg);
                if (safe) return safe;
            }
            if (GAME_SVG_ICONS[iconKeyOrSvg]) {
                return GAME_SVG_ICONS[iconKeyOrSvg];
            }
        }
        return GAME_SVG_ICONS[fallbackKey] || GAME_SVG_ICONS.radar_target;
    }

    /* ======================================================================
       2. 10 套高拟真不同情景游戏界面剧本库（默认第 1 套 1:1 复刻图一 + 图二 SuSu Logo）
       ====================================================================== */
    const GAME_SCENARIO_PRESETS = {
        classroom_note: {
            id: 'classroom_note',
            label: '校園課堂 · 傳紙條模擬器（經典復刻）',
            theme: 'amber-tactical',
            badgeIcon: 'badge_letter',
            title: '傳紙條模擬器',
            subtitle: '— 台灣高中 · 情書傳遞任務 —',
            clockTime: '12:32',
            clockPhase: '(第5節 國文課)',
            stats: [
                { icon: 'book_open', label: '情書傳遞進度', value: '40%', pct: 40, barStyle: 'olive' },
                { icon: 'eye_scan', label: '暴露風險值', value: '68%', pct: 68, barStyle: 'amber' },
                { icon: 'dice_3d', label: '剩餘可嘗試次數', value: '3/3', pct: 100, barStyle: 'none' }
            ],
            questMainTitle: '主線任務：',
            questMainText: '將情書成功傳遞給指定同學',
            questMainTarget: '（目標：林婉柔 3-2 No.16）',
            questMainDone: true,
            questProgress: '任務進度：0/1（未送達）',
            questSubTitle: '附加挑戰（可選）：',
            questSubs: [
                { text: '不被任課老師發現', done: false },
                { text: '不被教導主任查獲', done: false },
                { text: '利用監控盲區傳遞 (0/1)', done: false }
            ],
            radarIcon: 'cctv_cam',
            radarTitle: '監控攝影機',
            radarLine1: '角度：210°（掃描中）',
            radarLine2: '盲區：左後方座位區（剩餘 6 秒）',
            alertTitle: '任課老師（高風險）',
            alertLead: '老師正朝教室走來！',
            alertRows: [
                '情緒：怒氣沖沖',
                '狀態：準備進入巡查',
                '目標：未知（隨機查人）'
            ],
            camsTitle: '環境觀察',
            cams: [
                { label: '監控視角 210° · 掃描中', filter: 'cctv' },
                { label: '任課老師（門口 · 高風險）', filter: 'door' },
                { label: '教導主任（未知位置 · 可能突襲）', filter: 'corridor' }
            ],
            tipsTitle: '提示：',
            tips: [
                '目前正在「同學代轉」階段。',
                '保持書寫姿態，避免抬頭與大動作。',
                '老師即將進入教室，請立即選擇藏匿紙條或 暫停 動作。',
                '注意監控掃描時間與盲區倒數。'
            ],
            slotPrefix: '藏匿位置：',
            activeSlotIdx: 0,
            slots: [
                { icon: 'book_open', name: '課本夾層' },
                { icon: 'drawer_box', name: '抽屜' },
                { icon: 'uniform_shirt', name: '校服袖子' },
                { icon: 'desk_mat', name: '墊板底下' },
                { icon: 'locker_door', name: '置物櫃' }
            ],
            activeActionIdx: 2,
            actions: [
                { icon: 'hand_note', name: '攥緊紙條', sub: '（立即藏匿）' },
                { icon: 'arc_aim', name: '調整拋物線', sub: '（力度／角度）' },
                { icon: 'duo_pass', name: '遞給鄰座代傳', sub: '（進行中）' },
                { icon: 'pause_book', name: '暫停動作', sub: '（低頭看書）' },
                { icon: 'eye_scan', name: '觀察環境', sub: '（監控／老師位置）' }
            ],
            ultimate: { icon: 'paper_plane', name: '丟出紙條', sub: '（執行投擲）' }
        },

        office_overtime: {
            id: 'office_overtime',
            label: '深夜辦公室 · 秘密加班模擬器',
            theme: 'cyan-stealth',
            badgeIcon: 'badge_keycard',
            title: '深夜加班模擬器',
            subtitle: '— 總裁辦公室 · 秘密獨處回合 —',
            clockTime: '23:18',
            clockPhase: '(深夜加班 · 門禁已鎖)',
            stats: [
                { icon: 'heart_beat', label: '曖昧升溫進度', value: '64%', pct: 64, barStyle: 'pink' },
                { icon: 'ear_listen', label: '走廊暴露風險', value: '72%', pct: 72, barStyle: 'amber' },
                { icon: 'dice_3d', label: '剩餘掩護機會', value: '2/3', pct: 66, barStyle: 'none' }
            ],
            questMainTitle: '主線任務：',
            questMainText: '在巡邏保全經過前完成私密互動',
            questMainTarget: '（目標：秘書白領 · 落地窗隔間）',
            questMainDone: true,
            questProgress: '階段進度：2/3（親密度突破中）',
            questSubTitle: '附加挑戰（可選）：',
            questSubs: [
                { text: '拉下百葉窗遮擋走廊視線', done: true },
                { text: '不被門外值班主管察覺聲響', done: false },
                { text: '將手機調至靜音防止突發來電', done: false }
            ],
            radarIcon: 'door_lock',
            radarTitle: '磨砂玻璃門感應',
            radarLine1: '隔音度：38%（半掩未反鎖）',
            radarLine2: '安全空窗：走廊巡邏盲區（剩餘 9 秒）',
            alertTitle: '值班主管（高風險）',
            alertLead: '走廊傳來皮鞋腳步聲！',
            alertRows: [
                '距離：距辦公室門口 8 公尺',
                '狀態：查看各部門燈光狀況',
                '目標：未熄燈獨立辦公室'
            ],
            camsTitle: '環境觀察',
            cams: [
                { label: '茶水間拐角 · 感應燈亮起', filter: 'cctv' },
                { label: '磨砂門外（人影靠近 · 高風險）', filter: 'door' },
                { label: '電梯廳出口（保全巡檢路線）', filter: 'corridor' }
            ],
            tipsTitle: '戰術提示：',
            tips: [
                '目前處於「近距離升溫」階段，注意控制聲響峰值。',
                '百葉窗縫隙仍可能透出剪影，建議切換至辦公桌死角。',
                '門外腳步聲逼近時，立即點擊「假裝匯報工作」降低警戒。',
                '把握 9 秒巡邏空檔可觸發高好感度終極互動。'
            ],
            slotPrefix: '隱蔽位置：',
            activeSlotIdx: 1,
            slots: [
                { icon: 'curtain_blind', name: '百葉窗旁' },
                { icon: 'briefcase', name: '辦公桌下' },
                { icon: 'sofa_bed', name: '會客沙發' },
                { icon: 'folder_doc', name: '檔案櫃後' },
                { icon: 'door_lock', name: '反鎖內門' }
            ],
            activeActionIdx: 1,
            actions: [
                { icon: 'curtain_blind', name: '拉緊百葉窗', sub: '（阻斷視線）' },
                { icon: 'whisper_mic', name: '壓低呼吸聲', sub: '（進行中）' },
                { icon: 'folder_doc', name: '假裝看報表', sub: '（緊急掩護）' },
                { icon: 'phone_mute', name: '切斷內線電話', sub: '（免受打擾）' },
                { icon: 'ear_listen', name: '貼門聽腳步', sub: '（確認距離）' }
            ],
            ultimate: { icon: 'bolt_rush', name: '推進親密互動', sub: '（把握空窗）' }
        },

        neighbor_bedroom: {
            id: 'neighbor_bedroom',
            label: '深夜臥室 · 鄰居借宿模擬器',
            theme: 'pink-allure',
            badgeIcon: 'badge_heart_pulse',
            title: '深夜借宿模擬器',
            subtitle: '— 隔壁主臥室 · 禁忌心動時刻 —',
            clockTime: '01:15',
            clockPhase: '(凌晨暴雨 · 客房停電)',
            stats: [
                { icon: 'heart_beat', label: '心動淪陷指數', value: '78%', pct: 78, barStyle: 'pink' },
                { icon: 'eye_scan', label: '驚醒旁人風險', value: '54%', pct: 54, barStyle: 'amber' },
                { icon: 'flame_heat', label: '氛圍曖昧熱度', value: 'MAX', pct: 95, barStyle: 'pink' }
            ],
            questMainTitle: '主線任務：',
            questMainText: '在靜謐夜色中突破最後心理防線',
            questMainTarget: '（目標：溫柔鄰居太太 · 雙人床側）',
            questMainDone: true,
            questProgress: '劇情進度：3/4（呼吸急促階段）',
            questSubTitle: '附加挑戰（可選）：',
            questSubs: [
                { text: '調暗床頭暖光檯燈營造氛圍', done: true },
                { text: '全程不發出床架異響', done: false },
                { text: '在電話鈴響前完成關鍵互動', done: false }
            ],
            radarIcon: 'ear_listen',
            radarTitle: '玄關門鎖與手機監測',
            radarLine1: '室內分貝：32 dB（極度安靜）',
            radarLine2: '安全窗口：深夜熟睡時段（剩餘 15 分鐘）',
            alertTitle: '突發來電（高風險）',
            alertLead: '床頭手機螢幕突然亮起震動！',
            alertRows: [
                '來電顯示：出差中的丈夫',
                '狀態：持續震動等待接聽',
                '影響：接通後需全程保持絕對安靜'
            ],
            camsTitle: '環境觀察',
            cams: [
                { label: '床頭櫃手機 · 持續震動中', filter: 'cctv' },
                { label: '臥室半掩房門（走廊暗影）', filter: 'door' },
                { label: '玄關電子鎖（未解鎖 · 安全）', filter: 'corridor' }
            ],
            tipsTitle: '攻略提示：',
            tips: [
                '目前進入「耳語試探」高能階段，對方防備值已大幅下降。',
                '注意床頭手機震動節奏，可選擇直接覆蓋靜音或邊接聽邊互動。',
                '柔和調整燈光與姿勢可顯著提升心動指數並降低暴露率。',
                '當心動指數達 80% 以上即可解鎖終極隱藏劇情。'
            ],
            slotPrefix: '互動位置：',
            activeSlotIdx: 0,
            slots: [
                { icon: 'sofa_bed', name: '床沿側身' },
                { icon: 'candle_dim', name: '微光暗處' },
                { icon: 'curtain_blind', name: '落地窗簾' },
                { icon: 'wine_glass', name: '吧檯微醺' },
                { icon: 'phone_mute', name: '背對手機' }
            ],
            activeActionIdx: 0,
            actions: [
                { icon: 'whisper_mic', name: '貼耳低語安撫', sub: '（進行中）' },
                { icon: 'phone_mute', name: '按掉床頭來電', sub: '（消除干擾）' },
                { icon: 'candle_dim', name: '調暗床頭燈光', sub: '（拉滿氛圍）' },
                { icon: 'shield_hide', name: '拉起薄被遮掩', sub: '（降低風險）' },
                { icon: 'heart_beat', name: '觀察眼神反應', sub: '（確認默契）' }
            ],
            ultimate: { icon: 'flame_heat', name: '深入升溫互動', sub: '（突破防線）' }
        },

        subway_night: {
            id: 'subway_night',
            label: '末班電車 · 心跳車廂模擬器',
            theme: 'cyan-stealth',
            badgeIcon: 'badge_train',
            title: '末班電車模擬器',
            subtitle: '— 環狀線尾節車廂 · 搖晃貼近任務 —',
            clockTime: '23:54',
            clockPhase: '(距終點站 · 還有 3 站)',
            stats: [
                { icon: 'heart_beat', label: '默契貼近進度', value: '58%', pct: 58, barStyle: 'olive' },
                { icon: 'eye_scan', label: '周圍視線警戒', value: '76%', pct: 76, barStyle: 'amber' },
                { icon: 'timer_clock', label: '隧道暗光倒數', value: '18s', pct: 80, barStyle: 'none' }
            ],
            questMainTitle: '主線任務：',
            questMainText: '借車廂搖晃與隧道暗光完成隱秘接觸',
            questMainTarget: '（目標：通勤OL · 車門角落扶手區）',
            questMainDone: true,
            questProgress: '站點進度：1/3（進入長隧道區間）',
            questSubTitle: '附加挑戰（可選）：',
            questSubs: [
                { text: '利用公事包自然遮擋側面視角', done: true },
                { text: '不被對面低頭滑手機乘客察覺', done: false },
                { text: '在列車到站開門前瞬間恢復常態', done: false }
            ],
            radarIcon: 'cctv_cam',
            radarTitle: '車廂廣角鏡頭',
            radarLine1: '死角係數：82%（背光立柱遮擋）',
            radarLine2: '最佳時機：隧道減速晃動（剩餘 12 秒）',
            alertTitle: '巡車乘務員（高風險）',
            alertLead: '前節車廂連接門剛被拉開！',
            alertRows: [
                '位置：第 5 節車廂通道口',
                '狀態：例行夜間終點前巡視',
                '預計抵達：約 18 秒後經過本區'
            ],
            camsTitle: '環境觀察',
            cams: [
                { label: '車頂廣角鏡 · 立柱盲區內', filter: 'cctv' },
                { label: '前節連接門（乘務員走近）', filter: 'door' },
                { label: '對排座位（乘客戴耳機熟睡）', filter: 'corridor' }
            ],
            tipsTitle: '行動提示：',
            tips: [
                '列車正駛入地下長隧道，車窗反光大幅減弱。',
                '保持手握上方拉環的自然站姿，用背包阻隔側面視線。',
                '當乘務員推門進入本節時，立即切換「整理衣領拉開半步」。',
                '注意廣播報站提示音，開門瞬間切勿暴露破綻。'
            ],
            slotPrefix: '掩護方式：',
            activeSlotIdx: 0,
            slots: [
                { icon: 'bag_shield', name: '背包側擋' },
                { icon: 'train_handle', name: '雙手扶環' },
                { icon: 'uniform_shirt', name: '風衣外套' },
                { icon: 'locker_door', name: '車門立柱' },
                { icon: 'phone_mute', name: '單手看屏' }
            ],
            activeActionIdx: 2,
            actions: [
                { icon: 'bag_shield', name: '調整公事包角度', sub: '（阻擋視線）' },
                { icon: 'train_handle', name: '順勢借晃動貼近', sub: '（自然掩護）' },
                { icon: 'duo_pass', name: '眼神試探確認', sub: '（進行中）' },
                { icon: 'shield_hide', name: '拉開半步偽裝', sub: '（乘務員經過）' },
                { icon: 'eye_scan', name: '掃視車窗倒影', sub: '（監測四周）' }
            ],
            ultimate: { icon: 'bolt_rush', name: '把握隧道暗光', sub: '（執行互動）' }
        },

        private_spa: {
            id: 'private_spa',
            label: '私密包廂 · 精油SPA模擬器',
            theme: 'warm-onsen',
            badgeIcon: 'badge_spa',
            title: '私密理療模擬器',
            subtitle: '— VIP 獨立包廂 · 精油舒壓特別服務 —',
            clockTime: '21:40',
            clockPhase: '(VIP 尊享時段 · 剩餘 25 分)',
            stats: [
                { icon: 'massage_oil', label: '舒壓放鬆進度', value: '72%', pct: 72, barStyle: 'olive' },
                { icon: 'ear_listen', label: '門外巡房警戒', value: '46%', pct: 46, barStyle: 'amber' },
                { icon: 'flame_heat', label: '隱藏服務解鎖', value: '85%', pct: 85, barStyle: 'pink' }
            ],
            questMainTitle: '主線任務：',
            questMainText: '循序漸進提升放鬆度並解鎖隱藏療程',
            questMainTarget: '（目標：VIP 包廂 206 · 專屬理療）',
            questMainDone: true,
            questProgress: '療程階段：3/4（深度精油推拿）',
            questSubTitle: '附加挑戰（可選）：',
            questSubs: [
                { text: '點燃香薰蠟燭並調低包廂燈光', done: true },
                { text: '掛上「理療中請勿打擾」門牌', done: true },
                { text: '不被櫃檯店長敲門送茶水打斷', done: false }
            ],
            radarIcon: 'towel_steam',
            radarTitle: '包廂珠簾與推拉門',
            radarLine1: '遮蔽狀態：雙層紗簾已拉合',
            radarLine2: '環境音：輕音樂掩蓋（安全度高）',
            alertTitle: '櫃檯店長（中風險）',
            alertLead: '走廊推車正停在隔壁包廂！',
            alertRows: [
                '動向：逐間詢問是否需要續茶',
                '狀態：預計 10 秒後經過 206 門口',
                '應對：提前覆蓋浴巾即可無縫應對'
            ],
            camsTitle: '環境觀察',
            cams: [
                { label: '包廂走廊 · 茶水推車靠近', filter: 'cctv' },
                { label: '木質推拉門（門牌已掛勿擾）', filter: 'door' },
                { label: '前台接待區（暫無新客登記）', filter: 'corridor' }
            ],
            tipsTitle: '服務提示：',
            tips: [
                '目前處於「深度精油溫熱」階段，好感與信任度極高。',
                '注意觀察對方呼吸與細微肢體反饋，切勿操之過急。',
                '走廊茶水車經過門口時，可短暫調高背景舒緩音樂音量。',
                '放鬆度突破 85% 後點擊右側紅色按鈕可進入專屬加鐘劇情。'
            ],
            slotPrefix: '理療重點：',
            activeSlotIdx: 0,
            slots: [
                { icon: 'massage_oil', name: '溫熱精油' },
                { icon: 'towel_steam', name: '熱敷毛巾' },
                { icon: 'candle_dim', name: '香薰暗光' },
                { icon: 'sofa_bed', name: '理療軟榻' },
                { icon: 'door_lock', name: '暗鎖門扣' }
            ],
            activeActionIdx: 0,
            actions: [
                { icon: 'massage_oil', name: '掌心溫熱推拿', sub: '（進行中）' },
                { icon: 'towel_steam', name: '整理遮蔽浴巾', sub: '（隨時掩護）' },
                { icon: 'candle_dim', name: '調暗包廂暖燈', sub: '（沉浸氛圍）' },
                { icon: 'whisper_mic', name: '輕聲詢問力道', sub: '（提升默契）' },
                { icon: 'ear_listen', name: '留意走廊動靜', sub: '（防範敲門）' }
            ],
            ultimate: { icon: 'flame_heat', name: '開啟隱藏加鐘', sub: '（專屬劇情）' }
        },

        home_tutor: {
            id: 'home_tutor',
            label: '私密家訪 · 一對一輔導模擬器',
            theme: 'amber-tactical',
            badgeIcon: 'badge_letter',
            title: '一對一家教模擬器',
            subtitle: '— 書房獨立輔導 · 課後特別補習 —',
            clockTime: '20:45',
            clockPhase: '(晚間補習 · 客廳看電視中)',
            stats: [
                { icon: 'book_open', label: '貼身指導默契', value: '62%', pct: 62, barStyle: 'olive' },
                { icon: 'ear_listen', label: '客廳察覺風險', value: '65%', pct: 65, barStyle: 'amber' },
                { icon: 'dice_3d', label: '剩餘應變次數', value: '3/3', pct: 100, barStyle: 'none' }
            ],
            questMainTitle: '主線任務：',
            questMainText: '在書房半掩門狀態下完成近距離心動輔導',
            questMainTarget: '（目標：私人書桌區 · 雙人並排座）',
            questMainDone: true,
            questProgress: '課時進度：45/60 分鐘（關鍵升溫期）',
            questSubTitle: '附加挑戰（可選）：',
            questSubs: [
                { text: '保持桌面上攤開講義與筆電作掩護', done: true },
                { text: '在客廳家人送水果敲門前瞬間坐正', done: false },
                { text: '全程維持自然講題語調不露破綻', done: false }
            ],
            radarIcon: 'door_lock',
            radarTitle: '書房門縫視角監測',
            radarLine1: '門縫開度：15°（視線盲區已形成）',
            radarLine2: '安全時段：客廳劇集播放中（剩餘 11 秒）',
            alertTitle: '門外家人（高風險）',
            alertLead: '客廳廚房傳來切水果端盤聲！',
            alertRows: [
                '動向：正端著果盤朝書房走廊走來',
                '狀態：隨時可能直接推門進來送點心',
                '應對：聽見腳步立即點擊「拉開座椅講題」'
            ],
            camsTitle: '環境觀察',
            cams: [
                { label: '書房門縫 · 走廊燈光投射', filter: 'cctv' },
                { label: '餐廳方向（端果盤靠近 · 高風險）', filter: 'door' },
                { label: '客廳沙發（電視聲音正常播放）', filter: 'corridor' }
            ],
            tipsTitle: '輔導提示：',
            tips: [
                '目前正在「手把手近距離指導」階段，注意書房門並未反鎖。',
                '講義與草稿紙務必攤開在桌面正中，方便隨時一秒切換講題姿態。',
                '走廊腳步聲停在門口時，立即點擊「退回半步指點題目」。',
                '送完水果關門後的 15 分鐘為全場最安全黃金互動期。'
            ],
            slotPrefix: '掩護道具：',
            activeSlotIdx: 0,
            slots: [
                { icon: 'book_open', name: '攤開講義' },
                { icon: 'desk_mat', name: '書桌死角' },
                { icon: 'curtain_blind', name: '書架遮擋' },
                { icon: 'phone_mute', name: '計時靜音' },
                { icon: 'door_lock', name: '半掩房門' }
            ],
            activeActionIdx: 0,
            actions: [
                { icon: 'duo_pass', name: '俯身貼近指導', sub: '（進行中）' },
                { icon: 'pause_book', name: '一秒坐正講題', sub: '（緊急掩護）' },
                { icon: 'whisper_mic', name: '壓低聲音耳語', sub: '（維持講課音）' },
                { icon: 'ear_listen', name: '監聽客廳腳步', sub: '（預判推門）' },
                { icon: 'shield_hide', name: '書桌阻隔視線', sub: '（調整角度）' }
            ],
            ultimate: { icon: 'heart_beat', name: '觸發課後專屬劇情', sub: '（心動突破）' }
        },

        night_ward: {
            id: 'night_ward',
            label: '夜間查房 · 獨立病房模擬器',
            theme: 'emerald-clinic',
            badgeIcon: 'badge_medical',
            title: '夜間查房模擬器',
            subtitle: '— 特需單人病房 · 深夜秘密護理 —',
            clockTime: '02:10',
            clockPhase: '(深夜值班 · 走廊熄燈後)',
            stats: [
                { icon: 'stethoscope', label: '專屬護理進度', value: '66%', pct: 66, barStyle: 'olive' },
                { icon: 'eye_scan', label: '護士站巡查風險', value: '59%', pct: 59, barStyle: 'amber' },
                { icon: 'dice_3d', label: '剩餘掩護機會', value: '3/3', pct: 100, barStyle: 'none' }
            ],
            questMainTitle: '主線任務：',
            questMainText: '在隔簾遮蔽下完成深夜一對一特別檢查',
            questMainTarget: '（目標：VIP 單人房 508 · 病床隔簾內）',
            questMainDone: true,
            questProgress: '查房進度：2/3（隔簾已拉合）',
            questSubTitle: '附加挑戰（可選）：',
            questSubs: [
                { text: '拉滿病床白色圍簾遮擋門窗探視孔', done: true },
                { text: '不被走廊夜班巡房值班長推門撞見', done: false },
                { text: '保持心電監護心率不超過警戒閾值', done: false }
            ],
            radarIcon: 'stethoscope',
            radarTitle: '房門探視窗與呼叫鈴',
            radarLine1: '圍簾遮蔽：92%（探視窗視線已阻斷）',
            radarLine2: '安全空檔：下一輪巡房前（剩餘 14 秒）',
            alertTitle: '值班護理長（高風險）',
            alertLead: '走廊遠處傳來查房推車輪聲！',
            alertRows: [
                '位置：距 508 病房還有 2 個房間',
                '狀態：核對夜間查房簽到表',
                '應對：推門瞬間切換「記錄體溫表」即可過關'
            ],
            camsTitle: '環境觀察',
            cams: [
                { label: '病房探視小窗 · 圍簾遮擋中', filter: 'cctv' },
                { label: '住院部走廊（查房車靠近）', filter: 'door' },
                { label: '護士站吧檯（值班螢幕正常）', filter: 'corridor' }
            ],
            tipsTitle: '查房提示：',
            tips: [
                '白色隔簾已完全拉合，門上玻璃探視窗無法直接看清內部。',
                '注意心率數字隨互動上升，過快時可輕聲安撫平復呼吸。',
                '聽見門把手轉動聲時，立即拿起查房夾板假裝核對數據。',
                '巡房車離開本層後將進入長達 30 分鐘的完全獨處窗口。'
            ],
            slotPrefix: '遮蔽設施：',
            activeSlotIdx: 0,
            slots: [
                { icon: 'curtain_blind', name: '病床圍簾' },
                { icon: 'folder_doc', name: '查房記錄板' },
                { icon: 'candle_dim', name: '夜燈模式' },
                { icon: 'sofa_bed', name: '陪護沙發' },
                { icon: 'door_lock', name: '虛掩房門' }
            ],
            activeActionIdx: 0,
            actions: [
                { icon: 'stethoscope', name: '近距離貼身檢查', sub: '（進行中）' },
                { icon: 'curtain_blind', name: '拉緊床邊隔簾', sub: '（阻擋探視窗）' },
                { icon: 'folder_doc', name: '拿起夾板記數據', sub: '（巡房掩護）' },
                { icon: 'whisper_mic', name: '低聲叮囑安撫', sub: '（平復心跳）' },
                { icon: 'ear_listen', name: '傾聽走廊推車聲', sub: '（預判巡查）' }
            ],
            ultimate: { icon: 'heart_beat', name: '執行深夜特別護理', sub: '（解鎖劇情）' }
        },

        hotel_secret: {
            id: 'hotel_secret',
            label: '高空酒店 · 落地窗密會模擬器',
            theme: 'cyber-violet',
            badgeIcon: 'badge_wine',
            title: '高空密會模擬器',
            subtitle: '— 行政景觀套房 · 微醺夜景回合 —',
            clockTime: '22:50',
            clockPhase: '(城市霓虹夜景 · 微醺狀態)',
            stats: [
                { icon: 'wine_glass', label: '微醺情調進度', value: '82%', pct: 82, barStyle: 'pink' },
                { icon: 'eye_scan', label: '落地窗透光警戒', value: '48%', pct: 48, barStyle: 'amber' },
                { icon: 'flame_heat', label: '親密契合度', value: '91%', pct: 91, barStyle: 'pink' }
            ],
            questMainTitle: '主線任務：',
            questMainText: '在微醺夜景氛圍中引導對方進入高潮劇情',
            questMainTarget: '（目標：全景落地窗沙發／大床區）',
            questMainDone: true,
            questProgress: '約會進度：3/3（防線全面瓦解）',
            questSubTitle: '附加挑戰（可選）：',
            questSubs: [
                { text: '開啟電動薄紗簾保留朦朧霓虹光影', done: true },
                { text: '將雙方手機扣放桌面開啟勿擾模式', done: true },
                { text: '應對客房服務敲門送冰桶不露異樣', done: false }
            ],
            radarIcon: 'radar_target',
            radarTitle: '客房門鈴與電動窗簾',
            radarLine1: '室內光線：暖紫氛圍燈（反光極低）',
            radarLine2: '干擾預警：客房送餐預計 20 秒後抵達',
            alertTitle: '客房服務生（中風險）',
            alertLead: '走廊電梯叮聲響起，推車靠近！',
            alertRows: [
                '事由：配送預約香檳與冰桶',
                '狀態：即將按響套房門鈴',
                '應對：披上浴袍在玄關半開門簽收即可'
            ],
            camsTitle: '環境觀察',
            cams: [
                { label: '套房玄關貓眼 · 走廊地毯區', filter: 'cctv' },
                { label: '雙層隔音門（防盜鏈已掛上）', filter: 'door' },
                { label: '全景落地窗（薄紗簾半遮蔽）', filter: 'corridor' }
            ],
            tipsTitle: '氛圍提示：',
            tips: [
                '雙人紅酒微醺狀態已觸發「眼神拉絲」加成效果。',
                '落地窗已拉上透光薄紗，既有夜景氛圍又可防止對棟視線。',
                '門鈴響起時可利用玄關屏風遮擋套房內部視角。',
                '簽收完畢鎖上防盜鏈後即可全身心投入終極浪漫回合。'
            ],
            slotPrefix: '場景切換：',
            activeSlotIdx: 0,
            slots: [
                { icon: 'curtain_blind', name: '全景落地窗' },
                { icon: 'sofa_bed', name: '真皮貴妃榻' },
                { icon: 'wine_glass', name: '迷你吧檯' },
                { icon: 'towel_steam', name: '景觀浴缸' },
                { icon: 'door_lock', name: '玄關防盜鏈' }
            ],
            activeActionIdx: 0,
            actions: [
                { icon: 'wine_glass', name: '碰杯微醺升溫', sub: '（進行中）' },
                { icon: 'curtain_blind', name: '調節電動紗簾', sub: '（朦朧光影）' },
                { icon: 'phone_mute', name: '開啟手機勿擾', sub: '（隔絕外界）' },
                { icon: 'uniform_shirt', name: '披上絲質浴袍', sub: '（開門掩護）' },
                { icon: 'candle_dim', name: '切換暗紫氣氛燈', sub: '（情調拉滿）' }
            ],
            ultimate: { icon: 'flame_heat', name: '開啟徹夜高能回合', sub: '（終極互動）' }
        }
    };

    const SCENARIO_KEYS = Object.keys(GAME_SCENARIO_PRESETS);

    // 默认 9 大模块初始位置偏移 (dxPct, dyPct) 与独立大小 (scale) 及显隐
    function createDefaultModuleTransforms() {
        return {
            brand: { dx: 0, dy: 0, scale: 1, visible: true },
            clock: { dx: 0, dy: 0, scale: 1, visible: true },
            stats: { dx: 0, dy: 0, scale: 1, visible: true },
            quest: { dx: 0, dy: 0, scale: 1, visible: true },
            radar: { dx: 0, dy: 0, scale: 1, visible: true },
            alert: { dx: 0, dy: 0, scale: 1, visible: true },
            cams:  { dx: 0, dy: 0, scale: 1, visible: true },
            tips:  { dx: 0, dy: 0, scale: 1, visible: true },
            deck:  { dx: 0, dy: 0, scale: 1, visible: true }
        };
    }

    function cloneDeep(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    /* ======================================================================
       3. 核心状态管理与持久化
       ====================================================================== */
    const state = {
        scenarioId: 'classroom_note',
        mobileOrient: 'port', // 'port' (9:16 竖屏手游) | 'land' (16:9 横屏手游)
        autoAiOnUpload: true,
        freeEditLayout: false,
        globalScale: 1.0,
        data: cloneDeep(GAME_SCENARIO_PRESETS.classroom_note),
        modsPc: createDefaultModuleTransforms(),
        modsMobile: createDefaultModuleTransforms(),
        customPipImages: {
            alert: '',
            cam0: '',
            cam1: '',
            cam2: ''
        },
        pipCropSeed: 1
    };

    function getActiveModsMap() {
        const rt = document.getElementById('render-target');
        const isMobGame = rt && rt.classList.contains('mode-mobile-game') && state.mobileOrient === 'port';
        return isMobGame ? state.modsMobile : state.modsPc;
    }

    function saveGameHudState() {
        if (window.__isResettingAll) return;
        try {
            const payload = {
                scenarioId: state.scenarioId,
                mobileOrient: state.mobileOrient,
                autoAiOnUpload: state.autoAiOnUpload,
                globalScale: state.globalScale,
                data: state.data,
                modsPc: state.modsPc,
                modsMobile: state.modsMobile,
                pipCropSeed: state.pipCropSeed
            };
            localStorage.setItem(GAME_HUD_STORAGE_KEY, JSON.stringify(payload));
            if (typeof window.__bumpExportMutationVersion === 'function') {
                window.__bumpExportMutationVersion();
            }
        } catch (e) {
            console.warn('GameHUD save warning:', e);
        }
    }

    function loadGameHudState() {
        try {
            const raw = localStorage.getItem(GAME_HUD_STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return;
            if (parsed.scenarioId) state.scenarioId = parsed.scenarioId;
            if (parsed.mobileOrient === 'land' || parsed.mobileOrient === 'port') {
                state.mobileOrient = parsed.mobileOrient;
            }
            if (typeof parsed.autoAiOnUpload === 'boolean') state.autoAiOnUpload = parsed.autoAiOnUpload;
            if (typeof parsed.globalScale === 'number') state.globalScale = Math.min(1.45, Math.max(0.65, parsed.globalScale));
            if (parsed.data && typeof parsed.data === 'object' && parsed.data.title) {
                state.data = Object.assign(cloneDeep(GAME_SCENARIO_PRESETS.classroom_note), parsed.data);
            }
            if (parsed.modsPc && typeof parsed.modsPc === 'object') {
                state.modsPc = Object.assign(createDefaultModuleTransforms(), parsed.modsPc);
            }
            if (parsed.modsMobile && typeof parsed.modsMobile === 'object') {
                state.modsMobile = Object.assign(createDefaultModuleTransforms(), parsed.modsMobile);
            }
            if (typeof parsed.pipCropSeed === 'number') state.pipCropSeed = parsed.pipCropSeed;
        } catch (e) {
            console.warn('GameHUD load warning:', e);
        }
    }

    function stageText(txt) {
        const s = String(txt == null ? '' : txt);
        return (typeof window.toStageTrad === 'function') ? window.toStageTrad(s) : s;
    }

    /* ======================================================================
       4. 实景画中画 (PiP) 监控特写小图实时取景合成引擎（100% 真实画面、零跨域污染）
       ====================================================================== */
    function getActiveMediaSourceElement() {
        const pv = document.getElementById('preview-video');
        const pi = document.getElementById('preview-img');
        const isVid = !!(window.PlayerEngine && window.PlayerEngine.isVideoMode && pv && pv.videoWidth > 0);
        if (isVid) return { el: pv, w: pv.videoWidth, h: pv.videoHeight, isVideo: true };
        if (pi && pi.complete && pi.naturalWidth > 0) return { el: pi, w: pi.naturalWidth, h: pi.naturalHeight, isVideo: false };
        return null;
    }

    function drawProceduralSurveillanceFallback(ctx, w, h, variant) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        if (variant === 'alert' || variant === 'door') {
            g.addColorStop(0, '#2a221e');
            g.addColorStop(0.6, '#1a1615');
            g.addColorStop(1, '#0d0b0c');
        } else if (variant === 'cctv') {
            g.addColorStop(0, '#1e2933');
            g.addColorStop(1, '#0b1117');
        } else {
            g.addColorStop(0, '#171d26');
            g.addColorStop(1, '#07090e');
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // 走廊透视灯带与门框写实光影剪影
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.09)';
        ctx.fillRect(w * 0.34, 0, w * 0.32, h * 0.88);
        ctx.fillStyle = 'rgba(255,248,220,0.22)';
        ctx.fillRect(w * 0.43, h * 0.05, w * 0.14, h * 0.06);

        // 写实人物逆光模糊剪影（绝非卡通）
        ctx.fillStyle = variant === 'alert' ? 'rgba(22, 16, 16, 0.92)' : 'rgba(12, 16, 22, 0.88)';
        const cx = w * 0.5;
        const headR = h * (variant === 'alert' ? 0.16 : 0.12);
        const headY = h * (variant === 'alert' ? 0.36 : 0.42);
        ctx.beginPath();
        ctx.arc(cx, headY, headR, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx, headY + headR * 2.55, headR * 2.15, headR * 1.9, 0, Math.PI, 0, false);
        ctx.fill();
        ctx.restore();
    }

    function paintSinglePipCanvas(canvas, slotKey, variant) {
        if (!canvas) return;
        const w = canvas.width || 240;
        const h = canvas.height || 135;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, w, h);

        // 1) 若用户为该小窗单独上传了自定义特写图片，优先绘制自定义图片
        const customSrc = state.customPipImages[slotKey];
        if (customSrc && canvas.__customImgObj && canvas.__customImgObj.complete && canvas.__customImgObj.naturalWidth > 0) {
            const im = canvas.__customImgObj;
            const ir = im.naturalWidth / im.naturalHeight;
            const cr = w / h;
            let sx = 0, sy = 0, sw = im.naturalWidth, sh = im.naturalHeight;
            if (ir > cr) {
                sw = sh * cr;
                sx = (im.naturalWidth - sw) * 0.5;
            } else {
                sh = sw / cr;
                sy = (im.naturalHeight - sh) * 0.25;
            }
            ctx.drawImage(im, sx, sy, sw, sh, 0, 0, w, h);
        } else {
            // 2) 自动从当前用户上传的真实视频/截图中按多机位取景裁切 + 监控滤镜合成！
            const srcInfo = getActiveMediaSourceElement();
            let drewFromSource = false;
            if (srcInfo && srcInfo.w > 16 && srcInfo.h > 16) {
                try {
                    const seedShift = ((state.pipCropSeed - 1) % 5) * 0.045;
                    // 4 个监控小窗分别取画面不同真实局部区域（模拟球机广角、人物上半身特写、侧面走廊视角）
                    const presets = {
                        alert: { cx: Math.min(0.76, 0.52 + seedShift), cy: 0.28, zoom: 0.44 },
                        cam0:  { cx: Math.max(0.24, 0.30 + seedShift), cy: 0.24, zoom: 0.62 },
                        cam1:  { cx: Math.min(0.78, 0.66 - seedShift), cy: 0.34, zoom: 0.48 },
                        cam2:  { cx: 0.50, cy: Math.min(0.72, 0.56 + seedShift * 0.5), zoom: 0.54 }
                    };
                    const p = presets[slotKey] || presets.cam0;
                    const cr = w / h;
                    let sw = srcInfo.w * p.zoom;
                    let sh = sw / cr;
                    if (sh > srcInfo.h * 0.85) {
                        sh = srcInfo.h * 0.85;
                        sw = sh * cr;
                    }
                    const sx = Math.max(0, Math.min(srcInfo.w - sw, srcInfo.w * p.cx - sw * 0.5));
                    const sy = Math.max(0, Math.min(srcInfo.h - sh, srcInfo.h * p.cy - sh * 0.5));

                    ctx.save();
                    if (variant === 'cctv') {
                        ctx.filter = 'contrast(1.12) saturate(0.62) brightness(0.88)';
                    } else if (variant === 'door' || slotKey === 'alert') {
                        ctx.filter = 'contrast(1.15) saturate(0.82) brightness(0.90)';
                    } else {
                        ctx.filter = 'contrast(1.2) saturate(0.45) brightness(0.72)';
                    }
                    ctx.drawImage(srcInfo.el, sx, sy, sw, sh, 0, 0, w, h);
                    ctx.restore();
                    // 测试是否跨域受限，若受限则回退到无跨域程序化光影监控图
                    ctx.getImageData(0, 0, 1, 1);
                    drewFromSource = true;
                } catch (_corsErr) {
                    drewFromSource = false;
                }
            }
            if (!drewFromSource) {
                drawProceduralSurveillanceFallback(ctx, w, h, slotKey === 'alert' ? 'alert' : variant);
            }
        }

        // 3) 叠加拟真 CCTV 监控暗角、扫描细纹与 REC/视角微标（绝无卡通感，100% 拟真监控质感）
        ctx.save();
        const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.18, w * 0.5, h * 0.5, w * 0.68);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, slotKey === 'alert' ? 'rgba(35,6,6,0.52)' : 'rgba(4,8,15,0.56)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);

        // 细腻扫描线
        ctx.fillStyle = 'rgba(255,255,255,0.035)';
        for (let y = 0; y < h; y += 4) {
            ctx.fillRect(0, y, w, 1);
        }

        // 右上角极细 REC 指示点与机位编号
        ctx.fillStyle = slotKey === 'alert' ? 'rgba(239,68,68,0.92)' : 'rgba(56,189,248,0.82)';
        ctx.beginPath();
        ctx.arc(w - 12, 11, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function refreshAllGamePipCanvases() {
        const hud = document.getElementById('susu-game-hud');
        if (!hud) return;
        paintSinglePipCanvas(document.getElementById('gm-pip-alert-canvas'), 'alert', 'alert');
        const cams = state.data.cams || [];
        paintSinglePipCanvas(document.getElementById('gm-pip-cam0-canvas'), 'cam0', cams[0]?.filter || 'cctv');
        paintSinglePipCanvas(document.getElementById('gm-pip-cam1-canvas'), 'cam1', cams[1]?.filter || 'door');
        paintSinglePipCanvas(document.getElementById('gm-pip-cam2-canvas'), 'cam2', cams[2]?.filter || 'corridor');
    }

    /* ======================================================================
       5. 渲染游戏 HUD 到舞台 & 同步右侧游戏控制面板
       ====================================================================== */
    function applyModuleTransformsToDOM() {
        const hud = document.getElementById('susu-game-hud');
        const rt = document.getElementById('render-target');
        if (!hud || !rt) return;

        rt.classList.toggle('gm-mobile-orient-land', state.mobileOrient === 'land');
        hud.setAttribute('data-gm-theme', state.data.theme || 'amber-tactical');
        hud.classList.toggle('gm-free-layout-on', !!state.freeEditLayout);
        hud.style.setProperty('--gm-global-scale', String(state.globalScale || 1));

        const modsMap = getActiveModsMap();
        hud.querySelectorAll('.gm-mod[data-gm-mod]').forEach(el => {
            const key = el.getAttribute('data-gm-mod');
            const cfg = modsMap[key] || { dx: 0, dy: 0, scale: 1, visible: true };
            el.style.display = cfg.visible === false ? 'none' : '';
            el.style.setProperty('--gm-dx', `${Number(cfg.dx || 0).toFixed(2)}%`);
            el.style.setProperty('--gm-dy', `${Number(cfg.dy || 0).toFixed(2)}%`);
            el.style.setProperty('--gm-mod-scale', String(Number(cfg.scale || 1).toFixed(3)));
            const badge = el.querySelector('.gm-mod-scale-tag');
            if (badge) {
                badge.textContent = `${Math.round((cfg.scale || 1) * 100)}%`;
            }
        });
    }

    function getCurrentSusuLogoSrc() {
        if (window.__SUSU_BUILTIN_LOGO_B64) return window.__SUSU_BUILTIN_LOGO_B64;
        const headerLogo = document.getElementById('header-brand-logo');
        if (headerLogo && headerLogo.src) return headerLogo.src;
        return 'SuSu.png';
    }

    function renderGameHudStage() {
        const hud = document.getElementById('susu-game-hud');
        if (!hud) return;
        const d = state.data;
        const logoSrc = getCurrentSusuLogoSrc();

        // 1. 左上品牌 + 主副标题（左上角使用图二 SuSu 官方圆角 Logo）
        const brandLogoEl = document.getElementById('gm-brand-logo-img');
        if (brandLogoEl) brandLogoEl.src = logoSrc;
        const titleTxtEl = document.getElementById('gm-disp-title');
        if (titleTxtEl) titleTxtEl.textContent = stageText(d.title);
        const titleBadgeEl = document.getElementById('gm-disp-title-badge');
        if (titleBadgeEl) titleBadgeEl.innerHTML = getGameSvgHtml(d.badgeIcon, 'badge_letter');
        const subTxtEl = document.getElementById('gm-disp-subtitle');
        if (subTxtEl) subTxtEl.textContent = stageText(d.subtitle);

        // 2. 顶部居中时间与阶段胶囊
        const clockTimeEl = document.getElementById('gm-disp-clock-time');
        if (clockTimeEl) clockTimeEl.textContent = d.clockTime || '12:32';
        const clockPhaseEl = document.getElementById('gm-disp-clock-phase');
        if (clockPhaseEl) clockPhaseEl.textContent = stageText(d.clockPhase);

        // 3. 右上三维状态数值面板
        const statsBox = document.getElementById('gm-stats-rows');
        if (statsBox && Array.isArray(d.stats)) {
            statsBox.innerHTML = d.stats.map((st, idx) => {
                const hasBar = st.barStyle !== 'none';
                const pct = Math.min(100, Math.max(0, Number(st.pct) || 0));
                return `
                    <div class="gm-stat-row" data-stat-idx="${idx}">
                        <span class="gm-stat-ico">${getGameSvgHtml(st.icon, 'book_open')}</span>
                        <div class="gm-stat-main ${hasBar ? '' : 'no-bar'}">
                            <div class="gm-stat-top">
                                <span class="gm-stat-label gm-editable" data-edit-path="stats.${idx}.label">${stageText(st.label)}</span>
                                <span class="gm-stat-val gm-editable" data-edit-path="stats.${idx}.value">${stageText(st.value)}</span>
                            </div>
                            ${hasBar ? `<div class="gm-stat-track"><div class="gm-stat-fill is-${st.barStyle || 'amber'}" style="width:${pct}%;"></div></div>` : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }

        // 4. 左中主线任务与附加挑战
        const qMainHead = document.getElementById('gm-quest-main-head');
        if (qMainHead) qMainHead.innerHTML = `<span class="gm-caret-ico">${GAME_SVG_ICONS.caret_gold}</span><span class="gm-editable" data-edit-path="questMainTitle">${stageText(d.questMainTitle || '主線任務：')}</span>`;
        const qMainRow = document.getElementById('gm-quest-main-body');
        if (qMainRow) {
            qMainRow.innerHTML = `
                <div class="gm-quest-check-line" data-quest-toggle="main">
                    <span class="gm-chk-svg">${d.questMainDone ? GAME_SVG_ICONS.check_box_on : GAME_SVG_ICONS.check_box_off}</span>
                    <span class="gm-editable" data-edit-path="questMainText">${stageText(d.questMainText)}</span>
                </div>
                <div class="gm-quest-target gm-editable" data-edit-path="questMainTarget">${stageText(d.questMainTarget)}</div>
                <div class="gm-quest-prog gm-editable" data-edit-path="questProgress">${stageText(d.questProgress)}</div>
            `;
        }
        const qSubHead = document.getElementById('gm-quest-sub-head');
        if (qSubHead) qSubHead.innerHTML = `<span class="gm-caret-ico">${GAME_SVG_ICONS.caret_gold}</span><span class="gm-editable" data-edit-path="questSubTitle">${stageText(d.questSubTitle || '附加挑戰（可選）：')}</span>`;
        const qSubList = document.getElementById('gm-quest-sub-list');
        if (qSubList && Array.isArray(d.questSubs)) {
            qSubList.innerHTML = d.questSubs.map((sub, idx) => `
                <div class="gm-quest-check-line" data-quest-toggle="sub-${idx}">
                    <span class="gm-chk-svg">${sub.done ? GAME_SVG_ICONS.check_box_on : GAME_SVG_ICONS.check_box_off}</span>
                    <span class="gm-editable" data-edit-path="questSubs.${idx}.text">${stageText(sub.text)}</span>
                </div>
            `).join('');
        }

        // 5. 画面中上方监控雷达盲区标记
        const radarIcoEl = document.getElementById('gm-radar-ico');
        if (radarIcoEl) radarIcoEl.innerHTML = getGameSvgHtml(d.radarIcon, 'cctv_cam');
        const radarTitleEl = document.getElementById('gm-radar-title');
        if (radarTitleEl) radarTitleEl.textContent = stageText(d.radarTitle);
        const radarL1El = document.getElementById('gm-radar-line1');
        if (radarL1El) radarL1El.textContent = stageText(d.radarLine1);
        const radarL2El = document.getElementById('gm-radar-line2');
        if (radarL2El) radarL2El.textContent = stageText(d.radarLine2);

        // 6. 右中高风险人物警告卡
        const alertIcoEl = document.getElementById('gm-alert-warn-ico');
        if (alertIcoEl) alertIcoEl.innerHTML = GAME_SVG_ICONS.warn_triangle;
        const alertTitleEl = document.getElementById('gm-alert-title');
        if (alertTitleEl) alertTitleEl.textContent = stageText(d.alertTitle);
        const alertLeadEl = document.getElementById('gm-alert-lead');
        if (alertLeadEl) alertLeadEl.innerHTML = `<span class="gm-caret-red">${GAME_SVG_ICONS.caret_gold}</span><span class="gm-editable" data-edit-path="alertLead">${stageText(d.alertLead)}</span>`;
        const alertRowsEl = document.getElementById('gm-alert-rows');
        if (alertRowsEl && Array.isArray(d.alertRows)) {
            alertRowsEl.innerHTML = d.alertRows.map((r, i) => `<div class="gm-alert-row gm-editable" data-edit-path="alertRows.${i}">${stageText(r)}</div>`).join('');
        }

        // 7. 右下环境观察三联监控
        const camsTitleEl = document.getElementById('gm-cams-title');
        if (camsTitleEl) camsTitleEl.textContent = stageText(d.camsTitle || '環境觀察');
        (d.cams || []).forEach((c, idx) => {
            const cap = document.getElementById(`gm-cam${idx}-cap`);
            if (cap) cap.textContent = stageText(c.label);
        });

        // 8. 左下提示面板
        const tipsHeadEl = document.getElementById('gm-tips-head');
        if (tipsHeadEl) tipsHeadEl.innerHTML = `<span class="gm-caret-ico">${GAME_SVG_ICONS.caret_gold}</span><span class="gm-editable" data-edit-path="tipsTitle">${stageText(d.tipsTitle || '提示：')}</span>`;
        const tipsListEl = document.getElementById('gm-tips-list');
        if (tipsListEl && Array.isArray(d.tips)) {
            tipsListEl.innerHTML = d.tips.map((t, idx) => `
                <li class="gm-tip-item"><span class="gm-tip-dot"></span><span class="gm-editable" data-edit-path="tips.${idx}">${stageText(t)}</span></li>
            `).join('');
        }

        // 9. 底部上层 5 格位置/焦点选择栏 + 下层 5 大动作卡 + 右侧红色终极执行圆钮
        const slotPrefixEl = document.getElementById('gm-slot-prefix');
        if (slotPrefixEl) slotPrefixEl.textContent = stageText(d.slotPrefix || '藏匿位置：');
        const slotsWrap = document.getElementById('gm-slots-list');
        if (slotsWrap && Array.isArray(d.slots)) {
            slotsWrap.innerHTML = d.slots.map((sl, idx) => `
                <button type="button" class="gm-slot-btn ${idx === d.activeSlotIdx ? 'is-active' : ''}" data-slot-idx="${idx}">
                    <span class="gm-slot-svg">${getGameSvgHtml(sl.icon, 'book_open')}</span>
                    <span class="gm-slot-name gm-editable" data-edit-path="slots.${idx}.name">${stageText(sl.name)}</span>
                </button>
            `).join('');
        }

        const actionsWrap = document.getElementById('gm-actions-list');
        if (actionsWrap && Array.isArray(d.actions)) {
            actionsWrap.innerHTML = d.actions.map((act, idx) => `
                <button type="button" class="gm-action-card ${idx === d.activeActionIdx ? 'is-active' : ''}" data-action-idx="${idx}">
                    <span class="gm-action-svg">${getGameSvgHtml(act.icon, 'hand_note')}</span>
                    <span class="gm-action-name gm-editable" data-edit-path="actions.${idx}.name">${stageText(act.name)}</span>
                    <span class="gm-action-sub gm-editable" data-edit-path="actions.${idx}.sub">${stageText(act.sub)}</span>
                </button>
            `).join('');
        }

        const ultBtn = document.getElementById('gm-ultimate-orb');
        if (ultBtn && d.ultimate) {
            ultBtn.innerHTML = `
                <span class="gm-ult-ring"></span>
                <span class="gm-ult-svg">${getGameSvgHtml(d.ultimate.icon, 'paper_plane')}</span>
                <span class="gm-ult-name gm-editable" data-edit-path="ultimate.name">${stageText(d.ultimate.name)}</span>
                <span class="gm-ult-sub gm-editable" data-edit-path="ultimate.sub">${stageText(d.ultimate.sub)}</span>
            `;
        }

        applyModuleTransformsToDOM();
        refreshAllGamePipCanvases();
        syncGamePanelControlsFromState();
    }

    function setValueIfNotFocused(id, val) {
        const el = document.getElementById(id);
        if (!el || document.activeElement === el) return;
        el.value = val == null ? '' : String(val);
    }

    function syncGamePanelControlsFromState() {
        const d = state.data;
        setValueIfNotFocused('sel-gm-scenario', state.scenarioId);
        setValueIfNotFocused('sel-gm-theme', d.theme || 'amber-tactical');
        setValueIfNotFocused('sel-gm-mobile-orient', state.mobileOrient);
        setValueIfNotFocused('sel-gm-title-badge', ALL_BADGE_KEYS.includes(d.badgeIcon) ? d.badgeIcon : 'badge_letter');

        const swAutoAi = document.getElementById('sw-gm-auto-ai');
        if (swAutoAi) swAutoAi.checked = !!state.autoAiOnUpload;
        const swFree = document.getElementById('sw-gm-free-layout');
        if (swFree) swFree.checked = !!state.freeEditLayout;
        const topFreeBtn = document.getElementById('btn-top-gm-free-layout');
        if (topFreeBtn) topFreeBtn.classList.toggle('is-active', !!state.freeEditLayout);

        setValueIfNotFocused('in-gm-global-scale', Math.round((state.globalScale || 1) * 100));
        const txtGlobalScale = document.getElementById('txt-gm-global-scale');
        if (txtGlobalScale) txtGlobalScale.textContent = `${Math.round((state.globalScale || 1) * 100)}%`;

        setValueIfNotFocused('in-gm-title', d.title);
        setValueIfNotFocused('in-gm-subtitle', d.subtitle);
        setValueIfNotFocused('in-gm-clock-time', d.clockTime);
        setValueIfNotFocused('in-gm-clock-phase', d.clockPhase);

        if (Array.isArray(d.stats)) {
            d.stats.forEach((st, i) => {
                setValueIfNotFocused(`in-gm-stat${i}-label`, st.label);
                setValueIfNotFocused(`in-gm-stat${i}-val`, st.value);
                setValueIfNotFocused(`in-gm-stat${i}-pct`, st.pct);
            });
        }

        setValueIfNotFocused('in-gm-quest-main', d.questMainText);
        setValueIfNotFocused('in-gm-quest-target', d.questMainTarget);
        setValueIfNotFocused('in-gm-quest-prog', d.questProgress);
        setValueIfNotFocused('in-gm-quest-subs', (d.questSubs || []).map(s => s.text).join('\n'));

        setValueIfNotFocused('in-gm-radar-title', d.radarTitle);
        setValueIfNotFocused('in-gm-radar-l1', d.radarLine1);
        setValueIfNotFocused('in-gm-radar-l2', d.radarLine2);

        setValueIfNotFocused('in-gm-alert-title', d.alertTitle);
        setValueIfNotFocused('in-gm-alert-lead', d.alertLead);
        setValueIfNotFocused('in-gm-alert-rows', (d.alertRows || []).join('\n'));

        setValueIfNotFocused('in-gm-cams-labels', (d.cams || []).map(c => c.label).join('\n'));
        setValueIfNotFocused('in-gm-tips-list', (d.tips || []).join('\n'));
        setValueIfNotFocused('in-gm-slot-prefix', d.slotPrefix);
        setValueIfNotFocused('in-gm-slots-text', (d.slots || []).map(s => s.name).join(' | '));
        setValueIfNotFocused('in-gm-actions-text', (d.actions || []).map(a => `${a.name}${a.sub || ''}`).join('\n'));
        if (d.ultimate) {
            setValueIfNotFocused('in-gm-ult-name', d.ultimate.name);
            setValueIfNotFocused('in-gm-ult-sub', d.ultimate.sub);
        }

        // 模块显隐与单模块缩放同步
        const modsMap = getActiveModsMap();
        Object.keys(modsMap).forEach(modKey => {
            const cfg = modsMap[modKey];
            const sw = document.getElementById(`sw-gm-mod-${modKey}`);
            if (sw) sw.checked = cfg.visible !== false;
            const rng = document.getElementById(`in-gm-scale-${modKey}`);
            if (rng && document.activeElement !== rng) rng.value = String(Math.round((cfg.scale || 1) * 100));
            const lbl = document.getElementById(`txt-gm-scale-${modKey}`);
            if (lbl) lbl.textContent = `${Math.round((cfg.scale || 1) * 100)}%`;
        });
    }

    /* ======================================================================
       6. AI 多模态视觉识别画面 -> 自动生成全套互动游戏界面（含防拦截像素智能引擎）
       ====================================================================== */
    async function captureCurrentFrameAndVisualFeatures() {
        const srcInfo = getActiveMediaSourceElement();
        const stats = { avgLuma: 110, warmRatio: 0.25, skinRatio: 0.15, blueCoolRatio: 0.2, greenRatio: 0.1 };
        let frameDataUrl = '';
        if (!srcInfo) return { frameDataUrl, stats };

        try {
            const c = document.createElement('canvas');
            const maxW = 512;
            c.width = Math.min(maxW, srcInfo.w || 512);
            c.height = Math.max(120, Math.round(c.width * ((srcInfo.h || 288) / (srcInfo.w || 512))));
            const ctx = c.getContext('2d');
            ctx.drawImage(srcInfo.el, 0, 0, c.width, c.height);
            frameDataUrl = c.toDataURL('image/jpeg', 0.78);

            const sc = document.createElement('canvas');
            sc.width = 48;
            sc.height = 48;
            const sctx = sc.getContext('2d');
            sctx.drawImage(c, 0, 0, 48, 48);
            const px = sctx.getImageData(0, 0, 48, 48).data;
            let lumaSum = 0, warmCnt = 0, skinCnt = 0, coolCnt = 0, greenCnt = 0;
            const total = 48 * 48;
            for (let i = 0; i < px.length; i += 4) {
                const r = px[i], g = px[i + 1], b = px[i + 2];
                lumaSum += (0.299 * r + 0.587 * g + 0.114 * b);
                if (r > g && g >= b && (r - b) > 28) warmCnt++;
                if (r > 95 && g > 42 && b > 22 && r > g && (r - Math.min(g, b)) > 16) skinCnt++;
                if (b > r + 14 && b > 70) coolCnt++;
                if (g > r * 1.06 && g > b * 1.04 && g > 65) greenCnt++;
            }
            stats.avgLuma = Math.round(lumaSum / total);
            stats.warmRatio = warmCnt / total;
            stats.skinRatio = skinCnt / total;
            stats.blueCoolRatio = coolCnt / total;
            stats.greenRatio = greenCnt / total;
        } catch (_e) {}
        return { frameDataUrl, stats };
    }

    // 本地智能像素特征匹配引擎（当未配云端 Key 或成人大尺度画面触发云端 Safety Filter 时毫秒级无缝生成）
    function pickSmartLocalScenarioByVisuals(stats, fileNameHint = '') {
        const hint = String(fileNameHint || '').toLowerCase();
        let chosenKey = 'neighbor_bedroom';
        if (/校|課|课|學|学|教|class|school|jk/i.test(hint)) {
            chosenKey = stats.avgLuma > 125 ? 'classroom_note' : 'home_tutor';
        } else if (/辦|办|秘|總|总|OL|office|work/i.test(hint)) {
            chosenKey = 'office_overtime';
        } else if (/車|车|鐵|铁|train|subway|bus/i.test(hint)) {
            chosenKey = 'subway_night';
        } else if (/醫|医|護|护|nurse|hospital|clinic/i.test(hint)) {
            chosenKey = 'night_ward';
        } else if (/spa|油|按摩|溫|温|浴|bath/i.test(hint)) {
            chosenKey = 'private_spa';
        } else if (/酒|hotel|vip|夜/i.test(hint)) {
            chosenKey = 'hotel_secret';
        } else if (stats.greenRatio > 0.18 && stats.avgLuma > 118) {
            chosenKey = 'classroom_note';
        } else if (stats.avgLuma >= 145 && stats.blueCoolRatio > 0.22) {
            chosenKey = 'night_ward';
        } else if (stats.blueCoolRatio > 0.30 && stats.avgLuma < 105) {
            chosenKey = 'subway_night';
        } else if (stats.blueCoolRatio > 0.22) {
            chosenKey = 'office_overtime';
        } else if (stats.skinRatio > 0.28 && stats.warmRatio > 0.36) {
            chosenKey = stats.avgLuma < 95 ? 'hotel_secret' : 'private_spa';
        } else if (stats.warmRatio > 0.30 && stats.avgLuma < 115) {
            chosenKey = 'neighbor_bedroom';
        } else {
            chosenKey = 'home_tutor';
        }

        const base = cloneDeep(GAME_SCENARIO_PRESETS[chosenKey] || GAME_SCENARIO_PRESETS.neighbor_bedroom);
        // 动态微调时间与进度百分比，确保每次上传新截图都独一无二、鲜活真实
        const p1 = Math.floor(38 + Math.random() * 44);
        const p2 = Math.floor(48 + Math.random() * 38);
        if (base.stats[0]) {
            base.stats[0].pct = p1;
            base.stats[0].value = `${p1}%`;
        }
        if (base.stats[1]) {
            base.stats[1].pct = p2;
            base.stats[1].value = `${p2}%`;
        }
        const randMin = String(Math.floor(10 + Math.random() * 48)).padStart(2, '0');
        base.clockTime = (base.clockTime || '22:30').split(':')[0] + ':' + randMin;
        return { scenarioKey: chosenKey, generatedData: base };
    }

    async function requestCloudAiGameHudFromFrame(frameDataUrl, fileNameHint = '') {
        const creds = (typeof window.__getSharedAiCredentials === 'function')
            ? window.__getSharedAiCredentials()
            : { apiKey: localStorage.getItem('LAYA_LIVE_SHARED_AI_KEY') || '', apiUrl: '' };
        const apiKey = (creds && creds.apiKey) ? creds.apiKey.trim() : '';
        if (!apiKey || !/^(AIza|AQ\.)/i.test(apiKey) || !frameDataUrl) return null;

        const base64Data = String(frameDataUrl).split(',')[1];
        if (!base64Data) return null;

        const iconCatalogStr = ALL_ICON_KEYS.join(', ');
        const badgeCatalogStr = ALL_BADGE_KEYS.join(', ');
        const themeCatalogStr = 'amber-tactical, pink-allure, cyan-stealth, warm-onsen, emerald-clinic, cyber-violet';

        const sysPrompt = `你是一位頂級第一人稱沉浸式劇情模擬遊戲 UI 設計師。請仔細觀察這張影視/劇情畫面截圖（場景環境、光線氛圍、人物衣著姿態與潛在戲劇張力，參考文件名：${fileNameHint || '劇情截圖'}），為該畫面量身定制一套極具代入感、刺激感與真實細節的「第一人稱互動模擬器遊戲 HUD 界面」JSON 數據（全部使用繁體中文，嚴禁出現任何 Emoji 表情符號！所有圖標必須從指定矢量圖標 ID 庫中挑選，或提供純淨的單色線性 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">...</svg> 矢量代碼）。

可選 theme 主題：${themeCatalogStr}
可選 badgeIcon 標題徽章：${badgeCatalogStr}
可選 icon 矢量圖標 ID：${iconCatalogStr}

請嚴格只輸出一個合法的 JSON 對象（不要 markdown 代碼塊以外的多餘解釋），字段結構如下：
{
  "theme": "根據畫面色調與氛圍選一個主題",
  "badgeIcon": "選一個最貼合劇情的 badge_*",
  "title": "6~8字模擬器主標題，例如：深夜家訪模擬器 / 辦公室潛入模擬器 / 鄰居借宿模擬器",
  "subtitle": "— 地點 · 核心曖昧或潛行任務 —",
  "clockTime": "HH:MM",
  "clockPhase": "(當前時段與情境階段)",
  "stats": [
    {"icon": "圖標ID", "label": "核心攻略/好感進度名", "value": "55%", "pct": 55, "barStyle": "pink或olive"},
    {"icon": "eye_scan或ear_listen", "label": "暴露/警戒風險名", "value": "68%", "pct": 68, "barStyle": "amber"},
    {"icon": "dice_3d或timer_clock", "label": "剩餘機會或倒數名", "value": "3/3", "pct": 100, "barStyle": "none"}
  ],
  "questMainText": "貼合畫面情境的主線目標（12~18字）",
  "questMainTarget": "（目標：具體角色身份與位置）",
  "questProgress": "任務進度：1/2（當前狀態）",
  "questSubs": [
    {"text": "貼合畫面的附加挑戰1", "done": true},
    {"text": "貼合畫面的附加挑戰2", "done": false},
    {"text": "貼合畫面的附加挑戰3", "done": false}
  ],
  "radarIcon": "圖標ID",
  "radarTitle": "畫面中關鍵門窗/監控/隔音點名稱",
  "radarLine1": "狀態參數（如隔音度/視線角度）",
  "radarLine2": "安全盲區或空窗倒數提示",
  "alertTitle": "門外或場外高風險人物（高風險）",
  "alertLead": "突發緊張動態提示！",
  "alertRows": ["情緒/距離：...", "狀態：...", "目標：..."],
  "cams": [
    {"label": "機位1環境觀察描述", "filter": "cctv"},
    {"label": "機位2高風險位置描述", "filter": "door"},
    {"label": "機位3潛在突襲點描述", "filter": "corridor"}
  ],
  "tips": ["戰術提示1", "戰術提示2", "戰術提示3", "戰術提示4"],
  "slotPrefix": "4字分類名（如 隱蔽位置： / 互動焦點：）：",
  "activeSlotIdx": 0,
  "slots": [
    {"icon": "圖標ID或純<svg>", "name": "2~4字選項1"},
    {"icon": "圖標ID或純<svg>", "name": "2~4字選項2"},
    {"icon": "圖標ID或純<svg>", "name": "2~4字選項3"},
    {"icon": "圖標ID或純<svg>", "name": "2~4字選項4"},
    {"icon": "圖標ID或純<svg>", "name": "2~4字選項5"}
  ],
  "activeActionIdx": 1,
  "actions": [
    {"icon": "圖標ID或純<svg>", "name": "4~5字動作1", "sub": "（副說明）"},
    {"icon": "圖標ID或純<svg>", "name": "4~5字動作2", "sub": "（進行中）"},
    {"icon": "圖標ID或純<svg>", "name": "4~5字動作3", "sub": "（副說明）"},
    {"icon": "圖標ID或純<svg>", "name": "4~5字動作4", "sub": "（緊急掩護）"},
    {"icon": "圖標ID或純<svg>", "name": "4~5字動作5", "sub": "（環境觀察）"}
  ],
  "ultimate": {"icon": "圖標ID或純<svg>", "name": "4~5字終極執行", "sub": "（執行指令）"}
}`;

        const safetyRelax = [
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' }
        ];

        const models = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-2.5-flash'];
        for (const m of models) {
            try {
                const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`;
                const body = {
                    contents: [{
                        role: 'user',
                        parts: [
                            { text: sysPrompt },
                            { inline_data: { mime_type: 'image/jpeg', data: base64Data } }
                        ]
                    }],
                    safetySettings: safetyRelax,
                    generationConfig: {
                        temperature: 0.86,
                        maxOutputTokens: 4096
                    }
                };
                const res = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body)
                });
                if (!res.ok) continue;
                const json = await res.json();
                const parts = json?.candidates?.[0]?.content?.parts || [];
                const rawTxt = parts.filter(p => typeof p.text === 'string' && !p.thought).map(p => p.text).join('\n') || (parts[0]?.text || '');
                if (!rawTxt) continue;
                const jsonMatch = rawTxt.match(/\{[\s\S]*\}/);
                if (!jsonMatch) continue;
                const parsed = JSON.parse(jsonMatch[0]);
                if (parsed && parsed.title && Array.isArray(parsed.actions) && parsed.actions.length >= 4) {
                    return parsed;
                }
            } catch (_err) {}
        }
        return null;
    }

    function stripAllEmojisFromGameObj(obj) {
        if (typeof obj === 'string') {
            if (obj.trim().startsWith('<svg')) return sanitizeAiPureSvg(obj) || 'radar_target';
            return obj.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]+/gu, '').trim();
        }
        if (Array.isArray(obj)) return obj.map(stripAllEmojisFromGameObj);
        if (obj && typeof obj === 'object') {
            const out = {};
            Object.keys(obj).forEach(k => {
                out[k] = stripAllEmojisFromGameObj(obj[k]);
            });
            return out;
        }
        return obj;
    }

    let __aiGeneratingBusy = false;
    async function generateGameHudFromCurrentMedia(isManualClick = false, fileNameHint = '') {
        if (__aiGeneratingBusy) return;
        __aiGeneratingBusy = true;

        const btnAiTop = document.getElementById('btn-top-gm-ai-gen');
        const btnAiSide = document.getElementById('btn-gm-ai-recognize');
        const statusTxt = document.getElementById('txt-gm-ai-status');
        if (btnAiTop) btnAiTop.textContent = 'AI 正在識別畫面…';
        if (btnAiSide) btnAiSide.textContent = '正在分析畫面生成遊戲界面…';
        if (statusTxt) statusTxt.textContent = '正在提取畫面場景、人物與光影特徵…';

        try {
            // 先立即刷新 4 个实景监控小窗，让画中画第一时间贴合新上传的截图/视频
            state.pipCropSeed = (state.pipCropSeed % 9) + 1;
            state.customPipImages = { alert: '', cam0: '', cam1: '', cam2: '' };
            refreshAllGamePipCanvases();

            const { frameDataUrl, stats } = await captureCurrentFrameAndVisualFeatures();
            const cloudResult = await requestCloudAiGameHudFromFrame(frameDataUrl, fileNameHint || window.__lastUploadedMediaName || '');

            if (cloudResult) {
                const cleanCloud = stripAllEmojisFromGameObj(cloudResult);
                const templateBase = cloneDeep(GAME_SCENARIO_PRESETS.office_overtime);
                state.data = Object.assign(templateBase, cleanCloud);
                if (!Array.isArray(state.data.slots) || state.data.slots.length < 5) state.data.slots = templateBase.slots;
                if (!Array.isArray(state.data.actions) || state.data.actions.length < 5) state.data.actions = templateBase.actions;
                renderGameHudStage();
                saveGameHudState();
                if (statusTxt) statusTxt.textContent = `已由 AI 視覺識別生成：《${state.data.title}》`;
                if (isManualClick && typeof window.showToast === 'function') {
                    window.showToast(`已根據畫面 AI 生成遊戲界面：${state.data.title}`);
                }
            } else {
                const { scenarioKey, generatedData } = pickSmartLocalScenarioByVisuals(stats, fileNameHint || window.__lastUploadedMediaName || '');
                state.scenarioId = scenarioKey;
                state.data = stripAllEmojisFromGameObj(generatedData);
                renderGameHudStage();
                saveGameHudState();
                if (statusTxt) statusTxt.textContent = `已根據畫面光影與構圖特徵生成：《${state.data.title}》`;
                if (isManualClick && typeof window.showToast === 'function') {
                    window.showToast(`已根據畫面智能生成遊戲界面：${state.data.title}`);
                }
            }
        } finally {
            __aiGeneratingBusy = false;
            if (btnAiTop) btnAiTop.innerHTML = `<span class="gm-top-svg">${GAME_SVG_ICONS.eye_scan}</span><span>AI 識別生成</span>`;
            if (btnAiSide) btnAiSide.textContent = 'AI 識別當前截圖 / 視頻生成全套遊戲界面';
        }
    }

    /* ======================================================================
       7. 模块自由拖拽位置 + 滚轮/角标独立调大小 + 双击原地改字 + 单击切换开关
       ====================================================================== */
    function setNestedPath(targetObj, pathStr, newVal) {
        const parts = String(pathStr || '').split('.');
        let cur = targetObj;
        for (let i = 0; i < parts.length - 1; i++) {
            const k = /^\d+$/.test(parts[i]) ? Number(parts[i]) : parts[i];
            if (cur[k] == null) return;
            cur = cur[k];
        }
        const lastK = /^\d+$/.test(parts[parts.length - 1]) ? Number(parts[parts.length - 1]) : parts[parts.length - 1];
        cur[lastK] = newVal;
    }

    function bindGameStageInteractions() {
        const hud = document.getElementById('susu-game-hud');
        const rt = document.getElementById('render-target');
        if (!hud || !rt) return;

        // 1) 单击切换底部 5 个位置小卡 / 5 个动作卡 / 任务勾选框
        hud.addEventListener('click', (e) => {
            if (hud.__suppressClickAfterDrag) return;
            const slotBtn = e.target.closest('.gm-slot-btn[data-slot-idx]');
            if (slotBtn && !state.freeEditLayout) {
                state.data.activeSlotIdx = Number(slotBtn.getAttribute('data-slot-idx')) || 0;
                renderGameHudStage();
                saveGameHudState();
                return;
            }
            const actBtn = e.target.closest('.gm-action-card[data-action-idx]');
            if (actBtn && !state.freeEditLayout) {
                state.data.activeActionIdx = Number(actBtn.getAttribute('data-action-idx')) || 0;
                renderGameHudStage();
                saveGameHudState();
                return;
            }
            const chkLine = e.target.closest('.gm-quest-check-line[data-quest-toggle]');
            if (chkLine && !state.freeEditLayout) {
                const tag = chkLine.getAttribute('data-quest-toggle');
                if (tag === 'main') {
                    state.data.questMainDone = !state.data.questMainDone;
                } else if (tag && tag.startsWith('sub-')) {
                    const idx = Number(tag.slice(4));
                    if (state.data.questSubs && state.data.questSubs[idx]) {
                        state.data.questSubs[idx].done = !state.data.questSubs[idx].done;
                    }
                }
                renderGameHudStage();
                saveGameHudState();
                return;
            }
        });

        // 2) 双击任意文字原地编辑（所见即所得）
        hud.addEventListener('dblclick', (e) => {
            const editEl = e.target.closest('.gm-editable[data-edit-path]');
            if (!editEl) return;
            e.preventDefault();
            e.stopPropagation();
            const pathStr = editEl.getAttribute('data-edit-path');
            const curVal = editEl.textContent || '';
            const nextVal = window.prompt('修改遊戲界面文字：', curVal);
            if (nextVal !== null) {
                const cleaned = stripAllEmojisFromGameObj(nextVal);
                setNestedPath(state.data, pathStr, cleaned);
                renderGameHudStage();
                saveGameHudState();
            }
        });

        // 3) 9 大模块自由拖拽移动位置 + 右下角缩放角标拖拽调大小 + 滚轮调大小
        let dragCtx = null;
        hud.addEventListener('pointerdown', (e) => {
            const resizeHandle = e.target.closest('.gm-mod-resize-grip');
            const modEl = e.target.closest('.gm-mod[data-gm-mod]');
            if (!modEl) return;
            if (!state.freeEditLayout && !e.altKey && !resizeHandle) return;
            if (e.button !== 0) return;

            e.preventDefault();
            e.stopPropagation();
            const modKey = modEl.getAttribute('data-gm-mod');
            const modsMap = getActiveModsMap();
            if (!modsMap[modKey]) modsMap[modKey] = { dx: 0, dy: 0, scale: 1, visible: true };
            const rtRect = rt.getBoundingClientRect();

            dragCtx = {
                mode: resizeHandle ? 'resize' : 'move',
                modKey,
                modEl,
                startX: e.clientX,
                startY: e.clientY,
                origDx: modsMap[modKey].dx || 0,
                origDy: modsMap[modKey].dy || 0,
                origScale: modsMap[modKey].scale || 1,
                rtW: Math.max(100, rtRect.width),
                rtH: Math.max(100, rtRect.height),
                moved: false
            };
            modEl.classList.add('is-gm-dragging');
            try { modEl.setPointerCapture(e.pointerId); } catch (_e) {}
        });

        window.addEventListener('pointermove', (e) => {
            if (!dragCtx) return;
            const dxPx = e.clientX - dragCtx.startX;
            const dyPx = e.clientY - dragCtx.startY;
            if (Math.abs(dxPx) > 2 || Math.abs(dyPx) > 2) dragCtx.moved = true;

            const modsMap = getActiveModsMap();
            const cfg = modsMap[dragCtx.modKey];
            if (!cfg) return;

            if (dragCtx.mode === 'resize') {
                const deltaScale = (dxPx + dyPx) / 220;
                cfg.scale = Math.min(1.85, Math.max(0.48, Number((dragCtx.origScale + deltaScale).toFixed(3))));
            } else {
                cfg.dx = Math.min(85, Math.max(-85, dragCtx.origDx + (dxPx / dragCtx.rtW) * 100));
                cfg.dy = Math.min(85, Math.max(-85, dragCtx.origDy + (dyPx / dragCtx.rtH) * 100));
            }
            applyModuleTransformsToDOM();
            syncGamePanelControlsFromState();
        });

        const finishModDrag = () => {
            if (!dragCtx) return;
            dragCtx.modEl.classList.remove('is-gm-dragging');
            if (dragCtx.moved) {
                hud.__suppressClickAfterDrag = true;
                setTimeout(() => { hud.__suppressClickAfterDrag = false; }, 120);
                saveGameHudState();
            }
            dragCtx = null;
        };
        window.addEventListener('pointerup', finishModDrag);
        window.addEventListener('pointercancel', finishModDrag);

        // 开启自由排版模式或按住 Alt 键时，在任意模块上滚动鼠标滚轮直接单独放大/缩小该模块！
        hud.addEventListener('wheel', (e) => {
            const modEl = e.target.closest('.gm-mod[data-gm-mod]');
            if (!modEl || (!state.freeEditLayout && !e.altKey)) return;
            e.preventDefault();
            e.stopPropagation();
            const modKey = modEl.getAttribute('data-gm-mod');
            const modsMap = getActiveModsMap();
            if (!modsMap[modKey]) modsMap[modKey] = { dx: 0, dy: 0, scale: 1, visible: true };
            const step = e.deltaY < 0 ? 0.04 : -0.04;
            modsMap[modKey].scale = Math.min(1.85, Math.max(0.48, Number(((modsMap[modKey].scale || 1) + step).toFixed(3))));
            applyModuleTransformsToDOM();
            syncGamePanelControlsFromState();
            saveGameHudState();
        }, { passive: false });
    }

    /* ======================================================================
       8. 绑定右侧「游戏配置」面板与顶部第二排游戏快捷栏控件
       ====================================================================== */
    function bindGamePanelControls() {
        const selScenario = document.getElementById('sel-gm-scenario');
        if (selScenario) {
            selScenario.addEventListener('change', () => {
                const key = selScenario.value;
                if (GAME_SCENARIO_PRESETS[key]) {
                    state.scenarioId = key;
                    state.data = cloneDeep(GAME_SCENARIO_PRESETS[key]);
                    state.pipCropSeed = (state.pipCropSeed % 9) + 1;
                    renderGameHudStage();
                    saveGameHudState();
                    if (typeof window.showToast === 'function') {
                        window.showToast(`已切換遊戲情景：${state.data.title}`);
                    }
                }
            });
        }

        const cycleNextScenario = () => {
            const curIdx = SCENARIO_KEYS.indexOf(state.scenarioId);
            const nextKey = SCENARIO_KEYS[(curIdx + 1) % SCENARIO_KEYS.length];
            state.scenarioId = nextKey;
            state.data = cloneDeep(GAME_SCENARIO_PRESETS[nextKey]);
            state.pipCropSeed = (state.pipCropSeed % 9) + 1;
            renderGameHudStage();
            saveGameHudState();
            if (typeof window.showToast === 'function') {
                window.showToast(`已切換情景劇本：${state.data.title}`);
            }
        };

        ['btn-top-gm-rand-scene', 'btn-gm-rand-scenario'].forEach(id => {
            const btn = document.getElementById(id);
            if (btn) btn.addEventListener('click', cycleNextScenario);
        });

        ['btn-top-gm-ai-gen', 'btn-gm-ai-recognize'].forEach(id => {
            const btn = document.getElementById(id);
            if (btn) btn.addEventListener('click', () => {
                const rt = document.getElementById('render-target');
                if (rt && !rt.classList.contains('mode-pc-game') && !rt.classList.contains('mode-mobile-game')) {
                    if (window.PlayerEngine && typeof window.PlayerEngine.activateViewportMode === 'function') {
                        window.PlayerEngine.activateViewportMode('mode-pc-game');
                    }
                }
                generateGameHudFromCurrentMedia(true, '');
            });
        });

        const toggleFreeLayout = (forceVal) => {
            state.freeEditLayout = (typeof forceVal === 'boolean') ? forceVal : !state.freeEditLayout;
            applyModuleTransformsToDOM();
            syncGamePanelControlsFromState();
            if (typeof window.showToast === 'function') {
                window.showToast(state.freeEditLayout
                    ? '已開啟自由排版：按住任意模塊拖動位置，滾輪或拖右下角調大小'
                    : '已鎖定遊戲界面排版');
            }
        };

        const btnTopFree = document.getElementById('btn-top-gm-free-layout');
        if (btnTopFree) btnTopFree.addEventListener('click', () => toggleFreeLayout());
        const swFree = document.getElementById('sw-gm-free-layout');
        if (swFree) swFree.addEventListener('change', () => toggleFreeLayout(swFree.checked));

        const resetLayoutNow = () => {
            const rt = document.getElementById('render-target');
            const isMobPort = rt && rt.classList.contains('mode-mobile-game') && state.mobileOrient === 'port';
            if (isMobPort) {
                state.modsMobile = createDefaultModuleTransforms();
            } else {
                state.modsPc = createDefaultModuleTransforms();
            }
            state.globalScale = 1.0;
            applyModuleTransformsToDOM();
            syncGamePanelControlsFromState();
            saveGameHudState();
            if (typeof window.showToast === 'function') {
                window.showToast('已恢復當前遊戲模式默認模塊位置與大小');
            }
        };

        ['btn-top-gm-reset-layout', 'btn-gm-reset-layout'].forEach(id => {
            const btn = document.getElementById(id);
            if (btn) btn.addEventListener('click', resetLayoutNow);
        });

        const applyMobileOrient = (orient) => {
            state.mobileOrient = (orient === 'land') ? 'land' : 'port';
            const rt = document.getElementById('render-target');
            if (rt) rt.classList.toggle('gm-mobile-orient-land', state.mobileOrient === 'land');
            if (window.PlayerEngine && rt && rt.classList.contains('mode-mobile-game')) {
                window.PlayerEngine.cropOrient = (state.mobileOrient === 'port') ? 'port' : 'land';
                if (typeof window.updateStageFitScale === 'function') window.updateStageFitScale();
                window.dispatchEvent(new Event('resize'));
            }
            applyModuleTransformsToDOM();
            syncGamePanelControlsFromState();
            saveGameHudState();
        };

        const selMobOrient = document.getElementById('sel-gm-mobile-orient');
        if (selMobOrient) selMobOrient.addEventListener('change', () => applyMobileOrient(selMobOrient.value));
        const btnTopMobOrient = document.getElementById('btn-top-gm-mob-orient');
        if (btnTopMobOrient) {
            btnTopMobOrient.addEventListener('click', () => {
                const rt = document.getElementById('render-target');
                if (rt && !rt.classList.contains('mode-mobile-game') && window.PlayerEngine && window.PlayerEngine.activateViewportMode) {
                    window.PlayerEngine.activateViewportMode('mode-mobile-game');
                }
                const next = state.mobileOrient === 'port' ? 'land' : 'port';
                applyMobileOrient(next);
                btnTopMobOrient.querySelector('.gm-orient-txt').textContent = next === 'port' ? '豎屏 9:16' : '橫屏 16:9';
            });
        }

        const swAutoAi = document.getElementById('sw-gm-auto-ai');
        if (swAutoAi) {
            swAutoAi.addEventListener('change', () => {
                state.autoAiOnUpload = swAutoAi.checked;
                saveGameHudState();
            });
        }

        const selTheme = document.getElementById('sel-gm-theme');
        if (selTheme) {
            selTheme.addEventListener('change', () => {
                state.data.theme = selTheme.value;
                applyModuleTransformsToDOM();
                saveGameHudState();
            });
        }

        const selBadge = document.getElementById('sel-gm-title-badge');
        if (selBadge) {
            selBadge.addEventListener('change', () => {
                state.data.badgeIcon = selBadge.value;
                renderGameHudStage();
                saveGameHudState();
            });
        }

        const inGlobalScale = document.getElementById('in-gm-global-scale');
        if (inGlobalScale) {
            inGlobalScale.addEventListener('input', () => {
                state.globalScale = Math.min(1.45, Math.max(0.65, (Number(inGlobalScale.value) || 100) / 100));
                const lbl = document.getElementById('txt-gm-global-scale');
                if (lbl) lbl.textContent = `${Math.round(state.globalScale * 100)}%`;
                applyModuleTransformsToDOM();
                saveGameHudState();
            });
        }

        // 绑定 9 大模块独立显隐与独立大小滑块
        ['brand', 'clock', 'stats', 'quest', 'radar', 'alert', 'cams', 'tips', 'deck'].forEach(modKey => {
            const sw = document.getElementById(`sw-gm-mod-${modKey}`);
            if (sw) {
                sw.addEventListener('change', () => {
                    const map = getActiveModsMap();
                    if (!map[modKey]) map[modKey] = { dx: 0, dy: 0, scale: 1, visible: true };
                    map[modKey].visible = sw.checked;
                    applyModuleTransformsToDOM();
                    saveGameHudState();
                });
            }
            const rng = document.getElementById(`in-gm-scale-${modKey}`);
            if (rng) {
                rng.addEventListener('input', () => {
                    const map = getActiveModsMap();
                    if (!map[modKey]) map[modKey] = { dx: 0, dy: 0, scale: 1, visible: true };
                    map[modKey].scale = Math.min(1.85, Math.max(0.48, (Number(rng.value) || 100) / 100));
                    const lbl = document.getElementById(`txt-gm-scale-${modKey}`);
                    if (lbl) lbl.textContent = `${Math.round(map[modKey].scale * 100)}%`;
                    applyModuleTransformsToDOM();
                    saveGameHudState();
                });
            }
        });

        // 绑定文字与数值实时编辑框
        const bindSimpleInput = (id, updater) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('input', () => {
                updater(stripAllEmojisFromGameObj(el.value));
                renderGameHudStage();
                saveGameHudState();
            });
        };

        bindSimpleInput('in-gm-title', v => { state.data.title = v; });
        bindSimpleInput('in-gm-subtitle', v => { state.data.subtitle = v; });
        bindSimpleInput('in-gm-clock-time', v => { state.data.clockTime = v; });
        bindSimpleInput('in-gm-clock-phase', v => { state.data.clockPhase = v; });

        [0, 1, 2].forEach(i => {
            bindSimpleInput(`in-gm-stat${i}-label`, v => { if (state.data.stats[i]) state.data.stats[i].label = v; });
            bindSimpleInput(`in-gm-stat${i}-val`, v => { if (state.data.stats[i]) state.data.stats[i].value = v; });
            const rng = document.getElementById(`in-gm-stat${i}-pct`);
            if (rng) {
                rng.addEventListener('input', () => {
                    const pct = Math.min(100, Math.max(0, Number(rng.value) || 0));
                    if (state.data.stats[i]) {
                        state.data.stats[i].pct = pct;
                        if (state.data.stats[i].barStyle !== 'none') {
                            state.data.stats[i].value = `${pct}%`;
                        }
                    }
                    renderGameHudStage();
                    saveGameHudState();
                });
            }
        });

        bindSimpleInput('in-gm-quest-main', v => { state.data.questMainText = v; });
        bindSimpleInput('in-gm-quest-target', v => { state.data.questMainTarget = v; });
        bindSimpleInput('in-gm-quest-prog', v => { state.data.questProgress = v; });
        bindSimpleInput('in-gm-quest-subs', v => {
            const lines = v.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
            state.data.questSubs = lines.map((txt, idx) => ({
                text: txt,
                done: !!(state.data.questSubs && state.data.questSubs[idx] && state.data.questSubs[idx].done)
            }));
        });

        bindSimpleInput('in-gm-radar-title', v => { state.data.radarTitle = v; });
        bindSimpleInput('in-gm-radar-l1', v => { state.data.radarLine1 = v; });
        bindSimpleInput('in-gm-radar-l2', v => { state.data.radarLine2 = v; });

        bindSimpleInput('in-gm-alert-title', v => { state.data.alertTitle = v; });
        bindSimpleInput('in-gm-alert-lead', v => { state.data.alertLead = v; });
        bindSimpleInput('in-gm-alert-rows', v => {
            state.data.alertRows = v.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        });

        bindSimpleInput('in-gm-cams-labels', v => {
            const lines = v.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
            lines.forEach((lbl, idx) => {
                if (!state.data.cams[idx]) state.data.cams[idx] = { label: lbl, filter: 'cctv' };
                else state.data.cams[idx].label = lbl;
            });
        });

        bindSimpleInput('in-gm-tips-list', v => {
            state.data.tips = v.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        });

        bindSimpleInput('in-gm-slot-prefix', v => { state.data.slotPrefix = v; });
        bindSimpleInput('in-gm-slots-text', v => {
            const names = v.split(/[|｜,，]/).map(s => s.trim()).filter(Boolean);
            names.slice(0, 5).forEach((nm, idx) => {
                if (state.data.slots[idx]) state.data.slots[idx].name = nm;
            });
        });

        bindSimpleInput('in-gm-actions-text', v => {
            const lines = v.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
            lines.slice(0, 5).forEach((ln, idx) => {
                if (!state.data.actions[idx]) return;
                const m = ln.match(/^(.+?)([（(].+[)）])$/);
                if (m) {
                    state.data.actions[idx].name = m[1].trim();
                    state.data.actions[idx].sub = m[2].trim();
                } else {
                    state.data.actions[idx].name = ln;
                }
            });
        });

        bindSimpleInput('in-gm-ult-name', v => { if (state.data.ultimate) state.data.ultimate.name = v; });
        bindSimpleInput('in-gm-ult-sub', v => { if (state.data.ultimate) state.data.ultimate.sub = v; });

        // 重新随机换一组实景监控画中画取景位置 & 随机换全套矢量图标
        const btnRecropPip = document.getElementById('btn-gm-recrop-pip');
        if (btnRecropPip) {
            btnRecropPip.addEventListener('click', () => {
                state.pipCropSeed = (state.pipCropSeed % 9) + 1;
                state.customPipImages = { alert: '', cam0: '', cam1: '', cam2: '' };
                refreshAllGamePipCanvases();
                saveGameHudState();
                if (typeof window.showToast === 'function') {
                    window.showToast('已從當前畫面重新智能取景合成 4 路實景監控特寫');
                }
            });
        }

        const btnShuffleIcons = document.getElementById('btn-gm-shuffle-icons');
        if (btnShuffleIcons) {
            btnShuffleIcons.addEventListener('click', () => {
                const pickRand = (arr, offset) => arr[(Math.floor(Math.random() * arr.length) + offset) % arr.length];
                state.data.badgeIcon = pickRand(ALL_BADGE_KEYS, 1);
                state.data.radarIcon = pickRand(ALL_ICON_KEYS, 2);
                (state.data.slots || []).forEach((s, i) => { s.icon = pickRand(ALL_ICON_KEYS, i * 3); });
                (state.data.actions || []).forEach((a, i) => { a.icon = pickRand(ALL_ICON_KEYS, i * 5 + 1); });
                if (state.data.ultimate) state.data.ultimate.icon = pickRand(ALL_ICON_KEYS, 7);
                renderGameHudStage();
                saveGameHudState();
                if (typeof window.showToast === 'function') {
                    window.showToast('已隨機刷新全套純矢量遊戲圖標組合');
                }
            });
        }

        // 支持单独上传自定义警告人物特写图
        const upAlertPip = document.getElementById('up-gm-alert-pip');
        const btnUpAlertPip = document.getElementById('btn-gm-up-alert-pip');
        if (btnUpAlertPip && upAlertPip) {
            btnUpAlertPip.addEventListener('click', () => upAlertPip.click());
            upAlertPip.addEventListener('change', (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => {
                    const dataUrl = ev.target.result;
                    state.customPipImages.alert = dataUrl;
                    const cvs = document.getElementById('gm-pip-alert-canvas');
                    if (cvs) {
                        const im = new Image();
                        im.onload = () => {
                            cvs.__customImgObj = im;
                            refreshAllGamePipCanvases();
                        };
                        im.src = dataUrl;
                    }
                };
                reader.readAsDataURL(file);
            });
        }
    }

    /* ======================================================================
       9. 对外全局 API 与初始化启动
       ====================================================================== */
    window.isStagePortraitBox = function (boxEl) {
        const el = boxEl || document.getElementById('render-target');
        if (!el) return false;
        if (el.classList.contains('mode-mobile-port')) return true;
        if (el.classList.contains('mode-mobile-game') && !el.classList.contains('gm-mobile-orient-land')) return true;
        return false;
    };

    window.GameHudEngine = {
        state,
        ICONS: GAME_SVG_ICONS,
        PRESETS: GAME_SCENARIO_PRESETS,
        render: renderGameHudStage,
        refreshPips: refreshAllGamePipCanvases,
        applyTransforms: applyModuleTransformsToDOM,
        generateFromMedia: generateGameHudFromCurrentMedia,
        onMediaUploaded(fileName) {
            // 只要上传了新截图或视频，立即同步刷新实景监控画中画；若开启了自动识别则自动生成对应情景游戏界面
            setTimeout(() => {
                refreshAllGamePipCanvases();
                if (state.autoAiOnUpload) {
                    const rt = document.getElementById('render-target');
                    const isInGameMode = rt && (rt.classList.contains('mode-pc-game') || rt.classList.contains('mode-mobile-game'));
                    generateGameHudFromCurrentMedia(isInGameMode, fileName || '');
                }
            }, 180);
        }
    };

    function bootGameHudEngine() {
        loadGameHudState();
        renderGameHudStage();
        bindGameStageInteractions();
        bindGamePanelControls();

        // 视频播放或拖动进度时，低频同步实景监控画中画帧（动态监控画面跟着原视频实时走！）
        const pv = document.getElementById('preview-video');
        const pi = document.getElementById('preview-img');
        if (pi) pi.addEventListener('load', () => setTimeout(refreshAllGamePipCanvases, 60));
        if (pv) {
            pv.addEventListener('loadeddata', () => setTimeout(refreshAllGamePipCanvases, 80));
            pv.addEventListener('seeked', () => refreshAllGamePipCanvases());
            let lastPipTick = 0;
            pv.addEventListener('timeupdate', () => {
                const now = performance.now();
                if (now - lastPipTick < 320) return;
                const rt = document.getElementById('render-target');
                if (rt && (rt.classList.contains('mode-pc-game') || rt.classList.contains('mode-mobile-game'))) {
                    lastPipTick = now;
                    refreshAllGamePipCanvases();
                }
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootGameHudEngine);
    } else {
        bootGameHudEngine();
    }
})();
