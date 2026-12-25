# Episodes 4 to 8, one after the other, once Episode 3's first pass has ended.
cd "$(dirname "$0")"; export BREEZE_SERVER=http://127.0.0.1:7861 BREEZE_CFG=2.5 PYTHONIOENCODING=utf-8
for n in ${@:-4 5 6 7 8}; do date +%s > logs/ep$n.start; python -u record.py s01e0$n > logs/ep$n.log 2>&1; echo $? > logs/ep$n.done; date +%s > logs/ep$n.end; done
