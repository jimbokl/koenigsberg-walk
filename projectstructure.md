# kenigsberg.live · Карта сайта, пути посетителей и функции

Срез от 27 декабря 2026 года. Версия с ночным полётом. Документ можно анализировать отдельно от репозитория. Все ссылки ведут на публичный сайт.

## 1. Как устроен сайт

[Кёнигсберг](https://kenigsberg.live/) — браузерная прогулка по реконструкции города начала XX века. Главный сценарий — сесть в трамвай, посмотреть город с разных мест и услышать разговор пассажиров. В любой момент можно выйти и продолжить прогулку. Регистрация, установка приложения и оплата для входа не требуются.

Три HTML-страницы. Главная содержит 3D-город, заставку, поездки, карту, галерею, плееры, подарки и справку. Отдельно открываются [обратная связь](https://kenigsberg.live/feedback/) и [материалы для прессы](https://kenigsberg.live/press/). Остальные экраны — состояния главной страницы. Некоторые, например карта или плейлист, открываются кнопкой поверх сцены. Все циклические переходы ниже описаны один раз. В конце дан каталог адресов вплоть до улиц и отдельных фотографий.

### Схема переходов

```text
kenigsberg.live/
├── Зимняя заставка
│   ├── Экскурсия, схема линий или ночной рейс → вагон
│   ├── Ночной полёт → непрерывный обзор → свободный полёт
│   ├── Самостоятельная прогулка → ворота замка
│   └── Ещё, Тогда и сейчас, Фотоархив, Видео → соответствующее окно
├── Город в 3D ← адрес места, ракурса, билета или открытки
│   ├── Замок и остров → панорама → облёт или спуск к улице
│   ├── Транспорт ↔ прогулка ↔ карта и поиск → место
│   ├── Остановка ↔ линия ↔ камера → выход из вагона
│   ├── Название места → справка → связанные фото, если есть
│   ├── Рамка → архив ↔ детали и сравнение → дом в 3D
│   ├── Погода, время, сезон, музыка, звуки, качество, полный экран
│   ├── Конверт → открытка → изображение или ссылка
│   ├── Звезда → празднование полуночи → возврат в город
│   ├── Ещё → полёт, фильм, архив, эпохи, стекло, билет, рассвет, PDF
│   └── Справка → управление, источники, шрифты
├── /feedback/ → форма в странице или на сайте Яндекса
└── /press/ → тексты, фото, видео, условия → загрузка, печать, связь
```

Разделы 1–2 описывают входы и сквозные сценарии. Разделы 3–7 раскрывают действия внутри экранов. В разделах 8–9 собраны управление, сохранение и ограничения. Раздел 10 содержит адреса маршрутов, точек плана, снимков и материалов редакции.

### Входы и первый экран

| Откуда пришли | Первый экран | Следующий шаг |
|---|---|---|
| [Главная зимой](https://kenigsberg.live/) | Заставка с трамваем № 27 | Экскурсия, ночной рейс, ночной полёт, самостоятельная прогулка, выбор линии, «Ещё», сравнение эпох, фотоархив, видео |
| [Обычный сезон](https://kenigsberg.live/?season=classic) | Панорама замка | Выбрать режим, спуститься к воротам, открыть карту, начать облёт |
| Ссылка на место, ракурс или линию | Соответствующая точка или вагон | Управлять сценой без повторного выбора на заставке |
| Ссылка на интерактивный сюжет | Билет, стекло, превращение острова или рассвет | Продолжить сюжет, закрыть его или перейти в поездку |
| Ссылка на архивное фото | Альбом, подробности или сравнение | Увеличить, посмотреть детали, открыть источник или перейти к месту |
| Открытка от другого человека | Восстановленный ракурс и условия | Осмотреться и продолжить маршрут |
| [Ночной полёт](https://kenigsberg.live/#fpv) | Автоматическая камера в зимнем городе | Включить музыку, выбрать момент полёта, выйти в свободный режим |
| [Фильм о замке](https://kenigsberg.live/#fpv-film) | Видеоплеер до запуска 3D | Смотреть фильм, перейти к главе, сменить фильм, закрыть и попасть к замку |
| [Пресса](https://kenigsberg.live/press/) или [отзыв](https://kenigsberg.live/feedback/) | Самостоятельная страница | Прочитать и скачать материалы либо отправить сообщение |
| Город долго грузится или 3D недоступно | Экран загрузки с запасными действиями | Открыть видео, переключить движок, посмотреть план 1905 года или написать разработчику |

## 2. Сценарии от начала до выхода

| Цель | Последовательность | Где оказывается человек |
|---|---|---|
| Войти по приглашению | Открыть QR или ссылку → посмотреть билет → дождаться времени или догнать вагон | Совместный рейс на отдельных устройствах |
| Попробовать за один клик | Главная → «Поехать с экскурсией» → слушать разговор → выбрать место в вагоне | Ломзе, далее обратный путь или выход на улицу |
| Посетить конкретную остановку | Строка маршрута на заставке или кнопка линии в вагоне → список или план → остановка | Вагон уже на выбранном участке |
| Посмотреть город весь вечер | «Ночной рейс» → запуск музыки → скрытие интерфейса → автоматическая смена камер и направлений | Повтор до ручного завершения |
| Лететь над крышами | Заставка или «Ещё» → «Ночной полёт» → музыка, полный экран, повтор по кругу | Крестик плеера оставляет на текущей высоте. Можно лететь самостоятельно |
| Остаться у замка | Схема → «Вокруг замка» → экскурсия или ночной рейс | Вагон продолжает ходить по кольцу |
| Осмотреть один дом | Карта → найти место → подойти → нажать на рамку → открыть оригинал и детали → сравнить с 3D | Вернуться в город к раме или увидеть дом издали |
| Исследовать по фотографии | «Фотоархив» → отфильтровать → выбрать снимок → сравнить → «К этому месту» | Свободная прогулка в историческом окружении |
| Увидеть две эпохи | «Тогда и сейчас» → сопоставить снимки острова | Вернуться к сцене или продолжить исследование острова |
| Вернуть застройку | «Ещё» → «Вернуть город» → ползунок или автоматический показ → спуск к собору | Пешая прогулка либо посадка в трамвай |
| Пройти семь мостов | Карта → задача → найти переправы → собрать отметки → прочесть ответ | Прогресс хранится на этом устройстве |
| Поделиться видом | Конверт → формат → пожелание → сохранить кадр или скопировать ссылку | Получатель открывает тот же вид |
| Подарить поездку | «Ещё» → именной билет → имя, пожелание, время → компостер → JPEG, печать, QR или ссылка | Получатель открывает билет и садится в вагон |
| Оставить рисунок | «Ещё» → «Место у окна» → рисовать на запотевшем стекле → поделиться | Получатель видит рисунок в поездке |
| Изменить атмосферу | Верхняя панель → сезон, время и погода → значок ноты → пьеса, громкость музыки и улицы | Меняется текущая сцена |
| Кататься по реке | Выбрать лодку или коньки при снеге → двигаться по руслу → снова выбрать пеший режим | Возвращение на сушу |
| Посмотреть фильм | «Видео» или «Ещё» → выбрать фильм → глава, перемотка, субтитры → закрыть | Возврат к просмотру города |
| Проверить происхождение | Название места или «?» → историческая справка, источники, лицензии | Материалы проекта либо внешний первоисточник |
| Сообщить об ошибке | «Ещё» или «?» → «Написать разработчику» → отправить форму | Закрытый сбор отзывов |
| Подготовить публикацию | «Для прессы» → материалы, подписи, условия использования → сохранить | PDF, текст, фото, ролик или архив |

## 3. Трамвай, экипаж и звук

[Выбрать линию и остановку](https://kenigsberg.live/#lines). Три линии, 15 мест посадки. На схеме форма знаков дублирует цвет. Можно выбрать остановку на плане или в списке. Две линии двусторонние, третья кольцевая. Время указано для одной экскурсии.

| Линия | Порядок остановок | Время | Реплики |
|---|---|---:|---:|
| [К собору](https://kenigsberg.live/#tram) | У замка → Альтштадт → Кузнечный мост → Кафедральный собор → Медовый мост → Ломзе | 3:25 | 15 |
| [К Бирже](https://kenigsberg.live/#tram-exchange) | Замковая башня → Лавочный мост → Длинная улица → Зелёный мост → Биржа | 2:28 | 11 |
| [Вокруг замка](https://kenigsberg.live/#tram-ring) | Ворота Альбрехта → Замковая площадь → Замковая кирха → Северное крыло → Ворота Альбрехта | 2:42 | 12 |

Вагон ведёт себя автоматически. Есть индикатор пути, следующая остановка, пауза, продолжение, переход к следующей остановке, выбор камеры, поворот взгляда, выбор линии и выход. «Выйти» возвращает к пешему режиму. В кабине видна шкала, в салоне пассажиры, снаружи меняется маршрутная табличка.

- «Слушать» запускает поездку с начала выбранной линии. Мужской и женский синтезированные голоса сопровождают места на маршруте. Музыка и улица становятся тише во время реплик. Есть отключаемые субтитры. После рассказа обратный путь или следующий круг продолжается без повторения диалога.
- Ночной рейс чередует две основные линии. При запуске на кольце остаётся на нём. Доступны автоматическая режиссура, ручной выбор камеры и возврат к автоматике. Переходы между планами скрыты затемнением. Движение мыши или касание возвращает управление. Полноэкранный режим и удержание экрана зависят от браузера.
- В плейлисте 13 пьес, 45 минут 24 секунды до наложения концовок. Есть выбор произведения, перемотка, предыдущая и следующая пьеса, пауза, повтор программы и независимые уровни музыки и городской среды. Для звука может понадобиться действие пользователя. На улицах слышны колёса, звонки и копыта.
- Повозка следует по тем же трём маршрутам. Для неё предусмотрены внешний и внутренний ракурсы.

### Программа музыки

Плейлист общий для трамвая, ночного полёта и самостоятельной прогулки. Круг полёта не обрывает пьесу. Числа ниже соответствуют длительности произведений в программе.

| № | Название | Минуты и секунды |
|---:|---|---:|
| 1 | Снег над Прегелем | 2:31 |
| 2 | Рождественская ярмарка | 2:26 |
| 3 | Свет в окнах собора | 2:45 |
| 4 | Вечер у ёлки | 2:24 |
| 5 | Полночь у замка | 2:48 |
| 6 | На пустой остановке | 3:30 |
| 7 | Медовый мост | 4:00 |
| 8 | Часы в мастерской | 3:20 |
| 9 | У окна кофейни | 4:10 |
| 10 | Зимняя река | 4:30 |
| 11 | Последний пассажир | 3:40 |
| 12 | Фонари на острове | 4:20 |
| 13 | Первое утро января | 5:00 |

## 4. Исследование города

**Навигация.** Логотип возвращает к началу. Верхние кнопки ведут к замку, острову и ночному рейсу. В обычной прогулке доступны название места, описание, переходы между местами, мини-карта и большая карта с поиском и выбором точки. В поиске карты 266 точек. В базовом плане 13 основных мест, 9 переправ и 239 записей улиц. Фотоархив добавляет пять мест осмотра, включая ратушу Альтштадта и старый университет. Двойное нажатие по доступной поверхности переносит туда. По воде и суше действуют разные ограничения движения.

| Режим | Возможности |
|---|---|
| Пешком | Поворот взгляда, движение по улицам, осмотр домов, архивные рамки, мосты |
| Полёт | Свободное движение, высота, обзор с воздуха, посадка на улицу |
| [Ночной полёт](https://kenigsberg.live/#fpv) | 4 минуты 12 секунд по кругу над городом. Музыка, скрытие панелей, перемотка и выход в свободный полёт |
| [Автоматический облёт](https://kenigsberg.live/#flight) | 90 секунд от замка к острову, шкала времени, пауза, выход в свободный полёт |
| [Автомобиль](https://kenigsberg.live/#car) | Руль, газ, задний ход, тормоз |
| [Лодка](https://kenigsberg.live/#boat) | Движение по реке в направлении взгляда |
| [Коньки](https://kenigsberg.live/#ice) | Инерционное скольжение. При снегопаде заменяют лодку |
| Трамвай и экипаж | Посадка, наблюдение и выход без необходимости управлять транспортом |

**Ночной полёт.** Камера огибает замковую башню, показывает двор, снижается вдоль трамвайного пути на Ланггассе, у Биржи поворачивает вдоль Прегеля, облетает собор и возвращается к замку через Альтштадт. Маршрут рассчитывается на устройстве. Загрузки фильма на 80 МБ при этом нет. По прямой ссылке звук запускается кнопкой «С музыкой». При системном уменьшении движения прямая ссылка открывает полёт на паузе. С заставки и из «Ещё» нажатие запускает музыку и запрашивает полный экран. Управление скрывается примерно через четыре секунды, возвращается по движению мыши или касанию. Пробел или кнопка плеера приостанавливает камеру. Музыкой управляет отдельная панель. При выходе через крестик адрес меняется на ссылку с координатами текущего ракурса.

**Карта и поиск.** Можно искать по русскому или немецкому имени, в том числе по части слов. Поиск учитывает варианты написания без диакритики. У части достопримечательностей есть дополнительные названия. Выберите строку в списке, чтобы переместиться к объекту. Карту можно перетаскивать и масштабировать двумя пальцами. Нажатие на произвольное место переносит на ближайшую доступную поверхность. Для точки за границей модели появляется подсказка. Из карточки места можно открыть карту сразу на нужном участке.

**Среда.** Утро, день, вечер, ночь. Ясная погода, туман, дождь и снег. Ёлка переключает праздник и обычный сезон. На улице есть горожане, экипажи, торговые витрины и трамваи. Видны фактура мостовой, фонари, опоры, снег, дым, отражения, ярмарка. На жилых домах объёмные наличники, карнизы, ставни, медальоны, рельефные гирлянды, кованые и каменные балконы. В отдельных окнах движется тюль, опускаются шторы и проходят силуэты. При системном уменьшении движения эта анимация отключается.

**Семь мостов.** [Задание](https://kenigsberg.live/#bridges) отслеживает посещение точек семи исторических мостов. Пролёт сверху не засчитывается. Отметки можно собрать в поездке. После седьмой становится доступен ответ. Проверяется близость к мостам, а не строгая последовательность пересечений.

## 5. Архив и сравнение

- [Фотоархив](https://kenigsberg.live/#photos) содержит 80 изображений. У каждого фото есть карточка с датировкой, описанием и происхождением. На изображениях выделено по три детали, всего 240 пояснений.
- Вкладки «Все», «На домах», «Кнайпхоф», «Замок», «Мосты» и «Город» фильтруют галерею. В карточке доступны увеличение, предыдущий и следующий снимок, авторство, лицензия и копирование ссылки на открытый режим. Стрелки переключают снимки, клавиши 1–3 выбирают деталь. Если полный скан не загрузился, остаётся уменьшенная копия.
- У 14 объектов есть рамки в городе. Карточка открывается с фасада либо из галереи. Один объект может быть виден на нескольких фото. В 33 карточках есть «К рамке» и «Общий вид». Вкладка «На домах» показывает по одному главному снимку на каждую раму. Снимок можно сопоставить с выбранным ракурсом реконструкции при текущем освещении. По кнопке перехода посетитель возвращается к объекту. Перечень ссылок дан ниже.
- [Тогда и сейчас](https://kenigsberg.live/#then-now) сопоставляет исторический Кнайпхоф и современный остров Канта. Это фотографическое сравнение. [Вернуть город](https://kenigsberg.live/#era) показывает другой эффект в 3D — постепенное появление 202 зданий вместо условного парка.
- [Буквы города](https://kenigsberg.live/#type) показывает сочетание исторической и современной гарнитур, ввод пробного текста и [скачивание шрифтов](https://kenigsberg.live/media/Koenigsberg-Kaliningrad.zip).

## 6. Праздничные сценарии, подарки и фильмы

[Меню «Ещё»](https://kenigsberg.live/#stories) доступно на заставке и внутри прогулки. В нём собраны сюжеты, фото, ночной полёт, фильм, печатный набор, обратная связь и материалы для прессы.

- [Первый трамвай года](https://kenigsberg.live/#dawn) запускает рассветный рейс. Утром меняются свет, снег и уличные сценки. Праздничный календарь использует время Калининграда. На 1 января 2027 предусмотрена особая заставка.
- Звезда открывает новогоднее событие с отсчётом, колоколами, салютом и повтором. Вспышки можно отключить. Время живого события привязано к полуночи в Калининграде.
- [Билет](https://kenigsberg.live/#ticket) сохраняет имя, пожелание и время в передаваемой ссылке. Получатель видит эти данные. Общая посадка синхронизируется по часам устройств. При опоздании можно догнать рейс. Это синхронное воспроизведение, без общей комнаты и голосового чата.
- [Стекло](https://kenigsberg.live/#glass) даёт рисовать пальцем или мышью. След снова запотевает. Результат можно передать ссылкой или сохранить в JPEG с данными поездки.
- Конверт создаёт открытку без интерфейса. Форматы 1920 × 1080, 1080 × 1920, 1080 × 1350 и 1800 × 1200 для печати. Изображение с пожеланием и ссылка на ракурс выполняют разные функции.
- [Фильм «Полёт над замком»](https://kenigsberg.live/#fpv-film) длится 1:40. Это фильм из 5 000 исходных кадров 3D-рендера с частотой 50 кадров/с, без нейрообработки видеоряда. Семь глав — башня, крепость, площадь, кирха, Зал московитов, Янтарная комната, панорама. Русский рассказ можно читать в субтитрах. В звуке есть колокола, орган, улица и экипажи. Файл около 80 МБ запрашивается только после выбора фильма. [Зимний рейс](https://kenigsberg.live/media/evening.mp4) длится 50 секунд и повторяется. Между фильмами можно переключаться.
- Интерьеры из фильма доступны в смонтированных сценах. В интерактивной прогулке свободного маршрута по всем залам замка нет.

## 7. Внешние действия

[Написать разработчику](https://kenigsberg.live/feedback/) открывает встроенную Яндекс Форму. Есть переход [на сайт формы](https://forms.yandex.ru/u/6b30e40890290297326b31fd). Логотип возвращает на главную. Отзывы сохраняются в закрытом разделе владельца и не публикуются автоматически.

[Страница для прессы](https://kenigsberg.live/press/) содержит восемь текстовых материалов, подписи, сведения о правах, десять фотографий, вертикальные и горизонтальный ролики, видеоряд без титров и звука для монтажа, скачивание материалов, архивы и печать. [Презентация](https://kenigsberg.live/press/klops.pdf) и [зимний набор](https://kenigsberg.live/press/winter-set.pdf) доступны напрямую. Из вкладок с текстами можно скопировать материал или скачать TXT. Галерея позволяет листать кадры и скачивать оригиналы. Архивы собираются в браузере по запросу. Страница ведёт назад на главную и в форму связи с автором.

## 8. Управление и хранение состояния

| Ввод | Действие |
|---|---|
| Мышь или палец | Поворот взгляда. Двойное нажатие переносит в доступную точку |
| W A S D, стрелки, джойстик | Движение, руление или тяга в зависимости от режима |
| Shift, Q и E, колесо | Ускорение, высота в полёте, приближение или движение |
| Пробел | Пауза поездки или облёта, тормоз автомобиля |
| C, M, H, F | Камера трамвая, карта, скрытие интерфейса, полный экран |
| N, T, P, / | Сезон, время, погода, справка |
| Esc | Закрытие верхнего окна, выход из просмотра либо возврат управления |

Адреса внутри города часто меняются через замену текущей записи истории браузера. Кнопка «Назад» не гарантирует отмену последнего действия. Надёжный выход — крестик панели, «Выйти», Esc или логотип. Обычная ссылка на вагон открывает начало линии. Чтобы передать конкретный момент, используйте открытку.

Прогресс мостов, видимость рамок и предпочтения качества записываются локально, когда браузер разрешает это. Имя в билете и рисунок на стекле доступны всем, у кого есть соответствующая ссылка. Для обратной связи данные отправляются в Яндекс Формы. На сайте нет публичной ленты отзывов или личных кабинетов.

## 9. Условия и ограничения

Город отрисовывается на устройстве. WebGPU и WebGL2 поддерживают одну сцену. В настройках можно выбрать автоматическое, экономное, среднее или высокое качество. Расчёт проходимости использует WASM с запасной реализацией на JavaScript. Качество графики, размеры экрана, разрешение на звук, полный экран и энергосбережение влияют на впечатление. При невозможности загрузить город предусмотрены видео и статический план.

[План города](https://kenigsberg.live/media/1905.svg) служит основой расположения кварталов. Источники относятся к разным годам. Часть застройки, точное расположение декоративных деталей, люди, расписание, праздничный сценарий и кольцо вокруг замка — авторская интерпретация. Сравнение фото и 3D не является геодезическим совмещением. Дополнительные материалы — [концепция](https://kenigsberg.live/concept.md), [план работ](https://kenigsberg.live/backlog.md), [источники](https://kenigsberg.live/history/SOURCES.md).

## 10. Указатель прямых ссылок

Сезон и точка входа сочетаются. Пример — [обычная Длинная улица](https://kenigsberg.live/?season=classic#langgasse). По умолчанию действует праздник. Внутренние параметры качества — `?quality=low`, `medium`, `high`, `auto`. Для проверки движков используются `?engine=webgl` и `?engine=gpu`. Параметр `?rooms=0` отключает новые движения в окнах. Символ # отделяет состояние от пути страницы.

| Шаблон | Назначение |
|---|---|
| `#view=режим,x,z,высота,поворот,наклон` | Зафиксированная позиция. Режимы walk, fly, boat, ice. Координаты внутренние |
| `#pN` | Номер точки в реестре карты, начиная с нуля |
| `#ticket=…`, `#glass=…` | Данные от отправителя подарка или рисунка |
| `?card=…#…` | Состояние открытки и ракурс |
| `#photo=ID`, `#details=ID`, `#compare=ID` | Карточка, три пояснения, сравнение |
| `#frame=ID`, `#house=ID` | Положение у рамы и общий план, только для 14 привязанных объектов |
| [#feedback](https://kenigsberg.live/#feedback) | Перенаправление на форму обратной связи |

Вход с неизвестной меткой открывает общий вид замка. В таблицах ниже приведены осмысленные варианты адресов. Координаты, выбранное время, рисунки и подписи передаются параметрами. Для них приведены шаблоны, поскольку вариантов бесконечно много.

### Все линии и ракурсы

| Назначение | К собору | К Бирже | Вокруг замка |
|---|---|---|---|
| Снаружи | [tram](https://kenigsberg.live/#tram) | [tram-exchange](https://kenigsberg.live/#tram-exchange) | [tram-ring](https://kenigsberg.live/#tram-ring) |
| Кабина | [tram-cab](https://kenigsberg.live/#tram-cab) | [tram-exchange-cab](https://kenigsberg.live/#tram-exchange-cab) | [tram-ring-cab](https://kenigsberg.live/#tram-ring-cab) |
| Справа | [tram-right](https://kenigsberg.live/#tram-right) | [tram-exchange-right](https://kenigsberg.live/#tram-exchange-right) | [tram-ring-right](https://kenigsberg.live/#tram-ring-right) |
| Слева | [tram-left](https://kenigsberg.live/#tram-left) | [tram-exchange-left](https://kenigsberg.live/#tram-exchange-left) | [tram-ring-left](https://kenigsberg.live/#tram-ring-left) |
| Сзади | [tram-rear](https://kenigsberg.live/#tram-rear) | [tram-exchange-rear](https://kenigsberg.live/#tram-exchange-rear) | [tram-ring-rear](https://kenigsberg.live/#tram-ring-rear) |
| Сверху | [tram-sky](https://kenigsberg.live/#tram-sky) | [tram-exchange-sky](https://kenigsberg.live/#tram-exchange-sky) | [tram-ring-sky](https://kenigsberg.live/#tram-ring-sky) |
| Повозка | [horse](https://kenigsberg.live/#horse) | [horse-exchange](https://kenigsberg.live/#horse-exchange) | [horse-ring](https://kenigsberg.live/#horse-ring) |
| Повозка изнутри | [horse-cab](https://kenigsberg.live/#horse-cab) | [horse-exchange-cab](https://kenigsberg.live/#horse-exchange-cab) | [horse-ring-cab](https://kenigsberg.live/#horse-ring-cab) |

### Панорамы и все точки плана

[Замок](https://kenigsberg.live/#castle) · [Остров](https://kenigsberg.live/#island)

| № | Место | Альтернативный адрес |
|---:|---|---|
| 0 | [Королевский замок](https://kenigsberg.live/#p0) | [gate](https://kenigsberg.live/#gate) |
| 1 | [Замковый двор](https://kenigsberg.live/#p1) | [court](https://kenigsberg.live/#court) |
| 2 | [Кафедральный собор](https://kenigsberg.live/#p2) | [dom](https://kenigsberg.live/#dom) |
| 3 | [Остров Канта](https://kenigsberg.live/#p3) | [langgasse](https://kenigsberg.live/#langgasse) |
| 4 | [Биржа](https://kenigsberg.live/#p4) | [exchange](https://kenigsberg.live/#exchange) |
| 5 | [Замковый пруд](https://kenigsberg.live/#p5) | [lake](https://kenigsberg.live/#lake) |
| 6 | [Рыбный рынок](https://kenigsberg.live/#p6) | [fish](https://kenigsberg.live/#fish) |
| 7 | [Альтштадт](https://kenigsberg.live/#p7) | [altstadt](https://kenigsberg.live/#altstadt) |
| 8 | [Ратуша Кнайпхофа](https://kenigsberg.live/#p8) | [rathaus](https://kenigsberg.live/#rathaus) |
| 9 | [Штайндамм](https://kenigsberg.live/#p9) | [steindamm](https://kenigsberg.live/#steindamm) |
| 10 | [Новая синагога](https://kenigsberg.live/#p10) | [synagogue](https://kenigsberg.live/#synagogue) |
| 11 | [Кёнигсгартен](https://kenigsberg.live/#p11) | [garden](https://kenigsberg.live/#garden) |
| 12 | [Альтштадтская кирха](https://kenigsberg.live/#p12) | [church](https://kenigsberg.live/#church) |
| 13 | [Лавочный мост](https://kenigsberg.live/#p13) | — |
| 14 | [Кузнечный мост](https://kenigsberg.live/#p14) | — |
| 15 | [Деревянный мост](https://kenigsberg.live/#p15) | — |
| 16 | [Медовый мост](https://kenigsberg.live/#p16) | — |
| 17 | [Зелёный мост](https://kenigsberg.live/#p17) | — |
| 18 | [Потроховый мост](https://kenigsberg.live/#p18) | — |
| 19 | [Высокий мост](https://kenigsberg.live/#p19) | — |
| 20 | [Замковый мост](https://kenigsberg.live/#p20) | — |
| 21 | [Железнодорожный мост](https://kenigsberg.live/#p21) | — |
| 22 | [Haberberger Wallstraße](https://kenigsberg.live/#p22) | — |
| 23 | [Brandenburger Tor-Straße](https://kenigsberg.live/#p23) | — |
| 24 | [Haberberg](https://kenigsberg.live/#p24) | — |
| 25 | [Artilleriestraße](https://kenigsberg.live/#p25) | — |
| 26 | [Friedländer Wallstr.](https://kenigsberg.live/#p26) | — |
| 27 | [Hasselstr.](https://kenigsberg.live/#p27) | — |
| 28 | [Unter Haberberg](https://kenigsberg.live/#p28) | — |
| 29 | [Bismarckstr.](https://kenigsberg.live/#p29) | — |
| 30 | [Blücherstraße](https://kenigsberg.live/#p30) | — |
| 31 | [Magazinstraße](https://kenigsberg.live/#p31) | — |
| 32 | [Georgsstraße](https://kenigsberg.live/#p32) | — |
| 33 | [Moltkestraße](https://kenigsberg.live/#p33) | — |
| 34 | [Hippelstraße](https://kenigsberg.live/#p34) | — |
| 35 | [1. Sand-G.](https://kenigsberg.live/#p35) | — |
| 36 | [2. Sand-G.](https://kenigsberg.live/#p36) | — |
| 37 | [Alter Garten](https://kenigsberg.live/#p37) | — |
| 38 | [Kronenstraße](https://kenigsberg.live/#p38) | — |
| 39 | [Haberbgerneue G.](https://kenigsberg.live/#p39) | — |
| 40 | [Roonstr.](https://kenigsberg.live/#p40) | — |
| 41 | [3. Sand-G.](https://kenigsberg.live/#p41) | — |
| 42 | [Friedl. Wallstr.](https://kenigsberg.live/#p42) | — |
| 43 | [Nassegärter Feuerweg](https://kenigsberg.live/#p43) | — |
| 44 | [Dammstraße](https://kenigsberg.live/#p44) | — |
| 45 | [Haberberger Str.](https://kenigsberg.live/#p45) | — |
| 46 | [Bahnhofs-Wallstr.](https://kenigsberg.live/#p46) | — |
| 47 | [Philosophendammstraße](https://kenigsberg.live/#p47) | — |
| 48 | [Knochenstraße](https://kenigsberg.live/#p48) | — |
| 49 | [Hintere Vorstadt](https://kenigsberg.live/#p49) | — |
| 50 | [Vordere Vorstadt](https://kenigsberg.live/#p50) | — |
| 51 | [Turner-Str.](https://kenigsberg.live/#p51) | — |
| 52 | [Kaiser-Straße](https://kenigsberg.live/#p52) | — |
| 53 | [Bahnhofstraße](https://kenigsberg.live/#p53) | — |
| 54 | [Bahnhofstraße](https://kenigsberg.live/#p54) | — |
| 55 | [Große Krahngasse](https://kenigsberg.live/#p55) | — |
| 56 | [Kneiph. Holzplatz](https://kenigsberg.live/#p56) | — |
| 57 | [Börsenstraße](https://kenigsberg.live/#p57) | — |
| 58 | [Kneiph. Holzstraße](https://kenigsberg.live/#p58) | — |
| 59 | [Tamnaustraße](https://kenigsberg.live/#p59) | — |
| 60 | [Selkestraße](https://kenigsberg.live/#p60) | — |
| 61 | [Dammstraße](https://kenigsberg.live/#p61) | — |
| 62 | [Synagogenstraße](https://kenigsberg.live/#p62) | — |
| 63 | [Schnürlings-Str.](https://kenigsberg.live/#p63) | — |
| 64 | [Borchertstraße](https://kenigsberg.live/#p64) | — |
| 65 | [Philosoph. Dm.](https://kenigsberg.live/#p65) | — |
| 66 | [Vorstädt.](https://kenigsberg.live/#p66) | — |
| 67 | [Feuergasse](https://kenigsberg.live/#p67) | — |
| 68 | [Klapper-Wse.](https://kenigsberg.live/#p68) | — |
| 69 | [Weidendamm](https://kenigsberg.live/#p69) | — |
| 70 | [Zugangswegzur Wiesenfront](https://kenigsberg.live/#p70) | — |
| 71 | [Plantage](https://kenigsberg.live/#p71) | — |
| 72 | [Altstädtsche Holzwiesenstraße](https://kenigsberg.live/#p72) | — |
| 73 | [Kurfürstendamm](https://kenigsberg.live/#p73) | — |
| 74 | [Hint. Lomse](https://kenigsberg.live/#p74) | — |
| 75 | [Vord. Lomse](https://kenigsberg.live/#p75) | — |
| 76 | [Lindenstraße](https://kenigsberg.live/#p76) | — |
| 77 | [Hochmeisterstr.](https://kenigsberg.live/#p77) | — |
| 78 | [Pregelstraße](https://kenigsberg.live/#p78) | — |
| 79 | [Dom-G.](https://kenigsberg.live/#p79) | — |
| 80 | [Kneiphofsche Langgasse](https://kenigsberg.live/#p80) | — |
| 81 | [Bahnhofs-Wallstraße](https://kenigsberg.live/#p81) | — |
| 82 | [Pauperh.](https://kenigsberg.live/#p82) | — |
| 83 | [Kohlmarkt](https://kenigsberg.live/#p83) | — |
| 84 | [Magisterstr.](https://kenigsberg.live/#p84) | — |
| 85 | [Fleischbänkenstr.](https://kenigsberg.live/#p85) | — |
| 86 | [Brotbänkenstr.](https://kenigsberg.live/#p86) | — |
| 87 | [Kneiph.](https://kenigsberg.live/#p87) | — |
| 88 | [Baumstraße](https://kenigsberg.live/#p88) | — |
| 89 | [Krausenecksche Wallstraße](https://kenigsberg.live/#p89) | — |
| 90 | [Holländer](https://kenigsberg.live/#p90) | — |
| 91 | [Licentstr.](https://kenigsberg.live/#p91) | — |
| 92 | [Alter Graben](https://kenigsberg.live/#p92) | — |
| 93 | [Steindamm](https://kenigsberg.live/#p93) | — |
| 94 | [Ausfalltor-G.](https://kenigsberg.live/#p94) | — |
| 95 | [Bollwerks-G.](https://kenigsberg.live/#p95) | — |
| 96 | [Licentgrabenstr.](https://kenigsberg.live/#p96) | — |
| 97 | [Lastadienstraße](https://kenigsberg.live/#p97) | — |
| 98 | [Unt. Fischmarkt](https://kenigsberg.live/#p98) | — |
| 99 | [Ob. Fischmarkt](https://kenigsberg.live/#p99) | — |
| 100 | [Amneuen Graben](https://kenigsberg.live/#p100) | — |
| 101 | [Simon-Dach-Str.](https://kenigsberg.live/#p101) | — |
| 102 | [Reifschläger G.](https://kenigsberg.live/#p102) | — |
| 103 | [Hundrieser](https://kenigsberg.live/#p103) | — |
| 104 | [Vogel-G.](https://kenigsberg.live/#p104) | — |
| 105 | [Pillauer](https://kenigsberg.live/#p105) | — |
| 106 | [Obere Laak](https://kenigsberg.live/#p106) | — |
| 107 | [Butterberg-Str.](https://kenigsberg.live/#p107) | — |
| 108 | [Tränkgasse](https://kenigsberg.live/#p108) | — |
| 109 | [1. Laak-Speicher-Querg.](https://kenigsberg.live/#p109) | — |
| 110 | [2. Laak-Speicher](https://kenigsberg.live/#p110) | — |
| 111 | [N. Reiferbhn](https://kenigsberg.live/#p111) | — |
| 112 | [Vorstädt. Hospitalstraße](https://kenigsberg.live/#p112) | — |
| 113 | [Viktoria-Str.](https://kenigsberg.live/#p113) | — |
| 114 | [Besselstraße](https://kenigsberg.live/#p114) | — |
| 115 | [Alte Pillauer Landstraße](https://kenigsberg.live/#p115) | — |
| 116 | [Hufener Landstraße](https://kenigsberg.live/#p116) | — |
| 117 | [Wasser-G.](https://kenigsberg.live/#p117) | — |
| 118 | [Altstädt. Mkt.](https://kenigsberg.live/#p118) | — |
| 119 | [Schloßstraße](https://kenigsberg.live/#p119) | — |
| 120 | [Höker-Str.](https://kenigsberg.live/#p120) | — |
| 121 | [Holz-G.](https://kenigsberg.live/#p121) | — |
| 122 | [Polnische](https://kenigsberg.live/#p122) | — |
| 123 | [Hl. Geist](https://kenigsberg.live/#p123) | — |
| 124 | [Bader](https://kenigsberg.live/#p124) | — |
| 125 | [Bauhf.](https://kenigsberg.live/#p125) | — |
| 126 | [Schmiedestr.](https://kenigsberg.live/#p126) | — |
| 127 | [Langg.](https://kenigsberg.live/#p127) | — |
| 128 | [Bergstraße](https://kenigsberg.live/#p128) | — |
| 129 | [Koggen-Str.](https://kenigsberg.live/#p129) | — |
| 130 | [Mühlenberg](https://kenigsberg.live/#p130) | — |
| 131 | [Homannstr.](https://kenigsberg.live/#p131) | — |
| 132 | [Unt. Rollbg.](https://kenigsberg.live/#p132) | — |
| 133 | [Sattler](https://kenigsberg.live/#p133) | — |
| 134 | [Untere Laak](https://kenigsberg.live/#p134) | — |
| 135 | [Ober Rollberg](https://kenigsberg.live/#p135) | — |
| 136 | [Koggen](https://kenigsberg.live/#p136) | — |
| 137 | [Heinrich](https://kenigsberg.live/#p137) | — |
| 138 | [Wagner](https://kenigsberg.live/#p138) | — |
| 139 | [Rosen](https://kenigsberg.live/#p139) | — |
| 140 | [Kopernicusstr.](https://kenigsberg.live/#p140) | — |
| 141 | [Stritzelstr.](https://kenigsberg.live/#p141) | — |
| 142 | [Poststr.](https://kenigsberg.live/#p142) | — |
| 143 | [Junkerstraße](https://kenigsberg.live/#p143) | — |
| 144 | [Wagner](https://kenigsberg.live/#p144) | — |
| 145 | [Kirchenbg.](https://kenigsberg.live/#p145) | — |
| 146 | [Nicolaistraße](https://kenigsberg.live/#p146) | — |
| 147 | [Lange Reihe](https://kenigsberg.live/#p147) | — |
| 148 | [Drummstr.](https://kenigsberg.live/#p148) | — |
| 149 | [Albertstr.](https://kenigsberg.live/#p149) | — |
| 150 | [Luisenstr.](https://kenigsberg.live/#p150) | — |
| 151 | [Steind. Lavendelstr.](https://kenigsberg.live/#p151) | — |
| 152 | [Kreuzstr.](https://kenigsberg.live/#p152) | — |
| 153 | [Wiesenstr.](https://kenigsberg.live/#p153) | — |
| 154 | [Sternwartstraße](https://kenigsberg.live/#p154) | — |
| 155 | [Heu-Mkt.](https://kenigsberg.live/#p155) | — |
| 156 | [Wallstraße](https://kenigsberg.live/#p156) | — |
| 157 | [Freystr.](https://kenigsberg.live/#p157) | — |
| 158 | [Hohenzollernstr.](https://kenigsberg.live/#p158) | — |
| 159 | [Wrangelstraße](https://kenigsberg.live/#p159) | — |
| 160 | [Kürassier-Wallstraße](https://kenigsberg.live/#p160) | — |
| 161 | [Gartenstr.](https://kenigsberg.live/#p161) | — |
| 162 | [Theaterstr.](https://kenigsberg.live/#p162) | — |
| 163 | [Münzstraße](https://kenigsberg.live/#p163) | — |
| 164 | [Wallsche S.](https://kenigsberg.live/#p164) | — |
| 165 | [Erste Fließstr.](https://kenigsberg.live/#p165) | — |
| 166 | [Tragheimer Kirchenstraße](https://kenigsberg.live/#p166) | — |
| 167 | [Zweite Fließstr.](https://kenigsberg.live/#p167) | — |
| 168 | [Steindammerrechte](https://kenigsberg.live/#p168) | — |
| 169 | [Krugstraße](https://kenigsberg.live/#p169) | — |
| 170 | [Schönstraße](https://kenigsberg.live/#p170) | — |
| 171 | [Jacobistr.](https://kenigsberg.live/#p171) | — |
| 172 | [Mitteltragheim](https://kenigsberg.live/#p172) | — |
| 173 | [Hinter Tragheim](https://kenigsberg.live/#p173) | — |
| 174 | [Mühlenstr.](https://kenigsberg.live/#p174) | — |
| 175 | [Tragh. Pulverstraße](https://kenigsberg.live/#p175) | — |
| 176 | [Tragheimer Pulverstraße](https://kenigsberg.live/#p176) | — |
| 177 | [Schützenstr.](https://kenigsberg.live/#p177) | — |
| 178 | [Burgstraße](https://kenigsberg.live/#p178) | — |
| 179 | [Wrangelstraße](https://kenigsberg.live/#p179) | — |
| 180 | [Paulstr.](https://kenigsberg.live/#p180) | — |
| 181 | [Henschestraße](https://kenigsberg.live/#p181) | — |
| 182 | [Rhesastraße](https://kenigsberg.live/#p182) | — |
| 183 | [Rhesianum](https://kenigsberg.live/#p183) | — |
| 184 | [Nachtigallensteig](https://kenigsberg.live/#p184) | — |
| 185 | [Dohnastr.](https://kenigsberg.live/#p185) | — |
| 186 | [Dritte Fließstr.](https://kenigsberg.live/#p186) | — |
| 187 | [Claußstraße](https://kenigsberg.live/#p187) | — |
| 188 | [Walterstraße](https://kenigsberg.live/#p188) | — |
| 189 | [Brahmsstr.](https://kenigsberg.live/#p189) | — |
| 190 | [Französische Str.](https://kenigsberg.live/#p190) | — |
| 191 | [Kath. Kirchenstr.](https://kenigsberg.live/#p191) | — |
| 192 | [Sackheimer Hintergasse](https://kenigsberg.live/#p192) | — |
| 193 | [Sackheimerrechte Straße](https://kenigsberg.live/#p193) | — |
| 194 | [Bülowstraße](https://kenigsberg.live/#p194) | — |
| 195 | [Yorkstraße](https://kenigsberg.live/#p195) | — |
| 196 | [Friedemannstraße](https://kenigsberg.live/#p196) | — |
| 197 | [Sackheimer Mittelstraße](https://kenigsberg.live/#p197) | — |
| 198 | [Litthauer Wallstraße](https://kenigsberg.live/#p198) | — |
| 199 | [Litthauer](https://kenigsberg.live/#p199) | — |
| 200 | [Wallstraße](https://kenigsberg.live/#p200) | — |
| 201 | [Kolwstr.](https://kenigsberg.live/#p201) | — |
| 202 | [Sedanstr.](https://kenigsberg.live/#p202) | — |
| 203 | [Sackh. Garten](https://kenigsberg.live/#p203) | — |
| 204 | [Heidemannstr.](https://kenigsberg.live/#p204) | — |
| 205 | [Löbenichtsche Langgasse](https://kenigsberg.live/#p205) | — |
| 206 | [Kloster-G.](https://kenigsberg.live/#p206) | — |
| 207 | [Oberbg.](https://kenigsberg.live/#p207) | — |
| 208 | [Unterbg.](https://kenigsberg.live/#p208) | — |
| 209 | [Enten-G.](https://kenigsberg.live/#p209) | — |
| 210 | [Pred.](https://kenigsberg.live/#p210) | — |
| 211 | [Landhofmeisterstr.](https://kenigsberg.live/#p211) | — |
| 212 | [Mühlenhof-G.](https://kenigsberg.live/#p212) | — |
| 213 | [Krönchenstr.](https://kenigsberg.live/#p213) | — |
| 214 | [Vorder Roßgarten](https://kenigsberg.live/#p214) | — |
| 215 | [Hinter Roßgarten](https://kenigsberg.live/#p215) | — |
| 216 | [Altroßgärter Kirchenstr.](https://kenigsberg.live/#p216) | — |
| 217 | [Grolmann.](https://kenigsberg.live/#p217) | — |
| 218 | [Altroßgärter Predigerstr.](https://kenigsberg.live/#p218) | — |
| 219 | [Neue G.](https://kenigsberg.live/#p219) | — |
| 220 | [Wödestr.](https://kenigsberg.live/#p220) | — |
| 221 | [Kuplitzer Str.](https://kenigsberg.live/#p221) | — |
| 222 | [Freigang](https://kenigsberg.live/#p222) | — |
| 223 | [Wilhelmstr.](https://kenigsberg.live/#p223) | — |
| 224 | [Löb. Tränk-G.](https://kenigsberg.live/#p224) | — |
| 225 | [Ziegelgasse](https://kenigsberg.live/#p225) | — |
| 226 | [Prinzenstr.](https://kenigsberg.live/#p226) | — |
| 227 | [Sackh. Kirchenstr.](https://kenigsberg.live/#p227) | — |
| 228 | [Bärenstr.](https://kenigsberg.live/#p228) | — |
| 229 | [Sackh.](https://kenigsberg.live/#p229) | — |
| 230 | [Sprind-G.](https://kenigsberg.live/#p230) | — |
| 231 | [Augustastraße](https://kenigsberg.live/#p231) | — |
| 232 | [Kalthöfsche Straße](https://kenigsberg.live/#p232) | — |
| 233 | [Jägerhofstr.](https://kenigsberg.live/#p233) | — |
| 234 | [Lobeckstraße](https://kenigsberg.live/#p234) | — |
| 235 | [Pippenstraße](https://kenigsberg.live/#p235) | — |
| 236 | [Herbartstr.](https://kenigsberg.live/#p236) | — |
| 237 | [Friedrichstraße](https://kenigsberg.live/#p237) | — |
| 238 | [Dinterstr.](https://kenigsberg.live/#p238) | — |
| 239 | [Mittelanger](https://kenigsberg.live/#p239) | — |
| 240 | [Holländer](https://kenigsberg.live/#p240) | — |
| 241 | [Bulaten](https://kenigsberg.live/#p241) | — |
| 242 | [Vord. Ang.](https://kenigsberg.live/#p242) | — |
| 243 | [Hint. Ang.](https://kenigsberg.live/#p243) | — |
| 244 | [Weißgerberstraße](https://kenigsberg.live/#p244) | — |
| 245 | [Rossg. Hinter-G.](https://kenigsberg.live/#p245) | — |
| 246 | [Königsstraße](https://kenigsberg.live/#p246) | — |
| 247 | [Steile Gasse](https://kenigsberg.live/#p247) | — |
| 248 | [Altst. Pulv.](https://kenigsberg.live/#p248) | — |
| 249 | [Insel Venedig](https://kenigsberg.live/#p249) | — |
| 250 | [Fahrenheidstr.](https://kenigsberg.live/#p250) | — |
| 251 | [Schanzen-G.](https://kenigsberg.live/#p251) | — |
| 252 | [Domplatz](https://kenigsberg.live/#p252) | — |
| 253 | [Schlossplatz](https://kenigsberg.live/#p253) | — |
| 254 | [Kantstraße](https://kenigsberg.live/#p254) | — |
| 255 | [Köttelstraße](https://kenigsberg.live/#p255) | — |
| 256 | [Schönberger Straße](https://kenigsberg.live/#p256) | — |
| 257 | [Altstädtische Bergstraße](https://kenigsberg.live/#p257) | — |
| 258 | [Baderstraße](https://kenigsberg.live/#p258) | — |
| 259 | [Paradeplatz](https://kenigsberg.live/#p259) | — |
| 260 | [Prinzessin-Straße](https://kenigsberg.live/#p260) | — |
| 261 | [Ратуша Альтштадта](https://kenigsberg.live/#p261) | [Общий вид](https://kenigsberg.live/#house=alt-rathaus) |
| 262 | [Банк у Зелёного моста](https://kenigsberg.live/#p262) | [Общий вид](https://kenigsberg.live/#house=bank) |
| 263 | [Старый университет](https://kenigsberg.live/#p263) | [Общий вид](https://kenigsberg.live/#house=albertina) |
| 264 | [Типография на Ланггассе](https://kenigsberg.live/#p264) | [Общий вид](https://kenigsberg.live/#house=altstadt-3) |
| 265 | [Дома на рынке](https://kenigsberg.live/#p265) | [Общий вид](https://kenigsberg.live/#house=altstadt-4) |

### Снимки, детали, сравнения и точки в городе

Из 80 фотографий 33 ведут к 14 объектам с рамами. Если к объекту относится несколько фотографий, переходы у них общие. В самой раме показан один основной снимок. Прочерк означает, что у объекта нет рамы. Перейти в соответствующий ракурс 3D можно у каждого снимка через сравнение и «К этому месту».

| Снимок | Рассмотреть | Сопоставить | Посетить |
|---|---|---|---|
| [Новый банк у Зелёного моста](https://kenigsberg.live/#photo=bank) | [Детали](https://kenigsberg.live/#details=bank) | [3D](https://kenigsberg.live/#compare=bank) | [Рамка](https://kenigsberg.live/#frame=bank) · [Общий план](https://kenigsberg.live/#house=bank) |
| [Трамваи на Кнайпхофской Длинной](https://kenigsberg.live/#photo=langgasse) | [Детали](https://kenigsberg.live/#details=langgasse) | [3D](https://kenigsberg.live/#compare=langgasse) | [Рамка](https://kenigsberg.live/#frame=langgasse) · [Общий план](https://kenigsberg.live/#house=langgasse) |
| [С Зелёного моста на Длинную улицу](https://kenigsberg.live/#photo=langgasse-2) | [Детали](https://kenigsberg.live/#details=langgasse-2) | [3D](https://kenigsberg.live/#compare=langgasse-2) | [Рамка](https://kenigsberg.live/#frame=langgasse) · [Общий план](https://kenigsberg.live/#house=langgasse) |
| [Вывески над тротуаром Длинной улицы](https://kenigsberg.live/#photo=langgasse-3) | [Детали](https://kenigsberg.live/#details=langgasse-3) | [3D](https://kenigsberg.live/#compare=langgasse-3) | [Рамка](https://kenigsberg.live/#frame=langgasse) · [Общий план](https://kenigsberg.live/#house=langgasse) |
| [Длинная улица и Зелёные ворота](https://kenigsberg.live/#photo=langgasse-4) | [Детали](https://kenigsberg.live/#details=langgasse-4) | [3D](https://kenigsberg.live/#compare=langgasse-4) | [Рамка](https://kenigsberg.live/#frame=langgasse) · [Общий план](https://kenigsberg.live/#house=langgasse) |
| [Фасад Кнайпхофской ратуши](https://kenigsberg.live/#photo=rathaus) | [Детали](https://kenigsberg.live/#details=rathaus) | [3D](https://kenigsberg.live/#compare=rathaus) | [Рамка](https://kenigsberg.live/#frame=rathaus) · [Общий план](https://kenigsberg.live/#house=rathaus) |
| [На улице у ратуши](https://kenigsberg.live/#photo=rathaus-2) | [Детали](https://kenigsberg.live/#details=rathaus-2) | [3D](https://kenigsberg.live/#compare=rathaus-2) | [Рамка](https://kenigsberg.live/#frame=rathaus) · [Общий план](https://kenigsberg.live/#house=rathaus) |
| [Две лестницы под часами](https://kenigsberg.live/#photo=rathaus-3) | [Детали](https://kenigsberg.live/#details=rathaus-3) | [3D](https://kenigsberg.live/#compare=rathaus-3) | [Рамка](https://kenigsberg.live/#frame=rathaus) · [Общий план](https://kenigsberg.live/#house=rathaus) |
| [Фигуры на крыше ратуши](https://kenigsberg.live/#photo=rathaus-4) | [Детали](https://kenigsberg.live/#details=rathaus-4) | [3D](https://kenigsberg.live/#compare=rathaus-4) | [Рамка](https://kenigsberg.live/#frame=rathaus) · [Общий план](https://kenigsberg.live/#house=rathaus) |
| [Кнайпхоф за Потроховым мостом](https://kenigsberg.live/#photo=kneiphof) | [Детали](https://kenigsberg.live/#details=kneiphof) | [3D](https://kenigsberg.live/#compare=kneiphof) | — |
| [Собор и дома у Старого Прегеля](https://kenigsberg.live/#photo=kneiphof-2) | [Детали](https://kenigsberg.live/#details=kneiphof-2) | [3D](https://kenigsberg.live/#compare=kneiphof-2) | — |
| [Западный фасад Кафедрального собора](https://kenigsberg.live/#photo=cathedral) | [Детали](https://kenigsberg.live/#details=cathedral) | [3D](https://kenigsberg.live/#compare=cathedral) | [Рамка](https://kenigsberg.live/#frame=cathedral) · [Общий план](https://kenigsberg.live/#house=cathedral) |
| [Гимназия и Кафедральный собор](https://kenigsberg.live/#photo=cathedral-2) | [Детали](https://kenigsberg.live/#details=cathedral-2) | [3D](https://kenigsberg.live/#compare=cathedral-2) | [Рамка](https://kenigsberg.live/#frame=cathedral) · [Общий план](https://kenigsberg.live/#house=cathedral) |
| [Старый университет у собора](https://kenigsberg.live/#photo=albertina) | [Детали](https://kenigsberg.live/#details=albertina) | [3D](https://kenigsberg.live/#compare=albertina) | [Рамка](https://kenigsberg.live/#frame=albertina) · [Общий план](https://kenigsberg.live/#house=albertina) |
| [Фонари на Зелёном мосту](https://kenigsberg.live/#photo=gruen) | [Детали](https://kenigsberg.live/#details=gruen) | [3D](https://kenigsberg.live/#compare=gruen) | — |
| [Открытие нового Зелёного моста](https://kenigsberg.live/#photo=gruen-2) | [Детали](https://kenigsberg.live/#details=gruen-2) | [3D](https://kenigsberg.live/#compare=gruen-2) | — |
| [Зелёный мост и Биржа](https://kenigsberg.live/#photo=gruen-3) | [Детали](https://kenigsberg.live/#details=gruen-3) | [3D](https://kenigsberg.live/#compare=gruen-3) | — |
| [Медовый мост и Новая синагога](https://kenigsberg.live/#photo=honig) | [Детали](https://kenigsberg.live/#details=honig) | [3D](https://kenigsberg.live/#compare=honig) | — |
| [Трамвай на Кузнечном мосту](https://kenigsberg.live/#photo=schmiede) | [Детали](https://kenigsberg.live/#details=schmiede) | [3D](https://kenigsberg.live/#compare=schmiede) | [Рамка](https://kenigsberg.live/#frame=schmiede) · [Общий план](https://kenigsberg.live/#house=schmiede) |
| [Ажурные перила Кузнечного моста](https://kenigsberg.live/#photo=schmiede-2) | [Детали](https://kenigsberg.live/#details=schmiede-2) | [3D](https://kenigsberg.live/#compare=schmiede-2) | [Рамка](https://kenigsberg.live/#frame=schmiede) · [Общий план](https://kenigsberg.live/#house=schmiede) |
| [Кузнечный мост и Верхний рыбный рынок](https://kenigsberg.live/#photo=schmiede-3) | [Детали](https://kenigsberg.live/#details=schmiede-3) | [3D](https://kenigsberg.live/#compare=schmiede-3) | [Рамка](https://kenigsberg.live/#frame=schmiede) · [Общий план](https://kenigsberg.live/#house=schmiede) |
| [Через Лавочный мост к замку](https://kenigsberg.live/#photo=kraemer) | [Детали](https://kenigsberg.live/#details=kraemer) | [3D](https://kenigsberg.live/#compare=kraemer) | — |
| [Повозка на Лавочном мосту](https://kenigsberg.live/#photo=kraemer-2) | [Детали](https://kenigsberg.live/#details=kraemer-2) | [3D](https://kenigsberg.live/#compare=kraemer-2) | — |
| [Судно в пролёте Лавочного моста](https://kenigsberg.live/#photo=kraemer-3) | [Детали](https://kenigsberg.live/#details=kraemer-3) | [3D](https://kenigsberg.live/#compare=kraemer-3) | — |
| [От Зелёного моста к Потроховому](https://kenigsberg.live/#photo=koettel) | [Детали](https://kenigsberg.live/#details=koettel) | [3D](https://kenigsberg.live/#compare=koettel) | — |
| [Разведённый Потроховый мост](https://kenigsberg.live/#photo=koettel-2) | [Детали](https://kenigsberg.live/#details=koettel-2) | [3D](https://kenigsberg.live/#compare=koettel-2) | — |
| [У южного берега Кнайпхофа](https://kenigsberg.live/#photo=kai) | [Детали](https://kenigsberg.live/#details=kai) | [3D](https://kenigsberg.live/#compare=kai) | — |
| [Замок над крышами Альтштадта](https://kenigsberg.live/#photo=castle) | [Детали](https://kenigsberg.live/#details=castle) | [3D](https://kenigsberg.live/#compare=castle) | — |
| [Западное крыло со стороны почтамта](https://kenigsberg.live/#photo=castle-2) | [Детали](https://kenigsberg.live/#details=castle-2) | [3D](https://kenigsberg.live/#compare=castle-2) | — |
| [Южное крыло и Замковая терраса](https://kenigsberg.live/#photo=castle-3) | [Детали](https://kenigsberg.live/#details=castle-3) | [3D](https://kenigsberg.live/#compare=castle-3) | — |
| [Трамвай у Овсяной башни](https://kenigsberg.live/#photo=castle-4) | [Детали](https://kenigsberg.live/#details=castle-4) | [3D](https://kenigsberg.live/#compare=castle-4) | — |
| [Замковая башня с площади кайзера Вильгельма](https://kenigsberg.live/#photo=castle-tower) | [Детали](https://kenigsberg.live/#details=castle-tower) | [3D](https://kenigsberg.live/#compare=castle-tower) | — |
| [Шпиль над южной террасой](https://kenigsberg.live/#photo=castle-tower-2) | [Детали](https://kenigsberg.live/#details=castle-tower-2) | [3D](https://kenigsberg.live/#compare=castle-tower-2) | — |
| [Башня со стороны гавани Хундегатт](https://kenigsberg.live/#photo=castle-tower-3) | [Детали](https://kenigsberg.live/#details=castle-tower-3) | [3D](https://kenigsberg.live/#compare=castle-tower-3) | — |
| [Ворота Альбрехта с Замковой площади](https://kenigsberg.live/#photo=castle-gate) | [Детали](https://kenigsberg.live/#details=castle-gate) | [3D](https://kenigsberg.live/#compare=castle-gate) | [Рамка](https://kenigsberg.live/#frame=castle-gate) · [Общий план](https://kenigsberg.live/#house=castle-gate) |
| [Главный караул у парадного въезда](https://kenigsberg.live/#photo=castle-gate-2) | [Детали](https://kenigsberg.live/#details=castle-gate-2) | [3D](https://kenigsberg.live/#compare=castle-gate-2) | [Рамка](https://kenigsberg.live/#frame=castle-gate) · [Общий план](https://kenigsberg.live/#house=castle-gate) |
| [Внутренний двор и Замковая кирха](https://kenigsberg.live/#photo=castle-yard) | [Детали](https://kenigsberg.live/#details=castle-yard) | [3D](https://kenigsberg.live/#compare=castle-yard) | [Рамка](https://kenigsberg.live/#frame=castle-yard) · [Общий план](https://kenigsberg.live/#house=castle-yard) |
| [Деревянная галерея северного крыла](https://kenigsberg.live/#photo=castle-yard-2) | [Детали](https://kenigsberg.live/#details=castle-yard-2) | [3D](https://kenigsberg.live/#compare=castle-yard-2) | [Рамка](https://kenigsberg.live/#frame=castle-yard) · [Общий план](https://kenigsberg.live/#house=castle-yard) |
| [Трамвайные пути на Шлоссплац](https://kenigsberg.live/#photo=castle-square) | [Детали](https://kenigsberg.live/#details=castle-square) | [3D](https://kenigsberg.live/#compare=castle-square) | — |
| [Смена караула на Замковой площади](https://kenigsberg.live/#photo=castle-square-2) | [Детали](https://kenigsberg.live/#details=castle-square-2) | [3D](https://kenigsberg.live/#compare=castle-square-2) | — |
| [Военный оркестр у ворот](https://kenigsberg.live/#photo=castle-square-3) | [Детали](https://kenigsberg.live/#details=castle-square-3) | [3D](https://kenigsberg.live/#compare=castle-square-3) | — |
| [Замковый пруд в сторону замка](https://kenigsberg.live/#photo=castle-pond) | [Детали](https://kenigsberg.live/#details=castle-pond) | [3D](https://kenigsberg.live/#compare=castle-pond) | — |
| [Мост и дома у Замкового пруда](https://kenigsberg.live/#photo=castle-pond-2) | [Детали](https://kenigsberg.live/#details=castle-pond-2) | [3D](https://kenigsberg.live/#compare=castle-pond-2) | — |
| [Вывески и витрины Штайндамма](https://kenigsberg.live/#photo=steindamm) | [Детали](https://kenigsberg.live/#details=steindamm) | [3D](https://kenigsberg.live/#compare=steindamm) | — |
| [Экипажи у Штайндаммской кирхи](https://kenigsberg.live/#photo=steindamm-2) | [Детали](https://kenigsberg.live/#details=steindamm-2) | [3D](https://kenigsberg.live/#compare=steindamm-2) | — |
| [Биржа со стороны парадной лестницы](https://kenigsberg.live/#photo=exchange) | [Детали](https://kenigsberg.live/#details=exchange) | [3D](https://kenigsberg.live/#compare=exchange) | [Рамка](https://kenigsberg.live/#frame=exchange) · [Общий план](https://kenigsberg.live/#house=exchange) |
| [Биржа у старого Зелёного моста](https://kenigsberg.live/#photo=exchange-2) | [Детали](https://kenigsberg.live/#details=exchange-2) | [3D](https://kenigsberg.live/#compare=exchange-2) | [Рамка](https://kenigsberg.live/#frame=exchange) · [Общий план](https://kenigsberg.live/#house=exchange) |
| [Биржа с пристани](https://kenigsberg.live/#photo=exchange-3) | [Детали](https://kenigsberg.live/#details=exchange-3) | [3D](https://kenigsberg.live/#compare=exchange-3) | [Рамка](https://kenigsberg.live/#frame=exchange) · [Общий план](https://kenigsberg.live/#house=exchange) |
| [Лев у входа на Биржу](https://kenigsberg.live/#photo=exchange-4) | [Детали](https://kenigsberg.live/#details=exchange-4) | [3D](https://kenigsberg.live/#compare=exchange-4) | [Рамка](https://kenigsberg.live/#frame=exchange) · [Общий план](https://kenigsberg.live/#house=exchange) |
| [Биржа с воды](https://kenigsberg.live/#photo=exchange-5) | [Детали](https://kenigsberg.live/#details=exchange-5) | [3D](https://kenigsberg.live/#compare=exchange-5) | [Рамка](https://kenigsberg.live/#frame=exchange) · [Общий план](https://kenigsberg.live/#house=exchange) |
| [Большой зал Биржи](https://kenigsberg.live/#photo=exchange-6) | [Детали](https://kenigsberg.live/#details=exchange-6) | [3D](https://kenigsberg.live/#compare=exchange-6) | [Рамка](https://kenigsberg.live/#frame=exchange) · [Общий план](https://kenigsberg.live/#house=exchange) |
| [По Зелёному мосту к Бирже](https://kenigsberg.live/#photo=gruen-4) | [Детали](https://kenigsberg.live/#details=gruen-4) | [3D](https://kenigsberg.live/#compare=gruen-4) | — |
| [Разведённый Зелёный мост](https://kenigsberg.live/#photo=gruen-5) | [Детали](https://kenigsberg.live/#details=gruen-5) | [3D](https://kenigsberg.live/#compare=gruen-5) | — |
| [Новая синагога со стороны Прегеля](https://kenigsberg.live/#photo=synagogue) | [Детали](https://kenigsberg.live/#details=synagogue) | [3D](https://kenigsberg.live/#compare=synagogue) | [Рамка](https://kenigsberg.live/#frame=synagogue) · [Общий план](https://kenigsberg.live/#house=synagogue) |
| [Купол синагоги над Линденмарктом](https://kenigsberg.live/#photo=synagogue-2) | [Детали](https://kenigsberg.live/#details=synagogue-2) | [3D](https://kenigsberg.live/#compare=synagogue-2) | [Рамка](https://kenigsberg.live/#frame=synagogue) · [Общий план](https://kenigsberg.live/#house=synagogue) |
| [Экипаж перед синагогой](https://kenigsberg.live/#photo=synagogue-3) | [Детали](https://kenigsberg.live/#details=synagogue-3) | [3D](https://kenigsberg.live/#compare=synagogue-3) | [Рамка](https://kenigsberg.live/#frame=synagogue) · [Общий план](https://kenigsberg.live/#house=synagogue) |
| [Набережная острова Ломзе](https://kenigsberg.live/#photo=lomse) | [Детали](https://kenigsberg.live/#details=lomse) | [3D](https://kenigsberg.live/#compare=lomse) | — |
| [Дома на Линденмаркте](https://kenigsberg.live/#photo=lomse-2) | [Детали](https://kenigsberg.live/#details=lomse-2) | [3D](https://kenigsberg.live/#compare=lomse-2) | — |
| [Рыбный рынок у воды](https://kenigsberg.live/#photo=fish) | [Детали](https://kenigsberg.live/#details=fish) | [3D](https://kenigsberg.live/#compare=fish) | — |
| [От рынка к Кузнечному мосту](https://kenigsberg.live/#photo=fish-2) | [Детали](https://kenigsberg.live/#details=fish-2) | [3D](https://kenigsberg.live/#compare=fish-2) | — |
| [Рыночный день у ратуши Альтштадта](https://kenigsberg.live/#photo=alt-rathaus) | [Детали](https://kenigsberg.live/#details=alt-rathaus) | [3D](https://kenigsberg.live/#compare=alt-rathaus) | [Рамка](https://kenigsberg.live/#frame=alt-rathaus) · [Общий план](https://kenigsberg.live/#house=alt-rathaus) |
| [Башня Альтштадтской ратуши](https://kenigsberg.live/#photo=alt-rathaus-2) | [Детали](https://kenigsberg.live/#details=alt-rathaus-2) | [3D](https://kenigsberg.live/#compare=alt-rathaus-2) | [Рамка](https://kenigsberg.live/#frame=alt-rathaus) · [Общий план](https://kenigsberg.live/#house=alt-rathaus) |
| [Фонтан «Ева» на Альтштадтском рынке](https://kenigsberg.live/#photo=altstadt) | [Детали](https://kenigsberg.live/#details=altstadt) | [3D](https://kenigsberg.live/#compare=altstadt) | — |
| [Лавка Кантера на Ланггассе, 23](https://kenigsberg.live/#photo=altstadt-2) | [Детали](https://kenigsberg.live/#details=altstadt-2) | [3D](https://kenigsberg.live/#compare=altstadt-2) | — |
| [Фронтон типографии на Ланггассе, 29](https://kenigsberg.live/#photo=altstadt-3) | [Детали](https://kenigsberg.live/#details=altstadt-3) | [3D](https://kenigsberg.live/#compare=altstadt-3) | [Рамка](https://kenigsberg.live/#frame=altstadt-3) · [Общий план](https://kenigsberg.live/#house=altstadt-3) |
| [Дома № 13–15 на рыночной площади](https://kenigsberg.live/#photo=altstadt-4) | [Детали](https://kenigsberg.live/#details=altstadt-4) | [3D](https://kenigsberg.live/#compare=altstadt-4) | [Рамка](https://kenigsberg.live/#frame=altstadt-4) · [Общий план](https://kenigsberg.live/#house=altstadt-4) |
| [Юнкерштрассе и Альтштадтская кирха](https://kenigsberg.live/#photo=kirche) | [Детали](https://kenigsberg.live/#details=kirche) | [3D](https://kenigsberg.live/#compare=kirche) | — |
| [Альтштадтская кирха с высоты](https://kenigsberg.live/#photo=kirche-2) | [Детали](https://kenigsberg.live/#details=kirche-2) | [3D](https://kenigsberg.live/#compare=kirche-2) | — |
| [Форштадт напротив Биржи](https://kenigsberg.live/#photo=vorstadt) | [Детали](https://kenigsberg.live/#details=vorstadt) | [3D](https://kenigsberg.live/#compare=vorstadt) | — |
| [Над крышами Форштадта](https://kenigsberg.live/#photo=vorstadt-2) | [Детали](https://kenigsberg.live/#details=vorstadt-2) | [3D](https://kenigsberg.live/#compare=vorstadt-2) | — |
| [Купол на углу Фордера Форштадта](https://kenigsberg.live/#photo=vorstadt-3) | [Детали](https://kenigsberg.live/#details=vorstadt-3) | [3D](https://kenigsberg.live/#compare=vorstadt-3) | — |
| [Лавка у Лавочного моста](https://kenigsberg.live/#photo=kraemer-4) | [Детали](https://kenigsberg.live/#details=kraemer-4) | [3D](https://kenigsberg.live/#compare=kraemer-4) | — |
| [Лавочный мост со стороны реки](https://kenigsberg.live/#photo=kraemer-5) | [Детали](https://kenigsberg.live/#details=kraemer-5) | [3D](https://kenigsberg.live/#compare=kraemer-5) | — |
| [Парусник в гавани Хундегатт](https://kenigsberg.live/#photo=hundegatt) | [Детали](https://kenigsberg.live/#details=hundegatt) | [3D](https://kenigsberg.live/#compare=hundegatt) | — |
| [Трамвай на Деревянном мосту](https://kenigsberg.live/#photo=holz) | [Детали](https://kenigsberg.live/#details=holz) | [3D](https://kenigsberg.live/#compare=holz) | — |
| [Деревянный мост и собор](https://kenigsberg.live/#photo=holz-2) | [Детали](https://kenigsberg.live/#details=holz-2) | [3D](https://kenigsberg.live/#compare=holz-2) | — |
| [Крылья Деревянного моста](https://kenigsberg.live/#photo=holz-3) | [Детали](https://kenigsberg.live/#details=holz-3) | [3D](https://kenigsberg.live/#compare=holz-3) | — |
| [Вид в судоходный пролёт](https://kenigsberg.live/#photo=holz-4) | [Детали](https://kenigsberg.live/#details=holz-4) | [3D](https://kenigsberg.live/#compare=holz-4) | — |
| [Угол у Деревянного моста](https://kenigsberg.live/#photo=holz-5) | [Детали](https://kenigsberg.live/#details=holz-5) | [3D](https://kenigsberg.live/#compare=holz-5) | — |
| [У старого Высокого моста](https://kenigsberg.live/#photo=hohe) | [Детали](https://kenigsberg.live/#details=hohe) | [3D](https://kenigsberg.live/#compare=hohe) | [Рамка](https://kenigsberg.live/#frame=hohe) · [Общий план](https://kenigsberg.live/#house=hohe) |

### Материалы для прессы

[Начало](https://kenigsberg.live/press/#top) · [Тексты](https://kenigsberg.live/press/#texts) · [Фотографии](https://kenigsberg.live/press/#photos) · [Видео](https://kenigsberg.live/press/#video) · [Условия использования](https://kenigsberg.live/press/#rights)

**Тексты и подписи**

[captions.txt](https://kenigsberg.live/press/text/captions.txt) · [credits.txt](https://kenigsberg.live/press/text/credits.txt) · [facts.txt](https://kenigsberg.live/press/text/facts.txt) · [full.txt](https://kenigsberg.live/press/text/full.txt) · [letter.txt](https://kenigsberg.live/press/text/letter.txt) · [medium.txt](https://kenigsberg.live/press/text/medium.txt) · [short.txt](https://kenigsberg.live/press/text/short.txt) · [usage-rights.txt](https://kenigsberg.live/press/text/usage-rights.txt)

**Кадры**

[01-castle.jpg](https://kenigsberg.live/press/photos/01-castle.jpg) · [02-tram.jpg](https://kenigsberg.live/press/photos/02-tram.jpg) · [03-cathedral.jpg](https://kenigsberg.live/press/photos/03-cathedral.jpg) · [04-altstadt.jpg](https://kenigsberg.live/press/photos/04-altstadt.jpg) · [05-tram-interior.jpg](https://kenigsberg.live/press/photos/05-tram-interior.jpg) · [06-market.jpg](https://kenigsberg.live/press/photos/06-market.jpg) · [07-bridge.jpg](https://kenigsberg.live/press/photos/07-bridge.jpg) · [08-fireworks.jpg](https://kenigsberg.live/press/photos/08-fireworks.jpg) · [09-then-now.jpg](https://kenigsberg.live/press/photos/09-then-now.jpg) · [10-panorama.jpg](https://kenigsberg.live/press/photos/10-panorama.jpg)

**Ролики**

[broll-clean.mp4](https://kenigsberg.live/press/video/broll-clean.mp4) · [horizontal-30s.mp4](https://kenigsberg.live/press/video/horizontal-30s.mp4) · [vertical-15s.mp4](https://kenigsberg.live/press/video/vertical-15s.mp4) · [vertical-30s.mp4](https://kenigsberg.live/press/video/vertical-30s.mp4)
