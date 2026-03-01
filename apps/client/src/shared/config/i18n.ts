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
