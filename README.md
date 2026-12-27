# Кёнигсберг · Прогулки по городу

[Последний трамвай уходящего года](https://kenigsberg.live/) · [До и после](https://kenigsberg.live/#then-now) · [Шрифты города](https://kenigsberg.live/#type) · [Концепция](concept.md) · [Бэклог](backlog.md)

[Облёт за 90 секунд](https://kenigsberg.live/#flight) · [Замок](https://kenigsberg.live/#castle) · [Кнайпхоф, современный остров Канта](https://kenigsberg.live/#island) · [Замковый двор](https://kenigsberg.live/#court) · [Кафедральный собор](https://kenigsberg.live/#dom)

[Новогодний трамвай](https://kenigsberg.live/#tram) идёт от замка к собору. Второй маршрут ведёт [к Бирже](https://kenigsberg.live/#tram-exchange). Кнопка с ёлкой или клавиша N переключает зимний вечер и [обычную прогулку](https://kenigsberg.live/?season=classic#tram). У каждого режима свои настройки времени и погоды на время сеанса. Вечерний салют учитывает системную настройку уменьшения движения.

Свободная прогулка по реконструкции центра Кёнигсберга начала XX века. Перетаскивайте панораму, чтобы осмотреться. Дважды нажмите на улицу для перехода. На телефоне двигайтесь джойстиком. В [трамвае](https://kenigsberg.live/#tram) и [конной повозке](https://kenigsberg.live/#horse-exchange) есть внешний вид и камера от первого лица. Для выбора остановки и маршрута нажмите название маршрута или повторно выберите транспорт. Два экскурсионных маршрута и стоянки условны. [Место вагоновожатого](https://kenigsberg.live/#tram-cab) и [место кучера](https://kenigsberg.live/#horse-exchange-cab) открываются по прямой ссылке.

[Автомобиль](https://kenigsberg.live/#car) управляется стрелками или джойстиком. В снегопад [лодку](https://kenigsberg.live/#boat) заменяют [коньки](https://kenigsberg.live/#ice). На карте доступна [загадка семи мостов](https://kenigsberg.live/#bridges) по мотивам [городского путеводителя](https://www.klgd.ru/city/tourism/progulki_po_kaliningradu.pdf#page=7). Отметки хранятся в этом браузере.

| Клавиши | Действие |
| --- | --- |
| WASD или стрелки | Движение |
| Shift | Ускорение |
| Q / E или колёсико | Изменение высоты в полёте |
| M | Карта, выбор места и поиск улиц |
| N | Включить или выключить новогоднее оформление |
| T / P | Смена времени суток и погоды |
| Пробел / Esc | Пауза или выход из автоматического облёта |
| C / пробел | В поездке сменить камеру или приостановить движение |
| Пробел в автомобиле | Тормоз |
| F / H | Полный экран и скрытие панелей |

## Реконструкция

Основу составляют две ранее созданные модели. Королевский замок загружается из `media/city.glb`, застройка Кнайпхофа с собором, ратушей, старым университетом и причалами строится в `island/model.js`. Координаты острова совмещены с городским планом по пяти мостам и западному порталу собора. Использованы материалы разных лет. Это художественная реконструкция. Высоты, облик многих фасадов, рельеф, положение части зданий и движение транспорта переданы приблизительно. За пределами основных моделей дома сгенерированы в границах кварталов. Исторические названия привязаны к подписям на плане. Доступны улицы и замковый двор. Интерьеры в эту веб-версию не включены.

Вагон № 27, его убранство, ярмарка и новогодняя иллюминация — художественная интерпретация. Ориентиром при создании вагона послужила [история кёнигсбергского трамвая](https://www.eastprussia.ru/koenigsberg-tramway/). Ось пути сглажена, положение вагона определяется по двум колёсным парам. Скорость рассчитывается с учётом кривизны пути, разгона и торможения перед остановками.

- [Городской план Кёнигсберга 1905 года, Furfur, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:K%C3%B6nigsberg_Stadtplan_1905.svg). [Локальная версия SVG](media/1905.svg) с нормализованной кодировкой. План переработан в слои суши и воды, кварталов, парков, путей и топонимов. Контуры упрощены, мосты и пути совмещены с моделями. План, производные данные в [map.json](media/map.json), производная картография и геометрия кварталов распространяются по [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [План Кнайпхофа 1938 года](https://www.bildarchiv-ostpreussen.de/cgi-bin/bildarchiv/suche/show_karteninfos.cgi?id=4829&typ=o), [материалы о застройке острова](https://kneiphof.ru/about/) и [городская история района](https://www.klgd.ru/city/history/gubin/moskovs.php).
- [Кёнигсбергский замок](https://ru.wikipedia.org/wiki/Кёнигсбергский_замок), [Замковая башня](https://ru.wikipedia.org/wiki/Замковая_башня_(Кёнигсберг)), [архивные фотографии замка](https://tripofrussia.ru/regions/zamok-kenigsberg).
- Текстуры и небо [Poly Haven](https://polyhaven.com/), звуковая среда из записей [Prauchi](https://freesound.org/people/Prauchi/sounds/835724/) и [ValentinPetiteau](https://freesound.org/people/ValentinPetiteau/sounds/563547/), CC0. Звуки колёс и копыт основаны на фрагментах записей [guynoland](https://freesound.org/people/guynoland/sounds/549882/) и [HenKonen](https://freesound.org/people/HenKonen/sounds/797673/), CC0. Это современная звуковая иллюстрация.
- Three.js [MIT](lib/LICENSE), meshoptimizer [MIT](lib/LICENSE.md). Шрифты [Golos Text](media/Golos-LICENSE.txt) и [Literata](media/Literata-LICENSE.txt) по SIL Open Font License.

## Зимний рейс и шрифты

«Ночной рейс» запускает обе линии по очереди. Нота открывает пять пьес и экскурсию, конверт сохраняет открытку, звезда повторяет полночь. Медиа загружаются по мере использования. Пьесы созданы с помощью генеративной модели. Для русской озвучки использован [XTTS v2](https://huggingface.co/coqui/XTTS-v2), голос Viktor Menelaos. Перед коммерческим использованием проверьте условия для модели и её результатов.

Два снимка в [сравнении](https://kenigsberg.live/#then-now) взяты из Wikimedia Commons. Авторы, источники и лицензии указаны в окне сравнения в разделе «Источники и границы реконструкции» в [guide.js](guide.js).

[Koenigsberg Regular и Italic](media/OFL-Koenigsberg.txt) основаны на Serge автора Jovanny Lemonad. Для [Kaliningrad Regular](media/OFL-Kaliningrad.txt) использован Golos Text. Изменённые шрифты распространяются по SIL Open Font License 1.1. [Архив с лицензиями](media/Koenigsberg-Kaliningrad.zip).

## Запуск

В корневом каталоге запустите `python3 -m http.server 8199` и откройте [локальную прогулку](http://localhost:8199/). Сайт размещается на GitHub Pages из корня ветки main. Все ресурсы хранятся здесь, сборка для публикации не нужна.

Three.js выбирает WebGPU, если браузер возвращает доступный адаптер. При отказе используется WebGL2. Вода реализована через TSL и GLSL соответственно. Выбор движка доступен в справке. При отключённом WebAssembly проверка проходимости работает через JavaScript и Canvas Paths. Для проверки обоих запасных режимов добавьте к адресу `?engine=webgl&wasm=0`.

Индекс полигонов написан на Rust без зависимостей. Команды для пересборки из корня проекта

```sh
rustup target add wasm32-unknown-unknown
cd lib
rustc --edition 2021 --target wasm32-unknown-unknown --crate-type cdylib -C opt-level=3 -C lto=yes -C panic=abort -C strip=symbols streets.rs
```
