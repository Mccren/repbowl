import { getLocales } from 'expo-localization';
import { Lang, LangPref } from './types';

const zh = {
  ref_squat: '深蹲 e1RM', ref_bench: '卧推 e1RM', ref_deadlift: '硬拉 e1RM',
  lift_squat: '深蹲', lift_bench: '卧推', lift_deadlift: '硬拉', pr_reps: '次数', pr_group_wl: '举重', pr_group_pl: '力量举/健力',
  total_e1rm: '总成绩（e1RM）', total_actual: '实测 1RM 总成绩', pr_e1rm: 'e1RM ≈ {n} kg', pr_e1rm_note: 'e1RM（估算 1RM）= 重量 ×（1 + 次数 ÷ 30），Epley 公式；做 1 次就是实测。总成绩 = 深蹲 + 卧推 + 硬拉。', pr_need_three: '三项都录入后显示总成绩', pr_best_from: '{kg}×{reps}',
  timers: '计时器', timer_rounds: '🥊 回合计时器', timer_interval: '⏱ 间歇计时器', timer_rounds_title: '回合计时器（搏击）', timer_interval_title: '间歇计时器（减脂）',
  tm_rounds: '回合数', tm_work: '运动 秒', tm_rest: '休息 秒', tm_presets: '预设', tm_start: '▶ 开始', tm_pause: '⏸ 暂停', tm_resume: '▶ 继续', tm_reset: '重置', tm_total: '总时长 {t}',
  tm_ready: '准备', tm_fight: '开打', tm_work_phase: '运动', tm_rest_phase: '休息', tm_round: '第 {n} / {N} 回合', tm_done: '完成 ✓ 已记入训练记录', rounds_done: '{n} 回合',
  tm_hint_rounds: '默认 3 分钟一回合、休息 1 分钟；回合数、时间都能改。手机会在换阶段时震动。', tm_hint_interval: '默认运动 40 秒 / 休息 20 秒，共 8 轮；可以改成 Tabata（20/10）等。手机会在换阶段时震动。',
  cat_all: '全部', category: '类别', cat_combat: '搏击', cat_bodybuilding: '健美', cat_powerlifting: '力量举/健力', cat_fatloss: '减脂', cat_weightlifting: '举重',
  mod_plpr: '力量举总成绩',
  mod_pr: '举重 PR', pct_1rm: '%1RM', pct_of: '参考', ref_snatch: '抓举 PR', ref_cj: '挺举 PR', ref_own: '自填 1RM', own_1rm: '1RM kg', calc_weight: '≈ {n} kg',
  need_max: '先录入 PR，才能算出重量', set_prs: '录入 PR',
  lift_snatch: '抓举', lift_cj: '挺举', lift_total: '总成绩', prs_title: 'PR 记录', prs_sub: '举重：抓举 + 挺举 = 总成绩。力量举/健力：深蹲 + 卧推 + 硬拉 = 总成绩。%1RM 的组会按最好成绩自动算重量。',
  pr_add: '记录新 PR', pr_kg: '重量 kg', pr_save: '保存 PR', pr_history: '历史记录', pr_none: '还没有记录', pr_need_both: '两项都录入后显示总成绩',
  pr_new: '🎉 新纪录！', pr_note: 'PR 只保存在这台设备上。重量计算仅供参考，请根据当天状态和教练建议调整。', pr_open: '查看 / 录入 PR', wl_note_plans: '举重计划的重量由 PR 自动计算',
  edit_plan: '编辑计划', hour: '小时', minute: '分钟',
  hello: '你好 👋',
  tab_home: '首页', tab_plans: '计划', tab_workout: '训练', tab_food: '饮食', tab_settings: '设置',
  today_plan: '今日训练', start_workout: '▶ 开始训练', continue_workout: '▶ 继续训练', no_plan: '还没有计划，先去建一个吧',
  n_ex: '{n} 个动作',
  today_kcal: '今日热量', remaining: '剩余 {n}', over: '超出 {n}', protein: '蛋白质', carbs: '碳水', fat: '脂肪',
  week_workouts: '本周训练', n_times: '{n} 次', water: '💧 喝水', cups: '{n} / {g} 杯',
  edit_home: '✏️ 编辑首页', local_note: '数据只保存在这台设备上 · 没有账号、没有广告',
  weekdays: '日,一,二,三,四,五,六',
  plans: '训练计划', new_plan: '＋ 新建计划', edit: '编辑', duplicate: '复制', delete: '删除', confirm_delete: '确定删除？',
  start: '开始', set_today: '设为今日', is_today: '今日 ✓', copy_suffix: '（副本）', untitled_plan: '新计划',
  plan_name: '计划名称', exercises: '动作', add_exercise: '＋ 添加动作', custom_exercise: '＋ 自定义动作', custom_name: '动作名称',
  sets: '组数', reps: '次数', seconds: '秒数', weight: '重量 kg', rest: '休息 秒', rest_n: '休息 {n} 秒', reps_unit: '次', unit_reps: '按次数', unit_sec: '按秒',
  video_link: '视频链接（YouTube）', video_ph: '粘贴 YouTube 链接', video_bad: '无法识别这个链接',
  video_blocked: '作者关闭了嵌入，请在 YouTube 打开', video_ok: '视频可用 ✓', done: '完成',
  pick_plan: '选择一个计划开始', workout: '训练中', set_n: '第 {n} 组', rest_timer: '休息', skip: '跳过', add30: '+30 秒',
  prev: '← 上一个', next: '下一个 →', finish: '完成训练', cancel_workout: '放弃本次', saved_workout: '已保存训练 ✓',
  my_video: '换成我的视频链接', open_youtube: '在 YouTube 打开', video_none: '这个动作还没有视频',
  history: '最近训练', no_history: '还没有训练记录', sets_done: '{n} 组',
  food: '饮食', scan: '扫条码', manual: '手动记录', ai_photo: 'AI 拍照估算', ai_off: 'AI 已关闭', today: '今天',
  breakfast: '早餐', lunch: '午餐', dinner: '晚餐', snack: '加餐', my_dishes: '⭐ 我的菜', new_dish: '＋ 新建菜品',
  log_to: '记录到', logged: '已记录 ✓', estimate_note: '热量仅供参考，不是医疗建议',
  dish_name: '名称', serving: '份量', kcal: '热量 kcal', protein_g: '蛋白质 g', carbs_g: '碳水 g', fat_g: '脂肪 g', emoji: '图标',
  save_dish: '保存到我的菜', log_now: '现在记录', save_and_log: '保存并记录', name_required: '请填写名称',
  scan_title: '扫描条码', scan_hint: '把条码放进框里', barcode: '条码号码', lookup: '查询', looking: '查询中…',
  not_found: 'Open Food Facts 没有这个商品，可以手动记录', per100: '每 100 g', grams: '吃了多少克', off_credit: '数据来自 Open Food Facts（开放数据库）',
  cam_denied: '没有相机权限，可以手动输入条码', cam_allow: '允许使用相机', cam_web: '网页预览不能用相机扫码，请手动输入条码（手机上可以直接扫）',
  settings: '设置', language: '语言', lang_system: '跟随系统', home_modules: '首页模块', mod_plan: '今日训练', mod_kcal: '今日热量', mod_week: '本周训练', mod_water: '喝水',
  goals: '目标', kcal_goal: '每日热量目标', water_goal: '每日喝水（杯）',
  reminders: '提醒', rem_workout: '训练提醒', rem_meal: '吃饭提醒', rem_water: '喝水提醒', rem_web: '网页预览不会弹提醒；装到手机上才会',
  remind_body_workout: '该练一下了 💪 今天的计划在等你', remind_body_meal: '记得记一下这顿饭 🍱', remind_body_water: '喝杯水吧 💧',
  ai: 'AI 功能', ai_toggle: 'AI 总开关', ai_desc: '默认关闭。关掉时所有核心功能照样能用。', ai_stub: '这一版还没有接入任何 AI，打开开关也不会发送数据。',
  ai_consent_title: '打开 AI 之前', ai_consent_body: '以后开启 AI 拍照估算时，你选的照片和饮食数据会发送给第三方 AI 服务来估算热量。结果只是草稿，需要你确认后才保存。你可以随时关掉。\n\n（当前版本还没有接入 AI，不会发送任何数据。）',
  agree: '同意并打开', cancel: '取消',
  health: 'Apple 健康', health_desc: 'P1 · 需要开发版构建（Expo Go 不支持）', pro_page: '价格 / Pro', export: '导出数据（CSV）', export_desc: 'P1 · 即将推出',
  privacy: '隐私说明', privacy_body: '没有账号、没有广告、没有追踪。训练和饮食数据只存在这台设备的本地数据库里。条码查询会把条码号码发给 Open Food Facts；教学视频由 YouTube 官方播放器播放（适用 Google 隐私政策）。',
  storage: '存储', version: '版本',
  pro_title: '价格一目了然', pro_sub: '核心功能永久免费、没有广告。Pro 只加新功能，不收回免费功能。',
  free: '免费版', free_price: 'US$0 · 永久', free_items: '无限训练计划 · 计时 · 教学视频 · 手动/条码/我的菜记录 · 双语 · 提醒 · 无广告',
  pro_items: 'AI 拍照估算热量 · 进阶统计 · 数据导出', monthly: '月付', yearly: '年付', lifetime: '买断', per_month: '/月', per_year: '/年', once: '一次性',
  coming_soon: '即将推出', restore: '恢复购买', how_cancel: '怎么取消：设置 → 订阅 → 直接打开 Apple「管理订阅」页面，一键取消。',
  price_note: '价格为美元参考价，最终以 App Store 当地分档为准。本版本没有任何付费功能。',
  back: '返回', home_edit: '编辑首页', move_up: '上移', move_down: '下移',
};

export type Key = keyof typeof zh;

const en: Record<Key, string> = {
  ref_squat: 'Squat e1RM', ref_bench: 'Bench e1RM', ref_deadlift: 'Deadlift e1RM',
  lift_squat: 'Squat', lift_bench: 'Bench', lift_deadlift: 'Deadlift', pr_reps: 'Reps', pr_group_wl: 'Weightlifting', pr_group_pl: 'Powerlifting',
  total_e1rm: 'Total (e1RM)', total_actual: 'Actual 1RM total', pr_e1rm: 'e1RM ≈ {n} kg', pr_e1rm_note: 'e1RM (estimated 1RM) = weight × (1 + reps ÷ 30), Epley formula; 1 rep is the real thing. Total = squat + bench + deadlift.', pr_need_three: 'Log all three lifts to see your total', pr_best_from: '{kg}×{reps}',
  timers: 'Timers', timer_rounds: '🥊 Round timer', timer_interval: '⏱ Interval timer', timer_rounds_title: 'Round timer (combat)', timer_interval_title: 'Interval timer (fat loss)',
  tm_rounds: 'Rounds', tm_work: 'Work sec', tm_rest: 'Rest sec', tm_presets: 'Presets', tm_start: '▶ Start', tm_pause: '⏸ Pause', tm_resume: '▶ Resume', tm_reset: 'Reset', tm_total: 'Total {t}',
  tm_ready: 'Get ready', tm_fight: 'FIGHT', tm_work_phase: 'WORK', tm_rest_phase: 'REST', tm_round: 'Round {n} / {N}', tm_done: 'Done ✓ saved to your workout history', rounds_done: '{n} rounds',
  tm_hint_rounds: 'Default 3-min rounds with 1-min rest; rounds and times are adjustable. The phone vibrates at each change.', tm_hint_interval: 'Default 40 s work / 20 s rest × 8; switch to Tabata (20/10) and more. The phone vibrates at each change.',
  cat_all: 'All', category: 'Category', cat_combat: 'Combat', cat_bodybuilding: 'Bodybuilding', cat_powerlifting: 'Powerlifting', cat_fatloss: 'Fat loss', cat_weightlifting: 'Weightlifting',
  mod_plpr: 'Powerlifting total',
  mod_pr: 'Lifting PRs', pct_1rm: '%1RM', pct_of: 'Based on', ref_snatch: 'Snatch PR', ref_cj: 'C&J PR', ref_own: 'Own 1RM', own_1rm: '1RM kg', calc_weight: '≈ {n} kg',
  need_max: 'Enter a PR first to calculate the weight', set_prs: 'Enter PRs',
  lift_snatch: 'Snatch', lift_cj: 'Clean & jerk', lift_total: 'Total', prs_title: 'PR tracking', prs_sub: 'Weightlifting: snatch + clean & jerk = total. Powerlifting: squat + bench + deadlift = total. %1RM sets use your best result to calculate the weight.',
  pr_add: 'Log a new PR', pr_kg: 'Weight kg', pr_save: 'Save PR', pr_history: 'History', pr_none: 'Nothing logged yet', pr_need_both: 'Log both lifts to see your total',
  pr_new: '🎉 New record!', pr_note: 'PRs stay on this device. Calculated weights are a guide only — adjust for how you feel and your coach’s advice.', pr_open: 'View / enter PRs', wl_note_plans: 'Weightlifting plans calculate weights from your PRs',
  edit_plan: 'Edit plan', hour: 'Hour', minute: 'Minute',
  hello: 'Hi 👋',
  tab_home: 'Home', tab_plans: 'Plans', tab_workout: 'Workout', tab_food: 'Food', tab_settings: 'Settings',
  today_plan: "Today's workout", start_workout: '▶ Start workout', continue_workout: '▶ Continue workout', no_plan: 'No plan yet — create one first',
  n_ex: '{n} exercises',
  today_kcal: "Today's calories", remaining: '{n} left', over: '{n} over', protein: 'Protein', carbs: 'Carbs', fat: 'Fat',
  week_workouts: 'This week', n_times: '{n} sessions', water: '💧 Water', cups: '{n} / {g} cups',
  edit_home: '✏️ Edit home', local_note: 'Data stays on this device · no account, no ads',
  weekdays: 'S,M,T,W,T,F,S',
  plans: 'Training plans', new_plan: '+ New plan', edit: 'Edit', duplicate: 'Duplicate', delete: 'Delete', confirm_delete: 'Really delete?',
  start: 'Start', set_today: 'Set as today', is_today: 'Today ✓', copy_suffix: ' (copy)', untitled_plan: 'New plan',
  plan_name: 'Plan name', exercises: 'Exercises', add_exercise: '+ Add exercise', custom_exercise: '+ Custom exercise', custom_name: 'Exercise name',
  sets: 'Sets', reps: 'Reps', seconds: 'Seconds', weight: 'Weight kg', rest: 'Rest sec', rest_n: 'Rest {n}s', reps_unit: 'reps', unit_reps: 'Reps', unit_sec: 'Timed',
  video_link: 'Video link (YouTube)', video_ph: 'Paste a YouTube link', video_bad: "Can't read this link",
  video_blocked: 'Embedding is off for this video — open it on YouTube', video_ok: 'Video OK ✓', done: 'Done',
  pick_plan: 'Pick a plan to start', workout: 'Workout', set_n: 'Set {n}', rest_timer: 'Rest', skip: 'Skip', add30: '+30 s',
  prev: '← Prev', next: 'Next →', finish: 'Finish workout', cancel_workout: 'Discard', saved_workout: 'Workout saved ✓',
  my_video: 'Use my own video link', open_youtube: 'Open on YouTube', video_none: 'No video for this exercise yet',
  history: 'Recent workouts', no_history: 'No workouts yet', sets_done: '{n} sets',
  food: 'Food', scan: 'Scan barcode', manual: 'Log manually', ai_photo: 'AI photo estimate', ai_off: 'AI is off', today: 'Today',
  breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack', my_dishes: '⭐ My dishes', new_dish: '+ New dish',
  log_to: 'Log to', logged: 'Logged ✓', estimate_note: 'Calories are estimates only, not medical advice',
  dish_name: 'Name', serving: 'Serving', kcal: 'Calories kcal', protein_g: 'Protein g', carbs_g: 'Carbs g', fat_g: 'Fat g', emoji: 'Icon',
  save_dish: 'Save to My dishes', log_now: 'Log now', save_and_log: 'Save & log', name_required: 'Please enter a name',
  scan_title: 'Scan barcode', scan_hint: 'Fit the barcode inside the frame', barcode: 'Barcode number', lookup: 'Look up', looking: 'Looking up…',
  not_found: 'Not found on Open Food Facts — log it manually', per100: 'per 100 g', grams: 'Grams eaten', off_credit: 'Data from Open Food Facts (open database)',
  cam_denied: 'No camera permission — type the barcode instead', cam_allow: 'Allow camera', cam_web: "The web preview can't scan with the camera; type the barcode (the phone app scans directly)",
  settings: 'Settings', language: 'Language', lang_system: 'System', home_modules: 'Home modules', mod_plan: "Today's workout", mod_kcal: "Today's calories", mod_week: 'This week', mod_water: 'Water',
  goals: 'Goals', kcal_goal: 'Daily calorie goal', water_goal: 'Daily water (cups)',
  reminders: 'Reminders', rem_workout: 'Workout reminder', rem_meal: 'Meal reminder', rem_water: 'Water reminder', rem_web: "The web preview can't send reminders; the phone app can",
  remind_body_workout: "Time to train 💪 Today's plan is waiting", remind_body_meal: 'Remember to log this meal 🍱', remind_body_water: 'Grab a glass of water 💧',
  ai: 'AI features', ai_toggle: 'AI master switch', ai_desc: 'Off by default. Every core feature works with it off.', ai_stub: 'This version has no AI connected; turning it on sends nothing.',
  ai_consent_title: 'Before you turn on AI', ai_consent_body: "When AI photo estimates arrive, the photos and food data you choose will be sent to a third-party AI service to estimate calories. Results are drafts you confirm before saving. You can turn it off any time.\n\n(This version has no AI connected and sends no data.)",
  agree: 'Agree & turn on', cancel: 'Cancel',
  health: 'Apple Health', health_desc: 'P1 · needs a development build (not in Expo Go)', pro_page: 'Pricing / Pro', export: 'Export data (CSV)', export_desc: 'P1 · coming soon',
  privacy: 'Privacy', privacy_body: "No account, no ads, no tracking. Workout and food data live only in this device's local database. Barcode lookups send the barcode number to Open Food Facts; exercise videos play in YouTube's official player (Google's privacy policy applies).",
  storage: 'Storage', version: 'Version',
  pro_title: 'Prices up front', pro_sub: 'Core features are free forever with no ads. Pro only adds new features — it never takes free ones away.',
  free: 'Free', free_price: 'US$0 · forever', free_items: 'Unlimited plans · timer · exercise videos · manual/barcode/my-dish logging · bilingual · reminders · no ads',
  pro_items: 'AI photo calorie estimates · advanced stats · data export', monthly: 'Monthly', yearly: 'Yearly', lifetime: 'Lifetime', per_month: '/mo', per_year: '/yr', once: 'one-time',
  coming_soon: 'Coming soon', restore: 'Restore purchases', how_cancel: 'How to cancel: Settings → Subscription → opens Apple’s Manage Subscriptions page directly.',
  price_note: 'US$ reference prices; final local prices follow App Store tiers. Nothing can be purchased in this version.',
  back: 'Back', home_edit: 'Edit home', move_up: 'Up', move_down: 'Down',
};

const dict: Record<Lang, Record<Key, string>> = { zh, en };

export function systemLang(): Lang {
  try {
    const code = getLocales()[0]?.languageCode ?? 'en';
    return code.startsWith('zh') ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}
export const resolveLang = (p: LangPref): Lang => (p === 'system' ? systemLang() : p);

export function t(lang: Lang, key: Key | string, vars?: Record<string, string | number>): string {
  let s = (dict[lang] as Record<string, string>)[key] ?? (zh as Record<string, string>)[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}
