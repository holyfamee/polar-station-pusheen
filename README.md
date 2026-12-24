# Полярная станция Пушина

Приложение для Windows x64. Решайте задачи по информатике, профильной математике и математическому анализу, чтобы поддерживать заряд станции.

## Сборка версии 0.1.0

Понадобятся Windows PowerShell, .NET Framework 4.8 с компилятором C# и Microsoft Edge WebView2 Runtime. В корне проекта выполните

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\build.ps1 -Release
```

Для запуска и передачи достаточно файла `Релиз\Полярная станция Пушина.exe`. Библиотеки из каталога `Предрелиз` и медиаресурсы встраиваются при сборке.

Без параметра `-Release` скрипт собирает предрелиз и ZIP. Для проверки используйте отдельную тестовую сборку

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\build.ps1 -StageOnly
Start-Process -FilePath '.\Предрелиз\PolarStation.next.exe' -ArgumentList '--test' -Wait
Get-Content .\result.tmp
```

## Данные и задания

Прогресс и настройки хранятся в `%LOCALAPPDATA%\PolarStation` отдельно для каждой учётной записи Windows. Для загрузки заданий ЕГЭ и полной проверки требуется интернет. Тренировки по Демидовичу и Зоричу доступны офлайн.

[Инструкция и источники](Предрелиз/Инструкция.txt) · [Лицензия WebView2](Предрелиз/LICENSE.txt)
