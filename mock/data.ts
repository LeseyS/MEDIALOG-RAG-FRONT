export interface MockImage {
  id: number
  url: string
  caption: string
  file: string
  icon: boolean
}

export interface MockSection {
  key: string
  title: string
  breadcrumbs: string[]
  markdown: string
  chm_link: string
  web_link: string
  score: number
  images: MockImage[]
}

function screenshot(id: number, file: string, caption: string): MockImage {
  return { id, url: `/api/v1/images/${id}`, caption, file, icon: false }
}

function icon(id: number, file: string): MockImage {
  return { id, url: `/api/v1/images/${id}`, caption: '', file, icon: true }
}

export const sections: MockSection[] = [
  {
    key: 'planning_making_elements_pl',
    title: 'Настройка сетки расписания',
    breadcrumbs: ['МОДУЛЬ "РАСПИСАНИЕ"', 'НАСТРОЙКИ РАСПИСАНИЯ', 'Элементы расписания', 'Настройка сетки расписания'],
    markdown: [
      '# Настройка сетки расписания',
      '',
      'Сетка расписания задаёт длительность приёма и интервалы, доступные для записи.',
      'Настройка выполняется отдельно для каждого врача или кабинета.',
      '',
      '1. Откройте **Расписание → Настройки → Элементы расписания**.',
      '2. Выберите врача в левом списке.',
      '3. Нажмите кнопку [Рисунок: planning_settings_icon.png] на панели инструментов.',
      '4. В поле **Длительность приёма** укажите значение в минутах.',
      '5. Нажмите **Применить**, затем **Сохранить**.',
      '',
      '[Рисунок: planning_making_09.png — Рисунок 5.22. Задание сетки расписания]',
      '',
      '| Поле | Значение по умолчанию | Примечание |',
      '|---|---|---|',
      '| Длительность приёма | 15 мин | кратно шагу сетки |',
      '| Шаг сетки | 5 мин | меняется в настройках филиала |',
      '| Перерыв | нет | задаётся отдельным элементом |',
      '',
      '[Рисунок: planning_making_10.png — Рисунок 5.23. Параметры элемента расписания]',
      '',
      'Картинка, которой нет среди images, пометкой и останется на бэкенде,',
      'а на экране должна исчезнуть: [Рисунок: missing_file.png — потерянный рисунок]',
      '',
      '## Проверка широкой таблицы',
      '',
      '| Синтаксис функции | Описание функции |',
      '|---|---|',
      '| dbo.fnDirServVFilter(@MEDDEP_ID, @SERV_ID, @PAT_ID) | Скалярная функция, предназначена'
        + ' для вычисления признака необходимости блокировки для изменений услуг, не назначенных'
        + ' автоматически при создании направления. Вызывается, если включён системный параметр'
        + ' PATDIREC_SERV_FILTER. Если функция вернёт "1" — услуга будет доступна для редактирования. |',
      '| dbo.fnGetPatientAge(@PAT_ID, @DATE) | Возвращает возраст пациента на указанную дату. |',
    ].join('\n'),
    chm_link: 'ms-its:MEDIALOG.chm::/planning_making_elements_pl.htm',
    web_link: '/api/v1/help/planning_making_elements_pl.htm',
    score: 0.01639344262295082,
    images: [
      screenshot(12087, 'planning_making_09.png', 'Рисунок 5.22. Задание сетки расписания'),
      screenshot(12088, 'planning_making_10.png', 'Рисунок 5.23. Параметры элемента расписания'),
      icon(286, 'planning_settings_icon.png'),
    ],
  },
  {
    key: 'planning_settings_common',
    title: 'Общие настройки расписания',
    breadcrumbs: ['МОДУЛЬ "РАСПИСАНИЕ"', 'НАСТРОЙКИ РАСПИСАНИЯ', 'Общие настройки'],
    markdown: [
      '# Общие настройки расписания',
      '',
      'Общие настройки действуют на все филиалы, если для филиала не задано собственное значение.',
      '',
      '- Рабочие дни недели.',
      '- Начало и конец рабочего дня.',
      '- Шаг сетки в минутах.',
      '',
      '[Рисунок: planning_common_01.png — Рисунок 5.19. Общие настройки расписания]',
    ].join('\n'),
    chm_link: 'ms-its:MEDIALOG.chm::/planning_settings_common.htm',
    web_link: '/api/v1/help/planning_settings_common.htm',
    score: 0.016129032258064516,
    images: [screenshot(12090, 'planning_common_01.png', 'Рисунок 5.19. Общие настройки расписания')],
  },
  {
    key: 'planning_doctor_worktime',
    title: 'График работы врача',
    breadcrumbs: ['МОДУЛЬ "РАСПИСАНИЕ"', 'РАБОТА С РАСПИСАНИЕМ', 'График работы врача'],
    markdown: [
      '# График работы врача',
      '',
      'График определяет дни и часы, в которые врач доступен для записи.',
      'Без заполненного графика сетка расписания не отображается в журнале записи.',
    ].join('\n'),
    chm_link: 'ms-its:MEDIALOG.chm::/planning_doctor_worktime.htm',
    web_link: '/api/v1/help/planning_doctor_worktime.htm',
    score: 0.015873015873015872,
    images: [],
  },
]

export const answerText = [
  'Сетка расписания настраивается в модуле **Расписание**, отдельно для каждого врача.',
  '',
  '1. Откройте **Расписание → Настройки → Элементы расписания**.',
  '2. Выберите врача в левом списке — справа откроются параметры элемента.',
  '3. В поле **Длительность приёма** укажите значение в минутах; оно должно быть кратно шагу сетки.',
  '',
  '[рисунок 12087]',
  '',
  '4. При необходимости добавьте перерыв отдельным элементом. [рисунок 12088]',
  '5. Нажмите **Применить**, затем **Сохранить**.',
  '',
  'Значения по умолчанию:',
  '',
  '| Поле | Значение | Где меняется |',
  '|---|---|---|',
  '| Длительность приёма | 15 мин | Элементы расписания |',
  '| Шаг сетки | 5 мин | Общие настройки расписания |',
  '| Рабочие часы | 08:00–20:00 | График работы врача |',
  '',
  'Если после сохранения сетка не появилась в журнале записи, проверьте график работы врача:',
  'без него расписание не отображается. [рисунок 99999]',
  '',
  '**Источники:** «Настройка сетки расписания», «Общие настройки расписания», «График работы врача».',
].join('\n')

export function helpPage(key: string): string {
  const section = sections.find((item) => item.web_link.endsWith(`/${key}`))

  return [
    '<!doctype html>',
    '<html lang="ru"><head><meta charset="utf-8">',
    `<title>${section?.title ?? 'Справка МЕДИАЛОГ'}</title>`,
    '<style>body{font:14px/1.5 sans-serif;margin:2rem;max-width:44rem}h1{font-size:1.3rem}',
    'table{border-collapse:collapse}td,th{border:1px solid #c9d4e0;padding:.3rem .6rem}</style>',
    '</head><body>',
    `<h1>${section?.title ?? 'Раздел справки'}</h1>`,
    `<p>Заглушка исходной страницы справки: <code>${key}</code>.</p>`,
    '<p>В настоящем сервисе здесь отдаётся страница распакованного CHM как есть,',
    'в кодировке Windows-1251, вместе со своими css, js и картинками.</p>',
    '</body></html>',
  ].join('')
}

export function imageSvg(id: number, caption: string): string {
  if (caption === '') {
    return [
      '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">',
      '<rect width="32" height="32" rx="6" fill="#1c5d99"/>',
      '<path d="M9 16h14M16 9v14" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>',
      '</svg>',
    ].join('')
  }

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">',
    '<rect width="640" height="400" fill="#eef2f7"/>',
    '<rect x="16" y="16" width="608" height="48" fill="#1c5d99"/>',
    '<rect x="16" y="80" width="280" height="304" fill="#ffffff" stroke="#c9d4e0"/>',
    '<rect x="312" y="80" width="312" height="304" fill="#ffffff" stroke="#c9d4e0"/>',
    '<text x="32" y="47" fill="#ffffff" font-family="sans-serif" font-size="18">МИС Медиалог</text>',
    `<text x="32" y="112" fill="#16202c" font-family="sans-serif" font-size="14">${caption}</text>`,
    `<text x="32" y="140" fill="#5d6b7a" font-family="sans-serif" font-size="12">заглушка изображения #${id}</text>`,
    '</svg>',
  ].join('')
}

export interface MockTask {
  task_id: number
  title: string
  summary: string
  url: string
  status: string
  keywords: string[]
  created_at: string
  last_activity_at?: string
  score: number
}

export const tasks: MockTask[] = [
  {
    task_id: 1001,
    title: 'Пациенту не приходит смс с кодом подтверждения при прикреплении',
    summary:
      'Пациенты жаловались, что код подтверждения не приходит. Причина — сервис рассылки отклонял номера без кода страны. ' +
      'Номера приводятся к формату +7 перед отправкой, добавлена повторная отправка кода.',
    url: 'https://example.planfix.ru/task/1001',
    status: 'выполнена',
    keywords: ['прикрепление', 'смс', 'код подтверждения'],
    created_at: '2025-03-10T09:00:00Z',
    last_activity_at: '2025-03-18T14:30:00Z',
    score: 0.68,
  },
  {
    task_id: 1002,
    title: 'Выбор способа получения кода в форме прикрепления',
    summary: 'В форму прикрепления добавлен выбор: получить код по смс или звонком. По умолчанию — смс.',
    url: 'https://example.planfix.ru/task/1002',
    status: 'в работе',
    keywords: ['прикрепление', 'интерфейс', 'код'],
    created_at: '2025-04-02T08:15:00Z',
    score: 0.61,
  },
  {
    task_id: 1003,
    title: 'Повторная отправка кода блокировалась на десять минут',
    summary: 'Ограничение на повторную отправку сокращено до одной минуты, счётчик попыток сбрасывается после успешного входа.',
    url: 'https://example.planfix.ru/task/1003',
    status: 'отложена',
    keywords: ['код', 'ограничения'],
    created_at: '2025-05-20T11:40:00Z',
    last_activity_at: '2025-06-01T10:00:00Z',
    score: 0.52,
  },
]
