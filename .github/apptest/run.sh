#!/bin/bash
mkdir -p shots; L=shots/log.txt; P=kz.kzstream.app
(cd server && PORT=3999 node server.js > ../shots/server.txt 2>&1 &); sleep 6
B=http://localhost:3999
curl -s -XPOST $B/api/register -H 'content-type: application/json' -d '{"nick":"KZtester","email":"t@example.com","password":"test12345","agree":true}' | tee -a $L
R=$(curl -s -XPOST $B/api/app/login -H 'content-type: application/json' -d '{"email":"t@example.com","password":"test12345"}'); T=$(echo "$R" | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
i=0; for x in "1500|Арсен О.|Привет, классный стрим!" "500|Мадина К.|" "3000|Данияр С.|С Новым годом! Сыграй что-нибудь весёлое, а то скучно на работе сидеть" "2 000|Аружан Т.|Топ"; do i=$((i+1)); IFS='|' read a n m <<< "$x"; curl -s -XPOST $B/api/ingest/$T -H 'content-type: application/json' -d "{\"title\":\"Kaspi.kz\",\"text\":\"Пополнение: $a ₸\n$n: $m\",\"key\":\"s$i\"}" >/dev/null; done
shot(){ sleep ${2:-3}; adb exec-out screencap -p > shots/$1.png; }
tapt(){ adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; XY=$(adb shell cat /sdcard/u.xml | tr '>' '\n' | grep -F "\"$1\"" | head -1 | grep -o 'bounds="[^"]*"' | tr -c '0-9' ' ' | awk '{print int(($1+$3)/2), int(($2+$4)/2)}'); echo "tap $1: $XY" >> $L; [ -n "$XY" ] && adb shell input tap $XY; }
adb install -r android/app/build/outputs/apk/debug/app-debug.apk | tee -a $L
adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb shell am start -n $P/.MainActivity; shot 01_login 5
adb shell am force-stop $P
cat > /tmp/k.xml <<X
<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<map><string name="server">http://10.0.2.2:3999</string><string name="link">http://10.0.2.2:3999/api/ingest/$T</string><string name="token">$T</string><string name="nick">KZtester</string><string name="plan">Free</string></map>
X
adb push /tmp/k.xml /data/local/tmp/k.xml; adb shell "run-as $P mkdir -p shared_prefs; run-as $P cp /data/local/tmp/k.xml shared_prefs/kzstream.xml"
adb shell am start -n $P/.MainActivity; shot 02_home_noaccess 6
tapt "Подключить"; shot 03_system 4; adb shell am force-stop com.android.settings; adb shell am start -n $P/.MainActivity; shot 04_help 4; adb shell input keyevent 4
adb shell cmd notification allow_listener $P/$P.KaspiListener; sleep 5
adb shell am start -n $P/.MainActivity; shot 05_home_on 5
adb shell dumpsys deviceidle whitelist +$P
echo "== пополнение через уведомление" >> $L
adb shell "cmd notification post -S bigtext -t 'Kaspi.kz' k1 'Пополнение: 700 ₸ Ерлан Б.: оплата за музыку'"; sleep 5
echo "== без сервера" >> $L; pkill -f "node server.js"; sleep 1
adb shell "cmd notification post -S bigtext -t 'Kaspi.kz' k2 'Пополнение: 800 ₸ Жанна М.: офлайн'"; sleep 4
tapt "Журнал"; sleep 1; tapt "Очередь 1"; shot 06_queue 3
(cd server && PORT=3999 node server.js >> ../shots/server.txt 2>&1 &); sleep 20
tapt "История"; shot 07_journal 5; tapt "События"; shot 08_events 3
tapt "Статистика"; shot 09_stats 5; adb shell input swipe 500 1700 500 500 300; shot 10_stats2 2
tapt "Настройки"; shot 11_settings 3; tapt "Банки"; shot 12_banks 3; tapt "Kaspi"; adb shell input keyevent 4; shot 13_banks_after 2
adb shell "cmd notification post -S bigtext -t 'Kaspi.kz' k3 'Пополнение: 900 ₸ Лишний А.: банк выключен'"; sleep 3
tapt "Проверить ловлю"; shot 14_check 5; adb shell input swipe 500 1800 500 400 300; shot 15_settings2 2
tapt "Главная"; shot 16_home 4; tapt "Сбросить ТОП"; shot 17_top 3; adb shell input keyevent 4; sleep 1
tapt "Остановить"; shot 18_stopask 3; tapt "Остановить приём"; shot 19_stopped 3; tapt "Запустить"; sleep 4
adb shell am kill $P; adb shell cmd notification disallow_listener $P/$P.KaspiListener; sleep 2; adb shell cmd notification allow_listener $P/$P.KaspiListener; sleep 6; shot 20_back 2
adb shell settings put system font_scale 1.3; shot 21_bigfont 5
adb shell run-as $P cat shared_prefs/kzstream.xml > shots/prefs.xml
adb logcat -d | grep -E "AndroidRuntime|FATAL" > shots/crash.txt
curl -s "$B/api/app/$T/overview?n=20" > shots/overview.json
pkill -f "node server.js"; exit 0
