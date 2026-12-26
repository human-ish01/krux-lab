# Recording Episodes 5 to 8

Setting: Breeze guidance 2.5, on our own server at port 7861. Lines for 5 to 8 are in place; takes already made are reused.

1. Pause Cutebot: `Projects\cutebot\stop-cutebot.ps1` (the owner allows it off only while recording).
2. From `Projects\duplex-voice\breeze-tts`, start `.venv\Scripts\python.exe -u <this folder>\breeze_strong.py` hidden, save its process id in `logs\strong.pid`, wait for http://127.0.0.1:7861/health to answer 200 (about a minute).
3. `bash chain.sh 5 6 7 8` (one at a time; do not run another recording beside it). Logs and exit codes: `logs\ep5.log`, `logs\ep5.done` and so on.
4. After each: `python acting.py s01e05`. Retake flat lines once with a more physical direction: `python record.py s01e05 --only ID ...` with BREEZE_SERVER=http://127.0.0.1:7861 and BREEZE_CFG=2.5 set. `pick.py` chooses a take by hand.
5. At the end stop the process in `logs\strong.pid`, and leave Cutebot off: the owner wants it to stay stopped (26 December). Do not start the 'Cutebot voice' task.

Old scripts before the change: `*.bak-1225`.
