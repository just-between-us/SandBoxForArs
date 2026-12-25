export const lessons = [
  {
    id: 'html',
    icon: '</>',
    name: 'HTML и селекторы',
    description: 'Собери карточку из смысловых тегов и свяжи её с CSS через атрибут class.',
    controls: [
      { name: 'accent', label: 'Акцентный цвет', value: '#ff9657', options: [
        { label: 'Оранжевый', value: '#ff9657' },
        { label: 'Зелёный', value: '#b9e090' },
        { label: 'Сиреневый', value: '#c9b4ff' },
      ] },
    ],
    code: ({ accent }) => `<article class="demo-article">\n  <h3>Лисья тропа</h3>\n  <p>Маршрут для вечерней прогулки.</p>\n  <a href="#exercises">К заданиям</a>\n</article>\n\n.demo-article h3 { color: ${accent}; }`,
    exercise: 'Добавь класс demo-highlight к карточке и задай ему рамку. Затем поменяй заголовок и проверь, что CSS по-прежнему применяется.',
  },
  {
    id: 'box',
    icon: '▣',
    name: 'Блочная модель',
    description: 'У каждого элемента есть содержимое, внутренний отступ, рамка и внешний отступ.',
    controls: [
      { name: 'padding', label: 'Padding', value: 20, min: 0, max: 36, unit: 'px' },
      { name: 'border', label: 'Border', value: 2, min: 0, max: 12, unit: 'px' },
      { name: 'margin', label: 'Margin', value: 16, min: 0, max: 36, unit: 'px' },
    ],
    code: ({ padding, border, margin }) => `.demo-box {\n  box-sizing: border-box;\n  padding: ${padding}px;\n  border: ${border}px solid #ff9657;\n  margin: ${margin}px;\n}`,
    exercise: 'Поставь одинаковые значения для padding и margin. Сравни области на схеме, затем проверь размеры в DevTools на вкладке Computed.',
  },
  {
    id: 'flex',
    icon: '⇄',
    name: 'Flexbox',
    description: 'Разложи элементы по одной оси и управляй свободным местом внутри контейнера.',
    controls: [
      { name: 'direction', label: 'flex-direction', value: 'row', options: ['row', 'column'] },
      { name: 'justify', label: 'justify-content', value: 'flex-start', options: ['flex-start', 'center', 'space-between'] },
      { name: 'gap', label: 'Gap', value: 12, min: 0, max: 24, unit: 'px' },
    ],
    code: ({ direction, justify, gap }) => `.demo-flex {\n  display: flex;\n  flex-direction: ${direction};\n  justify-content: ${justify};\n  gap: ${gap}px;\n}`,
    exercise: 'Сделай вертикальный список с равномерным распределением блоков. Затем добавь четвёртый блок в LessonPreview.vue.',
  },
  {
    id: 'grid',
    icon: '▦',
    name: 'CSS Grid',
    description: 'Задай колонки и построй сетку, в которой элементы выравниваются по строкам и столбцам.',
    controls: [
      { name: 'columns', label: 'Колонки', value: 3, min: 1, max: 4 },
      { name: 'gap', label: 'Gap', value: 12, min: 0, max: 24, unit: 'px' },
    ],
    code: ({ columns, gap }) => `.demo-grid {\n  display: grid;\n  grid-template-columns: repeat(${columns}, minmax(0, 1fr));\n  gap: ${gap}px;\n}`,
    exercise: 'Собери сетку из двух колонок. В examples.css добавь первому элементу grid-column: 1 / -1, чтобы он занял всю строку.',
  },
  {
    id: 'responsive',
    icon: '↔',
    name: 'Адаптивность',
    description: 'Изменяй ширину контейнера и наблюдай, как карточки перестраиваются при 420 px.',
    controls: [
      { name: 'width', label: 'Ширина контейнера', value: 480, min: 240, max: 600, unit: 'px' },
    ],
    code: ({ width }) => `.demo-responsive {\n  width: ${width}px;\n  max-width: 100%;\n  container-type: inline-size;\n}\n\n@container (min-width: 420px) {\n  .demo-responsive__grid {\n    grid-template-columns: repeat(3, 1fr);\n  }\n}`,
    exercise: 'Измени порог в examples.css на 360 px. Перетащи ползунок и найди новую точку переключения. Попробуй также сузить окно браузера.',
  },
  {
    id: 'forms',
    icon: '⌨',
    name: 'Формы и состояния',
    description: 'Свяжи label с полем и посмотри, как браузер проверяет email и показывает фокус.',
    controls: [
      { name: 'outline', label: 'Толщина фокуса', value: 2, min: 1, max: 6, unit: 'px' },
    ],
    code: ({ outline }) => `<label for="trail-email">Твой email</label>\n<input id="trail-email" type="email" required />\n\n.demo-form :focus-visible {\n  outline: ${outline}px solid #ff9657;\n  outline-offset: 3px;\n}`,
    exercise: 'Пройди форму клавишей Tab и отправь пустое поле. Добавь поле имени с собственными id и label в LessonPreview.vue.',
  },
  {
    id: 'effects',
    icon: '✧',
    name: 'Движение и эффекты',
    description: 'Сравни :hover и :focus-visible. Скорость перехода задаёт transition, а сдвиг задаёт transform.',
    controls: [
      { name: 'duration', label: 'Длительность', value: 240, min: 0, max: 1000, step: 20, unit: 'ms' },
      { name: 'lift', label: 'Подъём', value: 8, min: 0, max: 20, unit: 'px' },
    ],
    code: ({ duration, lift }) => `.demo-motion {\n  transition: transform ${duration}ms ease;\n}\n\n.demo-motion:is(:hover, :focus-visible) {\n  transform: translateY(${-lift}px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .demo-motion:is(:hover, :focus-visible) {\n    transition: none;\n    transform: none;\n  }\n}`,
    exercise: 'Наведи курсор на кнопку, затем активируй её фокус клавишей Tab. Добавь лёгкое масштабирование вместе с translateY.',
  },
]
