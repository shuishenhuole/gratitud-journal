import { createContext, useContext, useState } from 'react'

type Language = 'zh' | 'en'

interface LanguageContextType {
  language: Language
  toggleLanguage: () => void
  t: (key: string) => string
}

const translations: Record<Language, Record<string, string>> = {
  zh: {
    'nav.today': '今日感恩',
    'nav.lightWall': '光墙',
    'nav.timeline': '时光回溯',
    'nav.stats': '我的数据',
    'today.streak': '天连续记录',
    'today.prompt': '今天有什么让你感到温暖的？',
    'today.placeholder': '写下今天让你感恩的事...',
    'today.tagPlaceholder': '添加标签（回车确认）',
    'today.submit': '记录这束光',
    'today.mood': '此刻心情：',
    'today.useTemplate': '使用模板',
    'today.saveTemplate': '保存为模板',
    'today.todayLight': '今日光芒',
    'timeline.title': '时光回溯',
    'timeline.subtitle': '在时间的长河中找回那些温暖',
    'timeline.search': '搜索关键词、标签或人物...',
    'timeline.dateRange': '至',
    'timeline.clear': '清除',
    'timeline.moodFilter': '情绪筛选：',
    'timeline.all': '全部',
    'timeline.highlight': '抽取一张过往高光卡',
    'timeline.results': '搜索结果',
    'timeline.noResults': '没有找到匹配的记录',
    'lightWall.title': '我的光墙',
    'lightWall.subtitle': '每一束光都是温暖的见证',
    'lightWall.empty': '还没有光芒，去记录今天的感恩吧',
    'lightWall.searchPlaceholder': '搜索关键词、标签或人物...',
    'lightWall.dateTo': '至',
    'lightWall.clear': '清除',
    'lightWall.moodFilter': '情绪筛选：',
    'lightWall.all': '全部',
    'lightWall.foundRecords': '找到',
    'lightWall.records': '条记录',
    'lightWall.noMatch': '没有找到匹配的记录',
    'lightWall.goRecord': '还没有光芒，去记录今天的第一束光吧',
    'lightWall.deleteRecord': '删除这条记录',
    'stats.title': '我的数据',
    'stats.subtitle': '记录成长的轨迹',
    'stats.totalEntries': '总记录数',
    'stats.currentStreak': '连续天数',
    'stats.longestStreak': '最长连续',
    'stats.thisMonth': '本月记录',
    'stats.thisYear': '本年记录',
    'stats.days': '天',
    'stats.entries': '条',
    'stats.recent12Weeks': '最近 12 周',
    'stats.records': '条记录',
    'stats.less': '少',
    'stats.more': '多',
    'stats.hotTags': '热门标签',
    'common.skip': '跳过',
    'common.skipAll': '跳过所有',
    'common.prev': '上一步',
    'common.next': '下一步',
    'common.done': '知道了',
    'common.delete': '删除',
    'common.cancel': '取消',
    'common.confirm': '确认',
    'mood.healing': '治愈',
    'mood.smallJoy': '小确幸',
    'mood.helped': '有人帮我',
    'mood.grateful': '感恩',
    'mood.warm': '温暖',
    'mood.relaxed': '放松',
    'mood.achieved': '成就',
    'welcome.step1Title': '欢迎来到每日一光',
    'welcome.step1Desc': '这是一个温暖的感恩日记空间，记录生活中每一个值得感恩的瞬间。',
    'welcome.step2Title': '每日感恩记录',
    'welcome.step2Desc': '每天写下让你感到温暖的事，积累成属于你的光墙。',
    'welcome.step3Title': '时光回溯',
    'welcome.step3Desc': '随时翻阅过往的感恩，在需要时抽取高光卡重温温暖。',
    'welcome.step4Title': '数据与成长',
    'welcome.step4Desc': '查看你的记录统计，见证感恩习惯的成长轨迹。',
    'welcome.title': '每日一光',
    'welcome.subtitle': '记录温暖，积累光芒',
    'welcome.start': '开始记录',
    'welcome.guide': '查看引导',
  },
  en: {
    'nav.today': 'Today',
    'nav.lightWall': 'Light Wall',
    'nav.timeline': 'Timeline',
    'nav.stats': 'My Stats',
    'today.streak': 'days streak',
    'today.prompt': 'What warmed your heart today?',
    'today.placeholder': 'Write what you are grateful for today...',
    'today.tagPlaceholder': 'Add tags (press Enter)',
    'today.submit': 'Record this light',
    'today.mood': 'Current mood:',
    'today.useTemplate': 'Use template',
    'today.saveTemplate': 'Save as template',
    'today.todayLight': 'Today\'s light',
    'timeline.title': 'Timeline',
    'timeline.subtitle': 'Find warmth in the river of time',
    'timeline.search': 'Search keywords, tags or people...',
    'timeline.dateRange': 'to',
    'timeline.clear': 'Clear',
    'timeline.moodFilter': 'Mood filter:',
    'timeline.all': 'All',
    'timeline.highlight': 'Draw a past highlight card',
    'timeline.results': 'Search results',
    'timeline.noResults': 'No matching records found',
    'lightWall.title': 'My Light Wall',
    'lightWall.subtitle': 'Every light is a witness to warmth',
    'lightWall.empty': 'No lights yet, go record today\'s gratitude',
    'lightWall.searchPlaceholder': 'Search keywords, tags or people...',
    'lightWall.dateTo': 'to',
    'lightWall.clear': 'Clear',
    'lightWall.moodFilter': 'Mood filter:',
    'lightWall.all': 'All',
    'lightWall.foundRecords': 'Found',
    'lightWall.records': 'records',
    'lightWall.noMatch': 'No matching records found',
    'lightWall.goRecord': 'No lights yet, go record your first light today',
    'lightWall.deleteRecord': 'Delete this record',
    'stats.title': 'My Stats',
    'stats.subtitle': 'Track your gratitude journey',
    'stats.totalEntries': 'Total entries',
    'stats.currentStreak': 'Current streak',
    'stats.longestStreak': 'Longest streak',
    'stats.thisMonth': 'This month',
    'stats.thisYear': 'This year',
    'stats.days': 'days',
    'stats.entries': 'entries',
    'stats.recent12Weeks': 'Last 12 weeks',
    'stats.records': 'records',
    'stats.less': 'Less',
    'stats.more': 'More',
    'stats.hotTags': 'Popular tags',
    'common.skip': 'Skip',
    'common.skipAll': 'Skip all',
    'common.prev': 'Previous',
    'common.next': 'Next',
    'common.done': 'Done',
    'common.delete': 'Delete',
    'common.cancel': 'Cancel',
    'common.confirm': 'Confirm',
    'mood.healing': 'Healing',
    'mood.smallJoy': 'Small joy',
    'mood.helped': 'Helped',
    'mood.grateful': 'Grateful',
    'mood.warm': 'Warm',
    'mood.relaxed': 'Relaxed',
    'mood.achieved': 'Achieved',
    'welcome.step1Title': 'Welcome to Daily Light',
    'welcome.step1Desc': 'A warm space for gratitude journal, recording every moment worth being grateful.',
    'welcome.step2Title': 'Daily Gratitude',
    'welcome.step2Desc': 'Write down what warmed you every day, building your own light wall.',
    'welcome.step3Title': 'Timeline',
    'welcome.step3Desc': 'Browse past gratitude anytime, draw highlight cards to relive warmth.',
    'welcome.step4Title': 'Stats & Growth',
    'welcome.step4Desc': 'View your recording stats, witness the growth of your gratitude habit.',
    'welcome.title': 'Daily Light',
    'welcome.subtitle': 'Record warmth, accumulate light',
    'welcome.start': 'Start Recording',
    'welcome.guide': 'View Guide',
  }
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('gratitude-language')
    return (saved as Language) || 'zh'
  })

  const toggleLanguage = () => {
    setLanguage(prev => {
      const newLang = prev === 'zh' ? 'en' : 'zh'
      localStorage.setItem('gratitude-language', newLang)
      return newLang
    })
  }

  const t = (key: string): string => {
    return translations[language][key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}
