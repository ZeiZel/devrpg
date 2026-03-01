export const locales = ['en', 'ru'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const localeNames: Record<Locale, string> = {
  en: 'English',
  ru: 'Русский',
};

// Translation dictionaries
export const translations: Record<Locale, Record<string, string>> = {
  en: {
    // Common
    'common.loading': 'Loading...',
    'common.error': 'An error occurred',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.create': 'Create',
    'common.search': 'Search',
    'common.submit': 'Submit',
    'common.back': 'Back',
    'common.next': 'Next',

    // Auth
    'auth.login': 'Login',
    'auth.register': 'Register',
    'auth.logout': 'Logout',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.confirmPassword': 'Confirm Password',
    'auth.displayName': 'Display Name',
    'auth.forgotPassword': 'Forgot Password?',
    'auth.noAccount': "Don't have an account?",
    'auth.hasAccount': 'Already have an account?',

    // Roadmaps
    'roadmaps.title': 'Learning Roadmaps',
    'roadmaps.selectRoadmap': 'Select a Roadmap',
    'roadmaps.progress': 'Progress',
    'roadmaps.completed': 'Completed',
    'roadmaps.inProgress': 'In Progress',
    'roadmaps.notStarted': 'Not Started',
    'roadmaps.markComplete': 'Mark as Complete',
    'roadmaps.search': 'Search roadmaps...',
    'roadmaps.noSearchResults': 'No roadmaps match your search',
    'roadmaps.noRoadmaps': 'No roadmaps available',
    'roadmaps.notFound': 'Roadmap not found',
    'roadmaps.nodeNotFound': 'Node not found',
    'roadmaps.nodeDetail': 'Node Details',
    'roadmaps.version': 'Version',
    'roadmaps.totalNodes': 'Total Nodes',
    'roadmaps.groups': 'Groups',
    'roadmaps.overallProgress': 'Overall Progress',
    'roadmaps.selectPath': 'Select Learning Path',
    'roadmaps.all': 'All',
    'roadmaps.learningPath': 'Learning Path',
    'roadmaps.backToRoadmap': 'Back to Roadmap',
    'roadmaps.startLearning': 'Start Learning',
    'roadmaps.takeTest': 'Take Test',
    'roadmaps.markedComplete': 'Marked as complete!',
    'roadmaps.startedLearning': 'Started learning!',
    'common.deprecated': 'Deprecated',
    'common.draft': 'Draft',

    // Tests
    'tests.title': 'Tests',
    'tests.startTest': 'Start Test',
    'tests.submitTest': 'Submit Test',
    'tests.timeRemaining': 'Time Remaining',
    'tests.passed': 'Passed!',
    'tests.failed': 'Failed',
    'tests.score': 'Your Score',
    'tests.passingScore': 'Passing Score',

    // Profile
    'profile.title': 'Profile',
    'profile.level': 'Level',
    'profile.xp': 'XP',
    'profile.achievements': 'Achievements',
    'profile.settings': 'Settings',

    // Navigation
    'nav.home': 'Home',
    'nav.roadmaps': 'Roadmaps',
    'nav.tests': 'Tests',
    'nav.posts': 'Posts',
    'nav.chat': 'Chat',
    'nav.profile': 'Profile',
  },
  ru: {
    // Common
    'common.loading': 'Загрузка...',
    'common.error': 'Произошла ошибка',
    'common.save': 'Сохранить',
    'common.cancel': 'Отмена',
    'common.delete': 'Удалить',
    'common.edit': 'Редактировать',
    'common.create': 'Создать',
    'common.search': 'Поиск',
    'common.submit': 'Отправить',
    'common.back': 'Назад',
    'common.next': 'Далее',

    // Auth
    'auth.login': 'Войти',
    'auth.register': 'Регистрация',
    'auth.logout': 'Выйти',
    'auth.email': 'Email',
    'auth.password': 'Пароль',
    'auth.confirmPassword': 'Подтвердите пароль',
    'auth.displayName': 'Имя пользователя',
    'auth.forgotPassword': 'Забыли пароль?',
    'auth.noAccount': 'Нет аккаунта?',
    'auth.hasAccount': 'Уже есть аккаунт?',

    // Roadmaps
    'roadmaps.title': 'Карты обучения',
    'roadmaps.selectRoadmap': 'Выберите карту',
    'roadmaps.progress': 'Прогресс',
    'roadmaps.completed': 'Завершено',
    'roadmaps.inProgress': 'В процессе',
    'roadmaps.notStarted': 'Не начато',
    'roadmaps.markComplete': 'Отметить как завершенное',
    'roadmaps.search': 'Поиск карт...',
    'roadmaps.noSearchResults': 'Карты не найдены',
    'roadmaps.noRoadmaps': 'Нет доступных карт',
    'roadmaps.notFound': 'Карта не найдена',
    'roadmaps.nodeNotFound': 'Тема не найдена',
    'roadmaps.nodeDetail': 'Детали темы',
    'roadmaps.version': 'Версия',
    'roadmaps.totalNodes': 'Всего тем',
    'roadmaps.groups': 'Разделы',
    'roadmaps.overallProgress': 'Общий прогресс',
    'roadmaps.selectPath': 'Выберите путь обучения',
    'roadmaps.all': 'Все',
    'roadmaps.learningPath': 'Путь обучения',
    'roadmaps.backToRoadmap': 'Назад к карте',
    'roadmaps.startLearning': 'Начать обучение',
    'roadmaps.takeTest': 'Пройти тест',
    'roadmaps.markedComplete': 'Отмечено как завершенное!',
    'roadmaps.startedLearning': 'Обучение начато!',
    'common.deprecated': 'Устаревшее',
    'common.draft': 'Черновик',

    // Tests
    'tests.title': 'Тесты',
    'tests.startTest': 'Начать тест',
    'tests.submitTest': 'Завершить тест',
    'tests.timeRemaining': 'Осталось времени',
    'tests.passed': 'Пройдено!',
    'tests.failed': 'Не пройдено',
    'tests.score': 'Ваш результат',
    'tests.passingScore': 'Проходной балл',

    // Profile
    'profile.title': 'Профиль',
    'profile.level': 'Уровень',
    'profile.xp': 'Опыт',
    'profile.achievements': 'Достижения',
    'profile.settings': 'Настройки',

    // Navigation
    'nav.home': 'Главная',
    'nav.roadmaps': 'Карты',
    'nav.tests': 'Тесты',
    'nav.posts': 'Посты',
    'nav.chat': 'Чат',
    'nav.profile': 'Профиль',
  },
};

export function t(key: string, locale: Locale = defaultLocale): string {
  return translations[locale][key] || key;
}
