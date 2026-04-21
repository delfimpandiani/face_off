@echo off
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
echo Setup Complete. Run 'venv\Scripts\python app.py' to start.
pause