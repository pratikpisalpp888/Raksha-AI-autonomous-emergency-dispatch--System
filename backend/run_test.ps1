$proc = Start-Process -FilePath "python" -ArgumentList "-m uvicorn main:app --port 8001" -RedirectStandardOutput "uvicorn_test.log" -RedirectStandardError "uvicorn_test_err.log" -PassThru
Start-Sleep -Seconds 5
python test_webhook_8001.py
Start-Sleep -Seconds 2
Stop-Process -Id $proc.Id -Force
Get-Content "uvicorn_test_err.log"
Get-Content "uvicorn_test.log"
