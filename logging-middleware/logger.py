import requests
import json
from datetime import datetime
from typing import Optional

class Logger:
    def __init__(self, log_api_url: str = "http://4.224.186.213/evaluation-service/logs"):
        self.log_api_url = log_api_url
    
    def log(self, stack: str, level: str, package: str, message: str) -> None:
        """
        Send log to the logging API
        
        Args:
            stack: backend or frontend
            level: debug, info, warn, error, fatal
            package: cache, controller, cron_job, db, domain
            message: log message
        """
        try:
            log_data = {
                "stack": stack,
                "level": level,
                "package": package,
                "message": message,
                "timestamp": datetime.now().isoformat()
            }
            
            response = requests.post(
                self.log_api_url,
                json=log_data,
                headers={"Content-Type": "application/json"},
                timeout=5
            )
            
            if response.status_code != 200:
                print(f"Failed to send log: {response.status_code}")
                
        except requests.exceptions.RequestException as e:
            print(f"Error sending log: {str(e)}")
        except Exception as e:
            print(f"Unexpected error in logger: {str(e)}")

# Global logger instance
logger = Logger()
