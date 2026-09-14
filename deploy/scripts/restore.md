# Восстановление shared-hosting версии

1. Остановить изменения в административной панели.
2. Сделать копию текущих каталогов `~/mars_app` и `~/mars_storage`.
3. Проверить архив: `tar -tzf ~/backups/mars-site/<archive>.tar.gz`.
4. Распаковать архив во временный каталог, проверить наличие `mars_app/config.php`, `mars_storage/site.sqlite` и `mars_storage/releases/`.
5. Переместить проверенные каталоги на место, сохранив права `700` для каталогов и `600` для конфигурации, базы и дистрибутивов.
6. Выполнить `php -r 'require getenv("HOME")."/mars_app/bootstrap.php"; echo "OK\n";'` и проверить главную, `/admin/` и тестовую анкету.
